const {test} = require('node:test');
const assert = require('node:assert/strict');
const {featuredProjects} = require('../functions/featured');

const now = Date.parse('2026-12-01T15:00:00Z');
const project = (name,topic=name)=>({
  name, topics:[topic], formats:['網站平台'], description:'專案介紹 '+name,
  proposals:[], repos:[], status:'low', activity:{status:'low'},
});
test('daily features use Taipei midnight, fill ten batches and never repeat',()=>{
  const projects = Array.from({length:60},(_,i)=>project('project'+i,'topic'+(i%6)));
  const batches = featuredProjects(projects,now);
  assert.equal(batches.length,10);
  assert.equal(new Set(batches.flat().map(c=>c.name)).size,30);
  for (const batch of batches) assert.equal(new Set(batch.map(c=>c.topic)).size,3);
  assert.deepEqual(featuredProjects(projects,now+3599999),batches);
  assert.notDeepEqual(featuredProjects(projects,now+3600000),batches);
});
test('feature reasons use dated requests separately from current activity',()=>{
  const hot = {...project('recent'),status:'hot',activity:{status:'hot'}};
  hot.proposals=[{date:'2020/1/1',manpower:['翻譯']}];
  const help = project('help');
  help.proposals=[{date:'2026/11/1',manpower:['無','設計']}];
  const other = project('other');
  other.proposals=[{date:'2027/1/1',manpower:['未來需求']}];
  const [batch] = featuredProjects([other,hot,help],now);
  assert.deepEqual(batch.map(c=>c.reason),['help','active','discover']);
  assert.equal(batch[0].need,'設計');
  assert.equal(batch[0].date,'2026/11/1');
  assert.equal(batch[1].need,undefined);
});
test('manual selections are reserved, missing entries ignored and small pools terminate',()=>{
  const picks = featuredProjects([project('a'),project('b'),project('c')],now,['b','invalid','b','a']);
  assert.deepEqual(picks.map(b=>b[0].name),['b','a']);
  assert.equal(picks.flat().length,3);
  assert.equal(picks[0][0].reason,'manual');
  assert.deepEqual(featuredProjects([],now),[]);
});
