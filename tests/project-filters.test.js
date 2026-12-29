const {test} = require('node:test');
const assert = require('node:assert/strict');
const {projectSelections, projectFilterUrl, toggleSelection, filterProjects} = require('../web/src/projectFilters.mjs');

const projects = [
  {topics:['甲','乙'], formats:['地圖'], sdgs:['16.3','16.5'], tags:['GIS']},
  {topics:['乙'], formats:['網站'], sdgs:['16.5'], tags:[]},
  {topics:['丙'], formats:['地圖'], sdgs:['1.3'], tags:['GIS']},
  {topics:['甲'], formats:['地圖'], sdgs:['16.7'], tags:[]},
];
const select = search => projectSelections({pathname:'/projects/', search});

test('multiple project chips round-trip through category links without losing search or activity', () => {
  const selected = select('topic=甲&topic=乙&format=地圖&format=網站&sdg=16.3&sdg=16.5&tag=GIS');
  const url = new URL(projectFilterUrl(selected, '?topic=old&q=test&status=hot'), 'https://example.org');
  assert.equal(decodeURIComponent(url.pathname), '/projects/topics/甲/');
  assert.deepEqual(url.searchParams.getAll('topic'), ['乙']);
  assert.deepEqual(projectSelections(url), selected);
  assert.equal(projectFilterUrl({}, url.search), '/projects/?q=test&status=hot');
});

test('project choices match any within a category and all across categories, counting each project once', () => {
  const {rows,counts} = filterProjects(projects, select('topic=甲&topic=乙&format=地圖'));
  assert.deepEqual(rows,[projects[0],projects[3]]);
  assert.equal(counts.topic.get('丙'),1);
  assert.equal(counts.format.get('網站'),1);
  assert.equal(counts.sdg.get('16'),2);
  assert.equal(counts.sdg.has('1'),false);
  assert.deepEqual(filterProjects(projects,select('sdg=1&tag=GIS')).rows,[projects[2]]);
});

test('SDG targets narrow their own goal and preserve independent goal selections', () => {
  const selected = select('sdg=1&sdg=16');
  const toggle = id => { selected.sdg = toggleSelection(selected,'sdg',id); };
  toggle('16.3');
  assert.deepEqual(selected.sdg,['1','16.3']);
  toggle('16.5');
  assert.deepEqual(filterProjects(projects,selected).rows,projects.slice(0,3));
  toggle('16.3');
  toggle('16.5');
  assert.deepEqual(selected.sdg,['1','16']);
  toggle('16.7');
  toggle('16');
  assert.deepEqual(selected.sdg,['1']);
});
