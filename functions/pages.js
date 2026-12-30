const {tagKind} = require('../web/src/chipKind.mjs');
const {proposalBody} = require('./proposal');
const {proposalPath} = require('../web/src/proposals.mjs');
const {featuredProjects} = require('./featured');
const {lists,categoryPath} = require('../web/src/cleanRoutes.mjs');
const {networkIndex,projectNetworkIndex,networkSection} = require('./network');
const {participantDirectory,projectParticipants} = require('../web/src/participants.mjs');
const {activity,activityText} = require('../web/src/activity.mjs');
const {personUrl} = require('../web/src/identities.mjs');
const {profileBody,pixelAvatar,portrait} = require('./profile');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { goals, targets } = require('../data/sdgs.json');
const projectAliases = require('../data/project-aliases.json');
const identities = require('../data/people.json');
const taxonomy = require('../data/taxonomy.json');
const legacyCategoryPath = (key, id) => '/projects/' + key + '-' +
  (key === 'sdg' ? id : projectPath(id).slice(10,-5)) + '.html';
const site = 'https://awesome.g0v.tw';
const directory = '/projects/';
const esc = value => String(value).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clean = value => String(value || '').replace(/\s+/g, ' ').trim();
const http = url => typeof url === 'string' && /^https?:\/\//i.test(url) && URL.canParse(url);
const kindAttr = kind => kind ? ` data-kind="${esc(kind)}"` : '';
const related = (url, label, kind) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"${kindAttr(kind)}>${esc(label)}</a>`;
const find = (key,value,kind) => related('/?' + key + '=' + encodeURIComponent(value), value,kind);
const projectPath = name => '/projects/' + createHash('sha256').update(name).digest('hex').slice(0, 16) + '.html';
const link = (url, title, kind) => `<a href="${esc(url)}"${kindAttr(kind)}>${esc(title)}</a>`;

function decodePath(url) {
  const pathname = new URL(url).pathname;
  try { return decodeURI(pathname); } catch { return pathname; }
}

const mainLinks = '<a href="/projects/">專案</a><a href="/people/">參與者</a><a href="/resources/proposals/">社群資源</a><a href="/about/">關於</a>';
function renderPage(footer, title, description, route, type, body, keywords) {
  const url = site + route;
  const schema = { '@context': 'https://schema.org', '@type': type, name: title, description, url, keywords, inLanguage: 'zh-Hant-TW' };
  const profile = route.startsWith('/people/') && type==='AboutPage';
  const project = type === 'WebPage';
  const proposal = type === 'CreativeWork';
  const detail = project || proposal;
  const standaloneHeader = profile || proposal;
  return `<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | Awesome g0v Projects</title><link rel="canonical" href="${url}">
<meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image"><meta property="og:locale" content="zh_TW">
<script defer src="/analytics.js"></script>
<meta property="og:type" content="website"><meta property="og:image" content="${site}/taiwan.png">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/landing.css">
${profile || project ? '<link rel="stylesheet" href="/network.css">' : ''}
<link rel="stylesheet" href="${profile ? '/person.css' : detail ? '/project.css' : '/reading.css'}"></head>
<body class="home ${profile ? 'person' : detail ? 'directory' : 'reading'}">${project ? `<div id="project-root" data-project="${esc(title)}">` : ''}${standaloneHeader ? '<div id="site-header">' : ''}<header><div class="wrap">
<a class="brand" href="/"><img src="/g0v.svg" width="74" height="31" alt="g0v"> Awesome Projects</a>
<nav class="site-nav"><a href="/#search">搜尋</a><div class="wide-nav">${mainLinks}</div><details class="compact-nav"><summary aria-label="選單">☰</summary><div>${mainLinks}</div></details></nav></div></header>
${standaloneHeader ? '</div><script type="module" src="/header.js"></script>' : ''}
${profile ? '<div class="skyline"></div><main class="wrap">' : detail ? `<main class="wrap profile${proposal ? ' proposal' : ''}">` : `<div class="panorama"></div><main class="wrap"><h1>${esc(title)}</h1><p>${esc(description)}</p>`}${body}</main><footer class="wrap static-footer"><a href="/about/">關於與開放資料</a><a href="/resources/notes/?archive=unassigned">協助整理</a>${footer}</footer>${project ? '</div><script type="module" src="/project.js"></script>' : ''}</body></html>`;
}

