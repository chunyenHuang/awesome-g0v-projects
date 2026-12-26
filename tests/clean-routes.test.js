const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {lists,legacyRoute} = require('../web/src/cleanRoutes.mjs');
const {writeListPages} = require('../web/listPages.mjs');
const {projectPath} = require('../functions/pages');

test('old links retain query strings and encoded project names without open redirects',()=>{
  for (const slug of Object.keys(lists)) assert.equal(legacyRoute('#/'+slug),'/'+slug+'/');
  assert.equal(legacyRoute('#/'),'/');
  assert.equal(legacyRoute('#/?q=a%2Fb&sdg=4'),'/?q=a%2Fb&sdg=4');
  assert.equal(legacyRoute('#/project/a%2Fb/dashboard',projectPath),projectPath('a/b'));
  assert.equal(legacyRoute('#/project/a%2Fb/repos',projectPath),projectPath('a/b')+'#repos');
  assert.equal(legacyRoute('#connections'),null);
  assert.equal(legacyRoute('#//example.com'),'/');
});
test('Pages directory entries have unique canonical URLs and preserve HTML content',t=>{
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'list-pages-'));
  t.after(()=>fs.rmSync(out,{recursive:true,force:true}));
  fs.copyFileSync('web/index.html',path.join(out,'index.html'));
  fs.mkdirSync(path.join(out,'projects'));
  fs.writeFileSync(path.join(out,'projects/index.html'),'<html><head><link rel="canonical" href="https://awesome.g0v.tw/projects/"></head><body>目錄清單</body></html>');
  writeListPages(out);
  for (const slug of Object.keys(lists)) {
    const html = fs.readFileSync(path.join(out,slug,'index.html'),'utf8');
    assert.ok(html.includes('rel="canonical" href="https://awesome.g0v.tw/'+slug+'/"'));
    if (slug==='projects') assert.ok(html.includes('目錄清單'));
    assert.ok(html.includes('/src/index.jsx'));
  }
});

test('project and resource shortcuts converge on canonical pages',()=>{
  const {directoryQuery,categoryPath} = require('../web/src/cleanRoutes.mjs');
  assert.equal(legacyRoute('#/developers'),'/people/');
  assert.equal(legacyRoute('#/unsolved'),'/resources/notes/?archive=unassigned');
  assert.equal(legacyRoute('#/repositories?q=a'),'/resources/repositories/?q=a');
  assert.equal(directoryQuery(new URLSearchParams('browse=projects')),'/projects/');
  assert.equal(directoryQuery(new URLSearchParams('topic=政府治理&sdg=16')),categoryPath('topic','政府治理')+'?sdg=16');
  assert.equal(directoryQuery(new URLSearchParams('q=政府&sdg=16')),undefined);
});
test('archive filters include all linked projects and distinguish template notes',()=>{
  const {archiveState} = require('../web/src/archive.mjs');
  assert.equal(archiveState({projectNames:['x']},true),'linked');
  assert.equal(archiveState({projectName:'x'},false),'linked');
  assert.equal(archiveState({},false),'unassigned');
  assert.equal(archiveState({title:' Untitled '},true),'untitled');
  assert.equal(archiveState({title:'Talk slides template'},true),'template');
  assert.equal(archiveState({title:'會議'},true),'titled');
});
