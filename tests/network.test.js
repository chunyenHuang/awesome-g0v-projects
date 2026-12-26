const {test} = require('node:test');
const assert = require('node:assert/strict');
const {networkIndex,networkSection} = require('../functions/network');

const member = (id,projects,name=id)=>({
  name,url:'/people/'+id+'.html',projects,aliases:[],avatar:{src:'/avatar.svg'},
});
test('network uses distinct identities, counts each shared project once and excludes solo projects',()=>{
  const me=member('me',['A','A','B','solo']);
  const one=member('one',['A','A'],'same');
  const two=member('two',['A','B'],'same');
  const other=member('other',['C']);
  const graph=networkIndex([me,one,two,other],name=>'/projects/'+name+'.html');
  const {people,projects}=graph(me);
  assert.deepEqual(projects.map(p=>p.name),['A','B']);
  assert.deepEqual(people.map(p=>[p.url,p.shared]),[[two.url,[0,1]],[one.url,[0]]]);
  assert.equal(graph(two).people.find(p=>p.url===me.url).shared.length,2);
  assert.doesNotMatch(networkSection(graph(other)),/network.js/);
});
test('embedded network JSON cannot close the script tag',()=>{
  const title='</script><script>alert(1)</script>';
  const me=member('me',[title]);
  const graph=networkIndex([me,member('peer',[title])],()=>'/projects/a.html')(me);
  const html=networkSection(graph,()=>'<a>peer</a>');
  const data=html.match(/type="application\/json">(.+?)<\/script>/)[1];
  assert.equal(JSON.parse(data).projects[0].name,title);
  assert.doesNotMatch(html,/alert\(1\)<\/script>/);
});

test('project graph excludes its origin, deduplicates shared work and keeps single-project participants',()=>{
  const {projectNetworkIndex} = require('../functions/network');
  const graph = projectNetworkIndex([
    member('a',['A','B','B','C']),member('b',['A','B']),member('c',['A']),member('d',['D']),
  ],name=>'/projects/'+name+'.html');
  const {people,projects} = graph('A');
  assert.deepEqual(projects.map(p=>p.name),['B','C']);
  assert.deepEqual(people.map(p=>[p.name,p.shared]),[['a',[0,1]],['b',[0]],['c',[]]]);
  assert.deepEqual(graph('B').people.map(p=>p.name),['a','b']);
  assert.doesNotMatch(networkSection(graph('D')),/network.js/);
  assert.doesNotMatch(networkSection(graph('absent')),/network.js/);
});
