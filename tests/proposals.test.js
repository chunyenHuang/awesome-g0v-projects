const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {writeData} = require('../functions/process');
const {generate, projectPath} = require('../functions/pages');
const {proposalPath, editionLabel} = require('../web/src/proposals.mjs');
const {makeIndex, search} = require('../web/src/search.mjs');

test('proposal URLs use source rows and preserve edition zero', () => {
  assert.equal(proposalPath(75015),'/proposals/75015.html');
  assert.throws(()=>proposalPath('../other'));
  assert.equal(editionLabel('0','g0v hackath0n | 第零次黑客松'),'0 · 第零次黑客松');
  assert.equal(editionLabel('46','g0v hackath46n｜九週年黑客松'),'46 · 九週年黑客松');
});

test('each talk has its own resources and links to all associated projects, even when names match', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'g0v-proposals-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const project = (name,rows) => ({name,g0v_db_rows:rows,github_repos:'',owners:'',tags:''});
  const proposal = (row,term,topic) => ({row,term,topic,project:'同名提案',date:'2026/1/1',
    owner_name:'Ivy',three_brief:[],manpower:[],tags:[]});
  writeData(path.join(root,'data'),{
    projects:[project('長期專案','75015,74012'),project('共同提案','74012')],
    db:[
      {...proposal(75015,'75','字幕翻譯'),guideline:'https://example.org/slides',
        other_document:'https://example.org/notes\nhttps://example.org/slides',
        sourceUrl:'https://example.org/sheet#gid=0&range=A15'},
      {...proposal(74012,'74','口譯 <script>alert(1)</script>'),video_link:'https://example.org/movie'},
      {...proposal(2,'0',''),other_document:'javascript:alert(1)'},
    ],
    owners:[{}],tags:[{}],posts:[{id:'test',tags:[]}],repos:[{full_name:'user/demo',html_url:'https://github.com/user/demo',contributors:[]}],logs:[],
  });
  generate(root);
  const read = file => fs.readFileSync(path.join(root,file),'utf8');
  const [latest,earlier,unlinked] = [75015,74012,2].map(id=>read(proposalPath(id)));
  assert.ok(latest.includes(projectPath('長期專案')));
  assert.ok(!latest.includes(projectPath('共同提案')));
  assert.ok(latest.includes(proposalPath(74012)));
  assert.match(latest,/range=A15/);
  assert.equal(latest.split('href="https://example.org/slides"').length,2);
  assert.match(latest,/example.org\/notes/);
  assert.doesNotMatch(latest,/example.org\/movie/);
  assert.match(earlier,/example.org\/movie/);
  assert.doesNotMatch(earlier,/example.org\/slides|<script>alert/);
  for (const name of ['長期專案','共同提案']) {
    assert.ok(earlier.includes(projectPath(name)));
    assert.ok(read(projectPath(name)).includes(proposalPath(74012)));
  }
  assert.ok(read(projectPath('長期專案')).includes(proposalPath(75015)));
  assert.doesNotMatch(unlinked,/關聯專案|href="javascript:/);
  assert.match(unlinked,/range=A2/);
  const index = makeIndex(JSON.parse(read('data/search.json')));
  assert.equal(search(index,'字幕翻譯').find(hit=>hit.kind===1).url,proposalPath(75015));
  for (const row of [75015,74012,2]) assert.ok(read('sitemap.xml').includes(proposalPath(row)));
});