function generate(root, profiles = {}) {
  const page = renderPage.bind(null,require('./publication').publication(root)[0]);
  const read = name => JSON.parse(fs.readFileSync(path.join(root, 'data', name + '.json'))).data;
  const write = (file, value) => fs.writeFileSync(path.join(root, file), value);
  const projectData = JSON.parse(fs.readFileSync(path.join(root,'data/projects.json')));
  const projects = projectData.data;
  const now = Date.now();
  const byProject = new Map(projects.map(p=>[p.name,p]));
  for (const p of projects) delete p.aliases;
  for (const [alias,name] of Object.entries(projectAliases)) {
    const project = byProject.get(name);
    if (project) (project.aliases ??= []).push(alias);
  }
  for (const p of projects) {
    p.activity = activity(p,now);
    p.lastUpdatedAt = p.activity.date;
    p.status = p.activity.status;
  }
  write('data/projects.json', JSON.stringify(projectData));
  const repos = read('repos');
  const participants = participantDirectory(projects,repos);
  for (const p of participants) p.avatar = portrait(p,profiles[p.github.toLowerCase()]?.avatarUrl);
  const projectNetwork = projectNetworkIndex(participants,projectPath);
  const githubOwners = new Map(identities.map(person => [person.github.toLowerCase(),person.owners]));
  if (!projects.length) throw new Error('Empty directory');
  fs.mkdirSync(path.join(root, 'projects'), { recursive: true });
  const routes = ['/', ...Object.keys(lists).map(slug=>'/'+slug+'/')];
  const list = [];
  const records = [];
  const counts = Array(5).fill(0);
  const add = (kind, name, url, ...fields) => {
    if (!clean(name)) return;
    counts[kind]++;
    records.push([kind, clean(name), url, clean(fields.flat().filter(Boolean).join(' · '))]);
  };
  for (const p of projects) {
    const route = projectPath(p.name);
    const {owners,proposers,contributors} = projectParticipants(p);
    const tags = [...new Set([...p.tags, ...p.keywords].filter(t => t && t !== '待確認'))];
    const sdgs = p.sdgs.map((id,i) => 'SDG ' + id + ' ' + p.sdgLabels[i]);
    const description = clean(p.description ||
      [p.name, ...tags.slice(0,5), p.proposals[0]?.event_name, ...p.needs.slice(0,2), p.repos[0]?.description].filter(Boolean).join(' · ')).slice(0, 165);
    const section = (heading, items) => items.length ?
      `<section><h2>${heading}</h2><ul>${items.map(item => '<li>' + item + '</li>').join('')}</ul></section>` : '';
    const sources = [...new Set(p.urls.map(item => item.url).filter(http))];
    const latest = [...p.proposals].sort((a,b) => b.row-a.row)[0];
    const intro = p.description || p.repos.find(r => r.description)?.description ||
      (latest?.three_brief?.length ? '提案重點 · ' + latest.three_brief.join('、') : latest?.project);
    const body = [
      '<a class="return" href="/projects/">← 所有專案</a><div class="intro">',
      '<div data-count="'+p.proposals.length+'" class="byline">專案介紹</div><h1>' + esc(p.name) + '</h1>',
      intro && intro !== p.name ? '<p>' + esc(intro) + '</p>' : '',
      '<div class="byline">' + (owners.length ? '<span>坑主　' + owners.map(v => related(personUrl(v),v,'owner')).join('、') + '</span>' : ''),
      latest ? '<span>最近提案　' + esc(latest.date) + '</span>' : '', '</div>',
      '<p class="activity '+p.status+'" data-activity="'+esc(JSON.stringify(p.activity))+'">'+activityText(p.activity)+'</p>',
      '<div class="actions">' + sources.slice(0,3).map(url => related(url,new URL(url).hostname + ' ↗')).join('') + '</div></div>',
      networkSection(projectNetwork(p.name),related),
      '<div class="story"><div>',
      p.needs.length ? '<section class="join"><h2>如何參與</h2><small>歷次記錄的協作需求，參與前請先向團隊確認。</small><p>' +
        p.needs.map(v => find('q',v)).join('、') + '</p></section>' : '',
      section('歷次提案', p.proposals.map(x => link(proposalPath(x.row),
        [x.date, x.project, x.topic, x.event_name].filter(Boolean).join(' · ')))),
      section('專案網站與文件', sources.map(url => link(url, new URL(url).hostname + decodePath(url)))),
      section('相關共筆', p.hackmds.slice(0,10).map(note =>
        link('https://g0v.hackmd.io/' + encodeURIComponent(note.id), note.title || note.id))),
      '</div><aside>',
      section('專案標籤', [...p.topics.map(t => related(categoryPath('topic', t), t,'topic')),
        ...p.formats.map(t => related(categoryPath('format', t), t,'format'))]),
      section('聯合國 SDGs · 編輯對照', sdgs.map((label,i) =>
        related(categoryPath('sdg', p.sdgs[i]), label) + ' · ' + esc(p.sdgReasons[p.sdgs[i]]))),
      section('原始標籤', p.sourceTags.filter(t => !p.topics.includes(t) && !p.formats.includes(t)).map(t => find('tag',t,tagKind(t)))),
      section('關鍵字',p.keywords.map(t => find('q',t,tagKind(t)))),
      '</aside></div>',
    ].join('');
    write(route, page(p.name, description, route, 'WebPage', body, [...tags, ...sdgs]));
    routes.push(route);
    list.push('<li>' + link(route, p.name) + '</li>');
    add(0, p.name, route, sdgs, tags, p.owners, p.needs, p.github_repos, p.description, p.homepage, p.aliases);
    const linked = contributors.flatMap(id => githubOwners.get(id) || []);
    records.at(-1).push({ activity:p.activity, needs:p.needs, proposers, contributors, linked, owners, tags:p.tags, topics: p.topics, formats: p.formats, sdgs: p.sdgs,
      goals: [...new Set(p.sdgs.map(id => id.split('.')[0]))].map(id => {
        const g = goals.find(g => g.id === id);
        return g.name + ' ' + g.en;
      }) });
  }
  const categories = [];
  function group(key, id, label, matches) {
    const rows = projects.filter(matches);
    if (!rows.length) return 0;
    const route = categoryPath(key, id);
    const title = label + ' · g0v 專案';
    const intro = key === 'sdg' ? '依專案資料整理與聯合國永續發展目標的關聯，供探索參考。' : '';
    const body = link(directory, '所有專案') +
      (key === 'sdg' ? ' · ' + link('https://sdgs.un.org/goals/goal' + id.split('.')[0], '聯合國目標原文') : '') +
      '<ol>' + rows.map(p => '<li>' + link(projectPath(p.name), p.name) + '</li>').join('') + '</ol>';
    const parent = id.split('.')[0];
    const shared = key==='sdg' && id.includes('.') && rows.length===projects.filter(p=>p.sdgs.some(code=>code.split('.')[0]===parent)).length;
    const canonical = shared ? categoryPath(key,parent) : route;
    write(legacyCategoryPath(key,id), page(title, label + '收錄 ' + rows.length + ' 個相關公民科技專案。' + intro, canonical, 'CollectionPage', body).replace('<body ', '<body data-list="'+route+'" '));
    if (!shared) routes.push(route);
    categories.push('<li>' + related(route, label,key) + '</li>');
    return rows.length;
  }
  const stats = { counts, featured:featuredProjects(projects,now,require('../data/featured.json')) };
  for (const key of ['topic','format']) {
    stats[key] = Object.keys(taxonomy[key + 's']).map(id => ({
      id, count: group(key, id, id, p => p[key + 's'].includes(id)),
    })).filter(item => item.count).sort((a,b) => b.count - a.count);
  }
  stats.goals = goals.map(goal => ({
    ...goal, count: group('sdg', goal.id, 'SDG ' + goal.id + ' ' + goal.name,
      p => p.sdgs.some(code => code.split('.')[0] === goal.id)),
    targets: Object.entries(targets).filter(([id]) => id.startsWith(goal.id + '.'))
      .map(([id,name]) => ({ id, name, count: group('sdg', id, 'SDG ' + id + ' ' + name,
        p => p.sdgs.includes(id)) })).filter(t => t.count),
  }));
  write(directory+'index.html', page('g0v 零時政府專案目錄', `共收錄 ${projects.length} 個公民科技專案。依專案瀏覽提案、協作需求與原始資料。`,
    directory, 'CollectionPage', '<h2>專案標籤與聯合國 SDGs</h2><ol>' + categories.join('') +
    '</ol><h2>所有專案</h2><ol>' + list.join('') + '</ol>'));
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
  write('llms.txt', `# Awesome g0v Projects\n\n> 台灣零時政府公民科技專案、提案及協作資料。\n\n- [專案目錄](${site}${directory})\n- [網站地圖](${site}/sitemap.xml)\n` +
    ['projects','g0vDbData','repos','hackmd','participants'].map(key => `- [${key} JSON](${site}/data/${key}.json)\n`).join(''));

  const proposals = read('g0vDbData');
  write('data/project-search.json',JSON.stringify(records));
  const byName = new Map(projects.map(p => [p.name,p]));
  const people = new Set(participants.map(p => p.url));
  const proposalDir = path.join(root,'proposals');
  fs.mkdirSync(proposalDir,{recursive:true});
  const proposalFiles = new Set();
  for (const x of proposals) {
    const route = proposalPath(x.row);
    const file = path.basename(route);
    if (proposalFiles.has(file)) throw new Error('Duplicate proposal row: ' + x.row);
    proposalFiles.add(file);
    const names = [...new Set([...(x.projectNames || []), x.projectName].filter(Boolean))];
    const linked = names.map(name => byName.get(name)).filter(Boolean);
    const title = [x.project, x.term && '第 '+x.term+' 屆大松提案'].filter(Boolean).join(' · ');
    const description = clean([x.topic,x.date,x.owner_name,...x.three_brief,x.event_name].filter(Boolean).join(' · '));
    const body = proposalBody(x,linked,people,{esc,link,related,projectPath,http});
    write(route,page(title,description,route,'CreativeWork',body,x.three_brief));
    routes.push(route);
    add(1, x.project, route, x.date, x.event_name, x.topic, x.owner_name, x.three_brief, x.manpower, x.tags, names, x.slack_channel);
  }
  for (const file of fs.readdirSync(proposalDir)) {
    if (/^\d+\.html$/.test(file) && !proposalFiles.has(file)) fs.unlinkSync(path.join(proposalDir,file));
  }
  for (const x of read('hackmd')) add(2, clean(x.title) || x.id, 'https://g0v.hackmd.io/' + encodeURIComponent(x.id),
    x.tags, x.userpath, x.projectNames, x.shortId, x.lastchangeAt?.slice(0,10));
  for (const r of repos.filter(repo => !repo.fork)) {
    add(3, r.full_name, r.html_url, r.description, r.languages, r.projectNames);
  }
  const peopleDir = path.join(root,'people');
  fs.mkdirSync(peopleDir,{recursive:true});
  const byRepo = new Map(repos.map(r => [r.full_name,r]));
  const networkFor = networkIndex(participants,projectPath);
  const active = new Set();
  for (const person of participants) {
    const {url} = person;
    const profile = profiles[person.github.toLowerCase()];
    const network = networkSection(networkFor(person),related);
    write(person.avatar.fallback,pixelAvatar(url));
    active.add(path.basename(person.avatar.fallback));
    const {body,description} = profileBody(person,byName,byRepo,{esc,related,categoryPath,projectPath},profile,network);
    write(url,page(person.name + ' · g0v 參與者',description,url,'AboutPage',body));
    routes.push(url);
    active.add(path.basename(url));
    add(4, person.name, url, person.aliases, person.github, person.roles.map(r =>
      ({owner:'坑主',proposer:'提案人',github:'GitHub 貢獻者'})[r]), person.projects, person.repos);
  }
  write('people/index.html',page('參與者名錄','探索 g0v 坑主、提案人與 GitHub 貢獻者。','/people/','CollectionPage',
    '<ol>'+participants.map(p=>'<li>'+link(p.url,p.name)+'</li>').join('')+'</ol>'));
  write('data/participants.json',JSON.stringify(participants));
  for (const file of fs.readdirSync(peopleDir)) {
    if (/^(name|github)-[a-z0-9-]+\.(html|svg)$/.test(file) && !active.has(file)) fs.unlinkSync(path.join(peopleDir,file));
  }
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(r => '<url><loc>' + site + r + '</loc></url>').join('')}</urlset>`);
  write('data/search.json', JSON.stringify(records));
  write('data/stats.json', JSON.stringify(stats));
}

if (require.main === module) generate(path.resolve(__dirname, '../web/public'),require('./process/profiles').readProfiles());
module.exports = { generate, projectPath };
