import {tagAliases,sdgAliases} from './tagLabels.mjs';
import { filterProjects } from './projectFilters.mjs';
import { interpret,matchProject } from './intent.mjs';
import { personUrl,personFor } from './identities.mjs';
const normalize = text => text.normalize('NFKC').toLowerCase().replaceAll('臺', '台');

export function makeIndex(rows) {
  return rows.filter(([, , url]) => url.startsWith('/projects/') || /^\/proposals\/\d+\.html$/.test(url) || url.startsWith('/people/') || /^\/\?(owner|github)=/.test(url) || /^https?:\/\//i.test(url))
    .map(([kind, title, url, detail, facets]) => ({
      kind, title, url, detail, facets, name: normalize(title), text: normalize(title + ' ' + detail + ' ' + (facets?.tags || []).flatMap(tagAliases).join(' ') + ' ' + url + ' ' + (facets?.goals?.join(' ') || '') + ' ' + (facets?.sdgs || []).flatMap(sdgAliases).join(' ')),
    }));
}

function matches(row, code) {
  return row.facets?.sdgs.some(id => id === code || id.startsWith(code + '.'));
}

export function rolesFor(row, owner, github) {
  const f = row.facets;
  if (!f) return [];
  const roles = [];
  const person = personFor(owner,github);
  const names = person?.owners || (owner ? [owner] : []);
  const login = (person?.github || github)?.toLowerCase();
  if (names.some(n => f.owners?.includes(n))) roles.push('owner');
  if (names.some(n => f.proposers?.includes(n))) roles.push('proposer');
  if (names.some(n => f.linked?.includes(n)) || (login && f.contributors?.includes(login))) roles.push('github');
  return roles;
}

export function search(index, query, options = {}) {
  const intent = !options.literal && interpret(query);
  const rows = searchRows(index, query, options, intent);
  return intent?.people ? matchingPeople(index, rows) : rows;
}

export function searchWithFilters(index, query, options, selected) {
  const intent = !options.literal && interpret(query);
  // Apply recency as a chip so other activity choices still get counts.
  const candidates = searchRows(index, query, options, intent?.recent ? {...intent,recent:false} : intent);
  const projects = candidates.filter(row => row.kind === 0);
  const {rows, counts} = filterProjects(projects, selected, row => row.facets);
  const filtered = Object.values(selected).some(values => values.length);
  const hits = intent?.people ? matchingPeople(index, rows) : filtered ? rows : candidates;
  return {hits, counts};
}

function searchRows(index, query, { topic, format, sdg, owner, tag, github, browse, status, literal }, intent) {
  const phrase = normalize(query.trim());
  if (!phrase && !topic && !format && !sdg && !owner && !tag && !github && !browse && !status) return [];
  const matched = [];
  const codes = [];
  const words = phrase.replace(/(?:\bsdgs?\s*|^(?=\d{1,2}\.[1-9]\d*$))([1-9]\d?(?:\.\d+)?)(?![\w.])/g,
    (_, code) => { codes.push(code); return ' '; });
  if (sdg) codes.push(sdg);
  const terms = words.split(/\s+/).filter(Boolean);
  const buckets = [[], [], [], [], []];
  for (const row of index) {
    if (status && row.facets?.activity?.status!==status) continue;
    if (browse === 'projects' && row.kind !== 0) continue;
    if ((owner || github) && !rolesFor(row,owner,github).length) continue;
    if (tag && !row.facets?.tags?.includes(tag)) continue;
    if (topic && !row.facets?.topics.includes(topic)) continue;
    if (format && !row.facets?.formats.includes(format)) continue;
    if (codes.length && !codes.every(code => matches(row, code))) continue;
    if (intent && row.kind===0) {
      const reason = matchProject(row,intent);
      if (reason!==undefined) matched.push({...row,reason});
      continue;
    }
    if (intent && (intent.people || intent.recent || intent.nonCode || intent.requested.length)) continue;
    if (!terms.every(term => term==='ai' && !literal ? /\bai\b/.test(row.text) : row.text.includes(term))) continue;
    const rank = row.name === phrase ? 0 : row.name.startsWith(phrase) ? 1 :
      row.name.includes(phrase) ? 2 : terms.every(term => row.name.includes(term)) ? 3 : 4;
    buckets[rank].push(row);
  }
  if (!intent) return buckets.flat();
  matched.sort((a,b)=>Number(b.name===phrase)-Number(a.name===phrase) ||
    (b.facets.activity.date || '').localeCompare(a.facets.activity.date || ''));
  return [...matched,...buckets.flat()];
}

function matchingPeople(index, matched) {
  const projects = new Map();
  for (const {facets:f,title} of matched) {
    const urls = new Set([...f.owners,...f.proposers].map(n=>personUrl(n)));
    for (const login of f.contributors) urls.add(personUrl(null,login));
    for (const url of urls) {
      if (!projects.has(url)) projects.set(url,[]);
      projects.get(url).push(title);
    }
  }
  return index.filter(r=>r.kind===4 && projects.has(r.url))
    .sort((a,b)=>projects.get(b.url).length-projects.get(a.url).length)
    .map(r=>({...r,matchedProjects:projects.get(r.url)}));
}

export function related(project, projects) {
  const frequency = new Map();
  for (const p of projects) for (const tag of p.tags) frequency.set(tag, (frequency.get(tag) || 0) + 1);
  const shared = (p, key) => p[key].filter(tag => project[key].includes(tag));
  return projects.filter(p => p.name !== project.name).map(p => {
    const topics = shared(p,'topics');
    const targets = shared(p,'sdgs').filter(id => id.includes('.'));
    const specific = shared(p,'sourceTags').filter(tag => frequency.get(tag) < 40 && !p.formats.includes(tag));
    const common = [...new Set([...topics, ...specific])];
    if (!common.length && !targets.length) return null;
    const formats = shared(p,'formats');
    const score = targets.length * 6 + formats.length +
      common.reduce((sum, tag) => sum + 2 + Math.log(projects.length / frequency.get(tag)), 0);
    return { name: p.name, score, reasons: [...targets.map(id => 'SDG ' + id), ...common, ...formats] };
  }).filter(Boolean).sort((a,b) => b.score - a.score).slice(0,12);
}
