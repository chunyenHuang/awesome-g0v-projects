const { classify } = require('./taxonomy');
const aliases = require('../../data/hackmd-tags.json');
const titledTags = require('../../data/hackmd-titled-tags.json');
const normalize = value => (value || '').normalize('NFKC').trim().toLowerCase();

const phrases = Object.entries(require('../../data/hackmd-titles.json'))
  .flatMap(([name, words]) => words.map(word => [name, word]))
  .sort((a, b) => b[1].length - a[1].length)
  .map(([name, word]) => [name, new RegExp('(?<![a-z0-9])' + word.replaceAll('.', '\\.') + '(?![a-z0-9])')]);

function indexNotes(notes) {
  const byKey = new Map();
  function add(key, note) {
    if (!byKey.has(key)) byKey.set(key, new Set());
    byKey.get(key).add(note);
  }
  for (const note of notes) {
    for (const id of [note.id, note.shortId]) if (id) add('id:' + id, note);
    const title = normalize(note.title);
    const titled = title && title !== 'untitled';
    if (titled) {
      const account = note.teampath || note.userpath;
      if (account && note.permalink) add('path:@' + account + '/' + note.permalink, note);
      add('title:' + title, note);
      const plain = title.replace(/https?:\/\/\S+/g, '');
      const match = phrases.find(([, pattern]) => pattern.test(plain));
      if (match) add('title:' + normalize(match[0]), note);
    }
    for (const tag of note.tags || []) {
      add('tag:' + normalize(tag), note);
      if (titled) add('titled:' + normalize(tag), note);
    }
  }
  return (name, urls) => {
    const keys = ['title:' + normalize(name)];
    for (const tag of aliases[name] || []) keys.push('tag:' + normalize(tag));
    for (const tag of titledTags[name] || []) keys.push('titled:' + normalize(tag));
    function addLink(url, nested = false) {
      if (!URL.canParse(url)) return;
      const { hostname, pathname } = new URL(url);
      if (!['g0v.hackmd.io', 'hackmd.io'].includes(hostname)) return;
      if (pathname.startsWith('/@')) {
        const [, account, slug, page] = pathname.split('/');
        if (!slug) return;
        if (page && !['edit', 'view', 'slide'].includes(page)) {
          // Book links can point to a specific note inside a shared collection.
          if (!nested) {
            try {
              addLink(new URL(decodeURIComponent(page), url).href, true);
            } catch { /* Ignore malformed book links. */ }
          }
          keys.push('id:' + slug);
          return;
        }
        const pathKey = 'path:' + account + '/' + slug;
        // Older links can contain the global short ID even after a username change.
        keys.push(byKey.has(pathKey) ? pathKey : 'id:' + slug);
        return;
      }
      for (const part of pathname.split('/')) keys.push('id:' + part);
    }
    for (const { url } of urls) addLink(url);
    const matches = new Set();
    for (const key of keys) for (const note of byKey.get(key) || []) matches.add(note);
    return [...matches].sort((a, b) => Date.parse(b.lastchangeAt) - Date.parse(a.lastchangeAt));
  };
}
const moment = require('moment');

const isValidLink = (string) => {
  return string && string !== '' && string.startsWith('http');
};

