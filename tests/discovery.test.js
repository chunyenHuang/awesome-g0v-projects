const test = require('node:test');
const assert = require('node:assert/strict');
const {activity} = require('../web/src/activity.mjs');
const {makeIndex,search,searchWithFilters} = require('../web/src/search.mjs');
const {personUrl} = require('../web/src/identities.mjs');

test('activity uses all three sources, ignores invalid and future dates and respects day boundaries',()=>{
  const now = Date.parse('2026-05-01T12:00:00Z');
  const ago = d=>new Date(now-86400000*d).toISOString();
  for (const [days,status] of [[30,'hot'],[31,'normal'],[180,'normal'],[181,'low']])
    assert.equal(activity({lastProposedDate:ago(days)},now).status,status);
  assert.equal(activity({lastRepoUpdatedDate:ago(4),lastProposedDate:ago(2),lastHackmdUpdatedDate:ago(1)},now).source,'note');
  assert.equal(activity({lastRepoUpdatedDate:ago(1),lastProposedDate:ago(-2)},now).source,'repo');
  assert.equal(activity({lastRepoUpdatedDate:'bad',lastProposedDate:ago(-1)},now).status,'unknown');
});

const facets = {formats:[],goals:[],sdgs:['4.1'],topics:['教育學習'],needs:['UI 設計師'],owners:['小林'],
  proposers:[],contributors:[],activity:{status:'hot',date:'2026-01-01'}};
const index = makeIndex([
  [0,'AI 查核','/projects/one.html','查證與事實查核',facets],
  [0,'Taiwan','/projects/two.html','教育',{...facets,needs:['後端工程師'],activity:{status:'low'}}],
  [4,'小林',personUrl('小林'),''],
]);
test('smart search uses recorded needs, topic equivalents and strict project filters',()=>{
  assert.equal(search(index,'查證謠言')[0].title,'AI 查核');
  assert.equal(search(index,'查證謠言',{literal:true}).length,0);
  assert.equal(search(index,'我不會寫程式，但我會設計，有哪些專案適合我？')[0].reason,'UI 設計師');
  assert.equal(search(index,'我會設計',{sdg:'5'}).length,0);
  assert.equal(search(index,'最近活躍的專案').length,1);
  assert.equal(search(index,'',{status:'low'})[0].title,'Taiwan');
  assert.equal(search(index,'AI').length,1);
  assert.equal(search(index,'我會設計 火星探險').length,0);
});
test('participant queries explain the matching project and preserve its profile link',()=>{
  const hits=search(index,'我想找曾經做過教育與 AI 的人');
  assert.equal(hits.length,1);
  assert.equal(hits[0].url,personUrl('小林'));
  assert.deepEqual(hits[0].matchedProjects,['AI 查核']);
});

test('search chips count projects within the query, keeping same-group alternatives and other result types',()=>{
  const selected = {topic:[],format:[],sdg:[],tag:[],status:[]};
  const all = searchWithFilters(index,'',{browse:'all'},selected);
  assert.equal(all.hits.length,3);
  assert.equal(all.counts.topic.get('教育學習'),2);
  const smart = searchWithFilters(index,'查證謠言',{},selected);
  assert.equal(smart.counts.topic.get('教育學習'),1);
  assert.equal(smart.counts.status.has('low'),false);
  const active = searchWithFilters(index,'',{browse:'all'},{...selected,status:['hot']});
  assert.deepEqual(active.hits.map(r=>r.title),['AI 查核']);
  assert.equal(active.counts.status.get('low'),1);
  assert.equal(active.counts.sdg.get('4'),1);
  const both = searchWithFilters(index,'',{browse:'all'},{...selected,status:['hot','low'],sdg:['4.1']});
  assert.equal(both.hits.length,2);
});

test('participant search applies chips before resolving the matching projects for each person',()=>{
  const selected = {topic:[],format:[],sdg:[],tag:[],status:['low']};
  const {hits,counts} = searchWithFilters(index,'誰在教育',{},selected);
  assert.deepEqual(hits.map(r=>r.matchedProjects),[['Taiwan']]);
  assert.equal(counts.status.get('hot'),1);
});
