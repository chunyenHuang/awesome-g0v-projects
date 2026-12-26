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
