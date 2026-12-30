const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readCsv } = require('../functions/process');
const aliases = require('../data/hackmd-tags.json');
const parse = require('../functions/process/g0vDb');

test('CSV headers, unique keys, project owners, tags and repo names', () => {
  const names = {};
  for (const [name, header] of Object.entries({
    projects: 'source,name,description,g0v_db_rows,owners,tags,github_repos,homepage',
    tags: 'source,name,name_en,description,description_en',
    owners: 'source,name,github_id,slack_id,email',
  })) {
    const rows = readCsv(name);
    assert.equal(Object.keys(rows[0]).join(','), header);
    names[name] = new Set(rows.map(row => row.name));
    assert.ok(!names[name].has(''));
    assert.equal(names[name].size, rows.length, name);
  }
  for (const row of readCsv('projects')) {
    for (const field of ['owners','tags']) {
      for (const name of row[field].split(',')) assert.ok(names[field].has(name), row.name + ' / ' + name);
    }
    for (const repo of row.github_repos.split(',').filter(Boolean)) assert.match(repo, /^[\w.-]+\/[\w.-]+$/);
    if (row.g0v_db_rows) assert.match(row.g0v_db_rows, /^\d+(,\d+)*$/);
  }
  for (const name of Object.keys(aliases)) assert.ok(names.projects.has(name), name);
});

test('blank proposal rows never shift spreadsheet row numbers', () => {
  const db = parse('date,project,three brief,manpower,tags\n2025/5/1,,, ,\n2025/10/1,P,"X,Y",Dev,AI');
  assert.equal(db.length, 1);
  assert.equal(db[0].row, 3);
  assert.deepEqual(db[0].three_brief, ['X','Y']);
  assert.throws(() => parse('not a sheet'));
});

test('external downloads recover from 503, cap retries and stop immediately on 404',async()=>{
  const {download,archive} = require('../functions/process');
  const delays = [];
  const wait = ms => delays.push(ms);
  let attempts = 0;
  const flaky = async()=>++attempts===1 ? new Response(null,{status:503}) : new Response('ok');
  assert.equal(await download(archive,flaky,wait),'ok');
  assert.deepEqual(delays,[5000]);
  delays.length = 0;
  await assert.rejects(download(archive,async()=>new Response(null,{status:503}),wait),/503/);
  assert.deepEqual(delays,[5000,10000,20000]);
  delays.length = 0;
  await assert.rejects(download(archive,async()=>new Response(null,{status:404}),wait),/404/);
  assert.equal(delays.length,0);
});

test('event sheets preserve source rows and replace overlapping master terms once', () => {
  const events = require('../data/hackathon-proposals.json');
  const rows = parse([
    'date,term,project,three brief,manpower,tags',
    '2025/9/21,69,Original,,,',
    '2026/11/8,75,OpenTransLive,,,',
  ].join('\n'), events);
  assert.equal(rows.at(-1).row, 2);
  assert.deepEqual([...new Set(rows.map(p => p.term))], ['75','74','73','72','71','70','69']);
  assert.deepEqual(events.map(e => rows.filter(p => p.term === e.term).length), [16,11,11,13,10,13]);
  assert.equal(new Set(rows.map(p => p.row)).size, rows.length);
  const latest = rows.find(p => p.row === 75015);
  assert.equal(latest.project, 'OpenTransLive');
  assert.match(latest.sourceUrl, /#gid=0&range=A15$/);
  assert.equal(rows.filter(p => p.project === 'OpenTransLive').length, 6);
  for (const p of rows.slice(0,-1)) {
    assert.ok(p.project.trim() && p.term && p.event_name);
    for (const key of ['three_brief','manpower','tags','license_data']) assert.ok(Array.isArray(p[key]));
    for (const key of ['guideline','other_document','other_document_2','other_document_3','video_link','sourceUrl']) {
      if (p[key]) assert.match(p[key], /^https?:\/\/\S+$/);
    }
  }
});

test('every proposal from hackathons 70–75 links to a project across editions', () => {
  const events = require('../data/hackathon-proposals.json').filter(e => +e.term >= 70 && +e.term <= 75);
  const proposals = parse('date,project,three brief,manpower,tags\n', events);
  const associate = require('../functions/process/associate');
  const { updatedG0vData } = associate(readCsv('projects'), [], proposals);
  for (const p of updatedG0vData) {
    assert.ok(p.projectName, p.term + ' / ' + p.project);
  }
  const names = new Map(updatedG0vData.map(p => [p.row, p.projectName]));
  for (const [first, ...later] of [[70020,71026],[70022,75021],[70023,71017,72018],[72012,73020]]) {
    for (const row of later) assert.equal(names.get(row), names.get(first));
  }
  assert.equal(names.get(73019), 'OONI 臺灣網路自由觀察');
  assert.equal(names.get(72014), 'vTaiwan');
});

test('merged project names resolve directly to a single active project',()=>{
  const projects = new Map(readCsv('projects').map(p=>[p.name,p]));
  const formerNames = require('../data/project-aliases.json');
  for (const [old,current] of Object.entries(formerNames)) {
    assert.ok(!projects.has(old),old);
    assert.ok(projects.has(current),current);
  }
  assert.equal(formerNames['萌典網站及應用程式'],'萌典');
  const moedict = projects.get('萌典');
  const repos = new Set(moedict.github_repos.split(','));
  for (const repo of ['moedict-app','moedict.tw','moedict-design','moedict-webkit','moedict-epub','cf-moedict-webkit','esmoe']) {
    assert.ok(repos.has('g0v/'+repo),repo);
  }
  for (const id of ['68','58']) assert.ok(moedict.g0v_db_rows.split(',').includes(id));
});
