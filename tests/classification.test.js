const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readCsv } = require('../functions/process');
const { goals, projects, targets } = require('../data/sdgs.json');
const taxonomy = require('../data/taxonomy.json');

test('classification rules reference known projects and valid targets', () => {
  const names = new Set(readCsv('projects').map(p => p.name));
  const overrides = require('../data/project-topics.json');
  for (const key of [overrides,projects,require('../data/hackmd-titles.json')]) {
    for (const name of Object.keys(key)) assert.ok(names.has(name),name);
  }
  for (const rule of Object.values(overrides)) for (const [key,list] of Object.entries(rule)) {
    for (const tag of list) assert.ok(taxonomy[key][tag],tag);
  }
  assert.deepEqual(goals.map(g => g.id), Array.from({length:17},(_,i) => String(i+1)));
  for (const mapping of Object.values(projects)) for (const [code,reason] of Object.entries(mapping)) {
    assert.ok(goals.some(g => g.id === code.split('.')[0]) && reason);
    if (code.includes('.')) assert.ok(targets[code]);
  }
});

test('exact SDG hierarchy and intersecting keyword, topic and format filters', async () => {
  const { search, makeIndex } = await import('../web/src/search.mjs');
  const index = makeIndex(['1.3','16.10','16.6'].map(id =>
    [0,'Demo','/projects/demo','', {topics:['教育'],formats:['地圖'],sdgs:[id],goals:[]}]));
  assert.equal(search(index,'SDG 1').length,1);
  assert.equal(search(index,'SDGs 16').length,2);
  assert.equal(search(index,'16.10').length,1);
  assert.equal(search(index,'SDG16.1').length,0);
  assert.equal(search(index,'demo',{topic:'教育',format:'地圖',sdg:'16.6'}).length,1);
  assert.equal(search(index,'demo',{topic:'其他',sdg:'16'}).length,0);
});

test('participant and tag lookups use complete names and preserve multiple roles',async () => {
  const { search, rolesFor } = await import('../web/src/search.mjs');
  const project = {name:'demo',text:'demo',facets:{owners:['au'],proposers:['au'],linked:['John'],contributors:['john-dev'],tags:['海洋']}};
  assert.deepEqual(rolesFor(project,'au'),['owner','proposer']);
  assert.deepEqual(rolesFor(project,'John'),['github']);
  assert.deepEqual(rolesFor(project,'john-dev'),[]);
  assert.deepEqual(rolesFor(project,'','John-Dev'),['github']);
  assert.equal(search([project],'',{owner:'a'}).length,0);
  assert.equal(search([project],'',{tag:'海洋'}).length,1);
});
