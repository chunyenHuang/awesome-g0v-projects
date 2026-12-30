const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {locales,localized,routeLanguage,unprefixed} = require('../web/src/localeRoutes.mjs');
const {writeListPages} = require('../web/listPages.mjs');
const {writeLocalizedPages} = require('../web/seo.mjs');
const {parseHTML} = require(require.resolve('linkedom',{paths:[path.resolve('web')]}));

test('language changes preserve the clean route, query and anchor without localizing external links or data',()=>{
  const route = '/projects/topics/'+encodeURIComponent('社群協作')+'/?tag=a%26b#connections';
  for (const [code,{prefix}] of Object.entries(locales)) {
    const href = localized('/ja'+route,code);
    assert.equal(routeLanguage(href),code);
    assert.equal(unprefixed(href),route);
    assert.equal(localized(href,code),prefix+route);
    for (const shared of ['/data/search.json','/people/abc.svg','//example.com/','https://g0v.tw/','#search','/sitemap.xml']) {
      assert.equal(localized(shared,code),shared);
    }
  }
});

test('Pages serves localized text, safely escaped titles and reciprocal metadata without JavaScript',t=>{
  const out = fs.mkdtempSync(path.join(os.tmpdir(),'g0v-locales-'));
  t.after(()=>fs.rmSync(out,{recursive:true,force:true}));
  fs.copyFileSync('web/index.html',path.join(out,'index.html'));
  fs.mkdirSync(path.join(out,'projects'));
  const route = '/projects/0123456789abcdef.html';
  const site = 'https://awesome.g0v.tw';
  const name = 'Test &lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt;';
  fs.writeFileSync(path.join(out,route),`<!doctype html><html><head><title>Project</title>
    <link rel="canonical" href="${site+route}"><meta name="description" content="測試">
    <script type="application/ld+json">{"@type":"WebPage"}</script></head>
    <body><div id="project-root"><a class="return" href="/projects/">← 所有專案</a>
    <div class="intro"><div class="byline" data-count="2">專案介紹</div><h1>${name}</h1></div>
    <aside><a href="/projects/topics/社群協作/">社群協作</a></aside></div></body></html>`);
  writeListPages(out);
  const old = '/projects/1123456789abcdef.html';
  fs.copyFileSync(path.join(out,route),path.join(out,old));
  writeLocalizedPages(out,new Map([[old,route]]));
  const read = file=>fs.readFileSync(path.join(out,file),'utf8');
  const sitemap = read('sitemap.xml');
  const labels = ['社群協作','Community collaboration','コミュニティ協働','커뮤니티 협업'];
  for (const [i,lang] of Object.keys(locales).entries()) {
    const {html,prefix} = locales[lang];
    const url = site+prefix+route;
    const redirect = read(prefix+old);
    assert.ok(redirect.includes('rel="canonical" href="'+url+'"'));
    assert.ok(redirect.includes('location.replace'));
    assert.ok(!sitemap.includes(old));
    const {document:doc} = parseHTML(read(prefix+route));
    assert.equal(doc.documentElement.lang,html);
    assert.equal(doc.querySelector('link[rel=canonical]').href,url);
    assert.equal(doc.querySelector('meta[property="og:url"]').content,url);
    assert.equal(doc.querySelectorAll('script').length,1);
    const schema = JSON.parse(doc.querySelector('script').textContent);
    assert.equal(schema.inLanguage,html);
    assert.equal(schema.url,url);
    assert.ok(schema.name.includes('</title>'));
    assert.equal(doc.querySelector('.return').href,prefix+'/projects/');
    assert.ok(doc.body.textContent.includes(labels[i]));
    const alternate = doc.querySelectorAll('link[hreflang]');
    assert.equal(alternate.length,5);
    for (const {prefix:p,hreflang} of Object.values(locales)) {
      assert.equal(alternate.find(a=>a.getAttribute('hreflang')===hreflang).href,site+p+route);
    }
    assert.equal(doc.querySelector('[hreflang=x-default]').href,site+route);
    assert.ok(sitemap.includes('<loc>'+url+'</loc>'));
    assert.ok(read(prefix+'/llms.txt').includes(site+prefix+'/projects/'));
    assert.ok(read(prefix+'/index.html').includes('href="'+prefix+'/people/"'));
  }
});
