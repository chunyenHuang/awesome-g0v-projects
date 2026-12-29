const fs = require('node:fs');
const path = require('node:path');
const { parse } = require('csv-parse/sync');
const { createClient, getRepos } = require('./helper');
const proposals = require('./g0vDb');
const associate = require('./associate');

const sheet = 'https://docs.google.com/spreadsheets/d/1C9-g1pvkfqBJbfkjPB0gvfBbBxVlWYJj6tTVwaI5_x8/export?format=csv&gid=1563040282';
const archive = 'https://raw.githubusercontent.com/g0v-data/g0v-hackmd-archive/main/posts.json';
const csvBase = 'https://github.com/chunyenHuang/awesome-g0v-projects/blob/master/data/';
const output = path.resolve(__dirname, '../../web/public/data');
const cache = path.resolve(__dirname, '../../.cache/repos.json');

function readCsv(name) {
  return parse(fs.readFileSync(path.resolve(__dirname, '../../data', name + '.csv')), {
    columns: true, trim: true, skip_empty_lines: true, bom: true,
  });
}

async function download(url, request = fetch, wait = require('node:timers/promises').setTimeout) {
  for (let attempt = 0; ; attempt++) {
    let response;
    try {
      response = await request(url, { signal: AbortSignal.timeout(90000) });
      if (response.ok) return await response.text();
      await response.body?.cancel();
      throw new Error(url + ' returned ' + response.status);
    } catch (error) {
      const transient = response && !response.ok
        ? [408,429,500,502,503,504].includes(response.status)
        : error.name === 'TimeoutError' || error instanceof TypeError;
      if (!transient || attempt >= 3) throw error;
      const retryAfter = Number(response?.headers?.get('retry-after')) || 0;
      const seconds = Math.max(5 * 2 ** attempt,retryAfter);
      if (seconds > 120) throw error;
      console.warn('Retrying download from',new URL(url).hostname,'in',seconds,'seconds');
      await wait(seconds * 1000);
    }
  }
}

function writeData(dir, { projects, owners, tags, db, posts, repos, logs }) {
  if (![projects, owners, tags, db, posts, repos].every(rows => Array.isArray(rows) && rows.length)) {
    throw new Error('Empty data source');
  }
  const rows = new Set(db.map(p => p.row));
  for (const p of projects) {
    if (p.g0v_db_rows.split(',').some(row => row && !rows.has(Number(row)))) {
      throw new Error('Missing proposal for ' + p.name);
    }
  }
  const publicFields = ({email,...rest}) => rest;
  const result = associate(projects, repos, db.map(publicFields), posts);
  const updatedAt = new Date().toISOString();
  fs.mkdirSync(dir, { recursive: true });
  function save(key, data, source) {
    fs.writeFileSync(path.join(dir, key + '.json'), JSON.stringify({ updatedAt, source, data }));
    console.log(key, data.length);
  }
  save('projects', result.updatedProjects, csvBase + 'projects.csv');
  save('repos', result.updatedRepos, 'GitHub');
  save('hackmd', result.updatedHackmds, archive);
  save('g0vDbData', result.updatedG0vData, sheet);
  const known = new Set(tags.map(tag => tag.name));
  for (const name of new Set(result.updatedProjects.flatMap(p => p.tags))) {
    if (!known.has(name)) tags.push({ name, source: 'project' });
  }
  save('tags', tags, csvBase + 'tags.csv');
  save('owners', owners.map(publicFields), csvBase + 'owners.csv');
  save('logs', logs, 'GitHub Actions');
}

async function main() {
  if (!process.env.GITHUB_TOKEN) throw new Error('Set GITHUB_TOKEN to refresh public data');
  const projects = readCsv('projects');
  const previous = fs.existsSync(cache) ? JSON.parse(fs.readFileSync(cache)) : [];
  const github = await getRepos(projects, createClient(process.env.GITHUB_TOKEN), previous);
  const [csv, json] = await Promise.all([download(sheet), download(archive)]);
  // Keep overview metadata only. Full note bodies would be duplicated in projects.json.
  const posts = Object.values(JSON.parse(json)).filter(p => p?.id)
    .map(({ content, ...overview }) => overview);
  const snapshot = JSON.stringify(github.repos);
  writeData(output, { projects, tags: readCsv('tags'), owners: readCsv('owners'),
    db: proposals(csv, require('../../data/hackathon-proposals.json')), posts, ...github });
  fs.mkdirSync(path.dirname(cache), { recursive: true });
  fs.writeFileSync(cache, snapshot);
}

if (require.main === module) main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
module.exports = { readCsv, writeData, download, sheet, archive };
