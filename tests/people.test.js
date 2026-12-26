const { test } = require('node:test');
const assert = require('node:assert/strict');
const people = require('../data/people.json');
const { readCsv } = require('../functions/process');

test('new mapping preserves valid legacy accounts and does not silently merge ambiguous names',async () => {
  const { indexPeople, personFor, personUrl } = await import('../web/src/identities.mjs');
  const { owners,logins } = indexPeople(people);
  const original = readCsv('owners');
  const known = new Set(original.map(o => o.name));
  for (const name of owners.keys()) assert.ok(known.has(name),name);
  for (const row of original.filter(o => /^[a-z0-9-]+$/i.test(o.github_id))) {
    assert.equal(personFor(row.name)?.github.toLowerCase(),row.github_id.toLowerCase());
  }
  for (const p of logins.values()) {
    assert.match(p.evidence,/^(owners\.csv|[\w.-]+\/[\w.-]+)$/);
    for (const name of p.owners) assert.equal(personUrl(name),personUrl(null,p.github.toUpperCase()));
  }
  assert.equal(personFor('bil'),undefined);
  assert.equal(personFor('unknown'),undefined);
  assert.throws(() => indexPeople([...people,{...people[0],github:'different'}]),/duplicate owner/);
  assert.throws(() => indexPeople([...people,{...people[0],github:people[0].github.toUpperCase()}]),/duplicate GitHub/);
});

test('both routes show all roles once, aliases require an explicit mapping',async () => {
  const {search,rolesFor} = await import('../web/src/search.mjs');
  const rows = [
    {owners:['mrorz'],proposers:['MrOrz'],contributors:['mrorz']},
    {owners:[],proposers:[],contributors:['mrorz']},
    {owners:['MrOrz'],proposers:[],contributors:[]},
    {owners:['MrOrz2'],proposers:[],contributors:['mrorz2']},
  ].map(facets => ({kind:0,name:'demo',text:'demo',facets}));
  for (const params of [{owner:'mrorz'},{owner:'MrOrz'},{github:'MRORZ'}]) {
    assert.deepEqual(search(rows,'',params),rows.slice(0,3));
    assert.deepEqual(rolesFor(rows[0],params.owner,params.github),['owner','proposer','github']);
  }
  assert.equal(search(rows,'',{browse:'projects'}).length,4);
  assert.equal(search(rows,'').length,0);
});

test('directory includes non-coders and merges mapped roles without counting a project twice',async () => {
  const {participantDirectory} = await import('../web/src/participants.mjs');
  const repo = {full_name:'g0v/demo',contributors:[
    {type:'User',login:'MrOrz',contributions:3},{type:'Bot',login:'test-bot'},
  ]};
  const rows = participantDirectory([{name:'Demo',owners:['mrorz、文案組','unknown'],
    proposals:[{owner_name:'MrOrz'}],repos:[repo]}],[repo]);
  assert.equal(rows.length,2);
  assert.deepEqual(rows.find(p => p.name === '文案組').roles,['owner']);
  const mapped = rows.find(p => p.github);
  assert.deepEqual(mapped.roles,['owner','proposer','github']);
  assert.deepEqual(mapped.projects,['Demo']);
});

test('public profiles handle missing accounts, partial responses, and cleared bios',async () => {
  const {fetchProfiles} = require('../functions/process/profiles');
  const people = ['Sample','SAMPLE','','deleted','Other'].map(github=>({github}));
  const profiles = await fetchProfiles(people,async query => {
    assert.equal(query.match(/:user\(/g).length,3);
    const data = {u0:{login:'Sample',bio:'  Hello  ',avatarUrl:'https://avatars.githubusercontent.com/u/1'},
      u1:null,u2:{login:'Other',bio:null}};
    throw Object.assign(new Error('unavailable account'),{data});
  });
  assert.equal(profiles.sample.bio,'Hello');
  assert.equal(profiles.other.bio,'');
  assert.equal(profiles.deleted,undefined);
});
