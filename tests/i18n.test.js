const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const zh = require('../web/public/assets/i18n/translations/zh-TW.json');
const en = require('../web/public/assets/i18n/translations/en-US.json');
const taxonomy = require('../data/taxonomy.json');
const sdgs = require('../data/sdgs.json');
const reasons = require('../web/src/sdgReasons.en.json');
const {tagLabel} = require('../web/src/tagLabels.mjs');
const {selectRows} = require('../web/src/list.mjs');

test('English and Chinese UI keys match and each literal translation key resolves',()=>{
  assert.deepEqual(Object.keys(zh).sort(),Object.keys(en).sort());
  for (const key of Object.keys(zh)) {
    assert.ok(zh[key].trim() && en[key].trim(),key);
    assert.doesNotMatch(en[key],/\p{Script=Han}/u,key);
  }
  for(const file of fs.readdirSync('web/src',{recursive:true}).filter(f=>/\.jsx?$/.test(f))) {
    const source = fs.readFileSync('web/src/'+file,'utf8');
    for(const [,key] of source.matchAll(/\bt\(['"]([\w.]+)['"]/g)) assert.ok(Object.hasOwn(en,key),file+' '+key);
    if (file.endsWith('.jsx')) assert.doesNotMatch(source,/>[^<>{}\n]*\p{Script=Han}[^<>{}\n]*</u,file);
  }
});
test('all project topics, formats, SDGs and editorial explanations have English labels',()=>{
  for (const value of [...Object.keys(taxonomy.topics),...Object.keys(taxonomy.formats),
    ...sdgs.goals.map(g=>g.name),...Object.values(sdgs.targets)]) {
    assert.equal(tagLabel(value,false),value);
    assert.doesNotMatch(tagLabel(value,true),/\p{Script=Han}/u,value);
  }
  for (const reason of Object.values(sdgs.projects).flatMap(Object.values)) assert.ok(reasons[reason],reason);
});
test('translated tags remain searchable with their original filter values',()=>{
  for(const query of ['社群協作','Community collaboration']) {
    assert.deepEqual(selectRows([{tags:['社群協作']}],['tags'],query,{tags:['社群協作']}),[0]);
  }
  assert.equal(tagLabel('未登錄名稱',true),'未登錄名稱');
});

const {translations,translate} = require('../web/src/locale.mjs');
const {interpret} = require('../web/src/intent.mjs');
for (const [lang,topic] of [['ja-JP','コミュニティ協働'],['ko-KR','커뮤니티 협업']]) {
  test(lang+' covers all UI keys, filters, explanations and search examples',()=>{
    const labels = require('../web/public/assets/i18n/translations/'+lang+'.json');
    assert.deepEqual(Object.keys(labels).sort(),Object.keys(zh).sort());
    for (const [key,value] of Object.entries(labels)) assert.ok(value.trim(),key);
    for (const key of [...Object.keys(taxonomy.topics),...Object.keys(taxonomy.formats),
      ...sdgs.goals.map(g=>g.name),...Object.values(sdgs.targets)]) {
      assert.ok(translations.has(tagLabel(key,true)),key);
    }
    for (const value of Object.values(reasons)) assert.ok(translations.has(value),value);
    for (const value of ['I can design','Fact-checking','Recently active projects']) {
      assert.deepEqual(interpret(translate('',value,lang))?.reasons,interpret(value).reasons);
    }
    assert.equal(tagLabel('社群協作',lang),topic);
    assert.equal(tagLabel('未登錄名稱',lang),'未登錄名稱');
    assert.deepEqual(selectRows([{tags:['社群協作']}],['tags'],topic,{tags:['社群協作']}),[0]);
  });
}
test('shared UI labels include Japanese and Korean',()=>{
  for (const file of fs.readdirSync('web/src',{recursive:true}).filter(f=>f.endsWith('.jsx'))) {
    const src = fs.readFileSync('web/src/'+file,'utf8');
    for (const [,key] of src.matchAll(/\btr\('[^']*',\s*'([^']+)'\)/g)) {
      assert.ok(translations.has(key.trim()),file+' '+key);
    }
  }
  for(const [key,labels] of translations) assert.ok(labels.length===2 && labels.every(s=>s.trim()),key);
});

test('language changes always render static labels from the original text',async t=>{
  const {bindStaticLabels} = require('../web/src/staticLabels.mjs');
  const node = {nodeType:3,data:'跨專案合作網絡',set textContent(value){this.data=value}};
  global.Node = {TEXT_NODE:3};
  global.document = {querySelector:()=>null,querySelectorAll:s=>s.includes('.network>h2')?[{childNodes:[node]}]:[]};
  t.after(()=>{delete global.Node; delete global.document});
  let change;
  bindStaticLabels({language:'ko-KR',on:(_,fn)=>{change=fn}});
  assert.equal(node.data,'프로젝트 간 연결망');
  change('ja-JP');
  assert.equal(node.data,'プロジェクト間のつながり');
  change('zh-TW');
  assert.equal(node.data,'跨專案合作網絡');
});

test('chip colors use stable taxonomy keys and keep project leads distinct from proposers',()=>{
  const {tagKind,filterKind} = require('../web/src/chipKind.mjs');
  for (const [kind,group] of [['topic',taxonomy.topics],['format',taxonomy.formats]]) {
    for (const value of Object.keys(group)) {
      assert.equal(tagKind(value),kind);
      assert.equal(filterKind('tags',value),kind);
    }
  }
  assert.equal(tagKind('未分類的自訂標籤'),'tag');
  assert.equal(filterKind('roles','owner'),'owner');
  assert.equal(filterKind('owners','au'),'owner');
  assert.notEqual(filterKind('owner_name','au'),'owner');
  assert.notEqual(filterKind('roles','proposer'),'owner');
  assert.equal(filterKind('sdgs','4'),undefined);
});
