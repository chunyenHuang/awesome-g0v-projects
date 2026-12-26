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