const associate = (projects, repos = [], g0vDbData = [], hackmds = []) => {
  const matchNotes = indexNotes(hackmds);
  const updatedProjects = projects
    .map((item) => {
      const projectName = item.name;

      const addProjectName = (x) => {
        x.projectName = x.projectName || projectName;
        x.projectNames = x.projectNames || [];
        x.projectNames.push(projectName);
        return x;
      };

      item.g0v_db_rows = item.g0v_db_rows.split(',').filter((x) => x).map((x) => parseInt(x));
      item.github_repos = item.github_repos.split(',').filter((x) => x);
      item.owners = item.owners.split(',').filter((x) => x);
      item.tags = item.tags.split(',').filter((x) => x);

      item.proposals = g0vDbData
        .filter((x) => item.g0v_db_rows.includes(x.row))
        .map(addProjectName);

      let totalContributors = 0;
      item.repos = repos
        .filter((x) => item.github_repos.some(name => name.toLowerCase() === x.full_name.toLowerCase()))
        .map(addProjectName)
        .map((x) => {
          totalContributors += x.contributors.length;
          return x;
        });

      item.github_contributors_count = totalContributors;

      const lastProposedDate = (item.proposals[0] || {}).date;
      item.lastProposedDate = lastProposedDate ? moment.utc(lastProposedDate, [moment.ISO_8601, "YYYY/M/D"]).toISOString() : null;

      const lastRepoUpdatedDate = item.repos.map(r => r.pushed_at).filter(Boolean).sort().pop();
      item.lastRepoUpdatedDate = lastRepoUpdatedDate ? moment(lastRepoUpdatedDate).toISOString() : null;

      // fill homepage url if possible
      if (!isValidLink(item.homepage)) {
        if (item.proposals[0]) {
          const { guideline, video_link, other_document } = item.proposals[0];

          item.homepage = (isValidLink(guideline) ? guideline :
            isValidLink(video_link) ? video_link : other_document) || '';
        } else
        if (item.repos[0]) {
          item.homepage = item.repos[0].html_url;
        }
      }

      const urls = [];

      const addUrl = (name, url) => {
        if (typeof url === 'string' && /^https?:\/\//i.test(url)) urls.push({ name, url });
      };

      addUrl('homepage', item.homepage);

      item.keywords = [];
      item.proposals.forEach((proposal) => {
        addUrl('guideline', proposal.guideline);
        addUrl('doc', proposal.other_document);
        addUrl('doc2', proposal.other_document_2);
        addUrl('doc3', proposal.other_document_3);
        addUrl('video', proposal.video_link);

        proposal.three_brief = proposal.three_brief.filter((x) => x);
        proposal.three_brief.forEach((i) => {
          if (!item.keywords.includes(i)) {
            item.keywords.push(i);
          }
        });

        proposal.tags = proposal.tags.filter((x) => x);
        proposal.tags.forEach((i) => {
          if (!item.tags.includes(i)) {
            item.tags.push(i);
          }
        });
      });

      item.repos.forEach((repo) => {
        addUrl('repo', repo.html_url);
        if (repo.g0vJson && typeof repo.g0vJson === 'object') {
          addUrl('document', repo.g0vJson.document);
          addUrl('homepage', repo.g0vJson.homepage);
        }
      });

      item.hackmds = matchNotes(item.name, urls).map(addProjectName);

      const lastHackmdUpdatedDate = item.hackmds.map(h => h.lastchangeAt).filter(Boolean).sort().pop();
      item.lastHackmdUpdatedDate = lastHackmdUpdatedDate ? moment(lastHackmdUpdatedDate).toISOString() : null;

      item.lastUpdatedAt = [
        item.lastProposedDate,
        item.lastRepoUpdatedDate,
        item.lastHackmdUpdatedDate,
      ].filter((x) => x).sort((a, b) => a > b ? -1 : 1)[0];

      // TODO: iterrate all the nested prop to get all valid url links
      item.urls = urls;

      // gather all the manpower needs
      item.needs = [];
      item.proposals.forEach(({ manpower }) => {
        manpower.forEach((i) => {
          if (i && !item.needs.includes(i)) item.needs.push(i);
        });
      });
      item.repos.filter((x) => x.g0vJsonUrl).forEach(({ g0vJson }) => {
        Array.isArray(g0vJson.needs) && g0vJson.needs.forEach((i) => {
          if (i && typeof i === 'string' && !item.needs.includes(i)) item.needs.push(i);
        });
      });



      return classify(item);
    });

  const addMissingProjectName = (x) => {
    x.projectName = x.projectName || null;
    x.projectNames = x.projectNames || [];
    return x;
  };

  return {
    updatedProjects,
    updatedRepos: repos.map(addMissingProjectName),
    updatedHackmds: hackmds.map(addMissingProjectName),
    updatedG0vData: g0vDbData.map(addMissingProjectName),
  };
};

module.exports = associate;
