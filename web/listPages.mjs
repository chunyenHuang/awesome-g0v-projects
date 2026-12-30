import fs from 'node:fs';
import path from 'node:path';
import {locales,routeLanguage} from './src/localeRoutes.mjs';
import {lists,aliases} from './src/cleanRoutes.mjs';

const site = 'https://awesome.g0v.tw';
const descriptions = {
  'resources/proposals':'依黑客松場次、日期與協作需求探索歷屆 g0v 提案。',
  'resources/notes':'依標籤與歸檔狀態查找 g0v 社群的 HackMD 共筆文件。',
  'resources/repositories':'依程式語言與授權條款探索 g0v 社群的 GitHub 程式庫。',
  about:'認識 g0v 專案資料來源、分類與參與者辨識方式，下載開放資料或協助整理。',
};
const escapeHtml = value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
function preview(slug,records) {
  if (slug==='about') return '<a href="/llms.txt">AI 索引</a> · <a href="/data/projects.json">開放資料</a>';
  const kind = ['','resources/proposals','resources/notes','resources/repositories'].indexOf(slug);
  if (kind<1) return '';
  return '<ul>'+records.filter(([type,name])=>kind===type && name && name!=='Untitled').slice(0,20)
    .map(([,name,url])=>'<li><a href="'+escapeHtml(url)+'">'+escapeHtml(name)+'</a></li>').join('')+'</ul>';
}
function write(file,html) {
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,html);
}
export function redirect(target) {
  const lang = routeLanguage(target);
  const label = {'zh-TW':'前往新網址','en-US':'Go to the new page','ja-JP':'移転先を開く','ko-KR':'새 페이지로 이동'}[lang];
  return '<!doctype html><html lang="'+locales[lang].html+'"><meta charset="utf-8"><title>'+label+'</title>'+
    '<link rel="canonical" href="'+site+target.split('?')[0]+'">'+
    '<script>const url=new URL('+JSON.stringify(target)+',location.origin);new URLSearchParams(location.search).forEach((v,k)=>url.searchParams.set(k,v));url.hash=location.hash;location.replace(url.href)</script>'+
    '<noscript><meta http-equiv="refresh" content="0;url='+escapeHtml(target)+'"></noscript>'+
    '<a href="'+escapeHtml(target)+'">'+label+'</a></html>';
}

// Every public route is a real file, so refresh and deep links work on GitHub Pages.
export function writeListPages(out) {
  const template = fs.readFileSync(path.join(out,'index.html'),'utf8');
  const index = path.join(out,'data/search.json');
  const records = fs.existsSync(index)?JSON.parse(fs.readFileSync(index,'utf8')):[];
  const assets = template.match(/<script type="module"[^>]*><\/script>|<link [^>]*href="\/assets\/[^>]*>/g)?.join('\n') || '';
  function interactive(html) {
    return html.replace('</head>',()=>assets+'</head>')
      .replace(/<body[^>]*>/,'<body><div id="root"><div class="home reading">')
      .replace('</body>','</div></div></body>');
  }
  for (const [slug,label] of Object.entries(lists)) {
    const file = path.join(out,slug,'index.html');
    if (fs.existsSync(file)) {
      write(file,interactive(fs.readFileSync(file,'utf8')));
      continue;
    }
    const url = site+'/'+slug+'/';
    const description = descriptions[slug] || label;
    const schema = {'@context':'https://schema.org','@type':slug==='about'?'AboutPage':'CollectionPage',
      name:label,url,description,inLanguage:'zh-Hant-TW'};
    write(file,template.replaceAll('令人驚奇的g0v零時政府',label+' · g0v 零時政府')
      .replace(/<meta name="description"[^>]*>/,'<meta name="description" content="'+description+'">')
      .replaceAll('"https://awesome.g0v.tw/"',JSON.stringify(url))
      .replace(/<script type="application\/ld\+json">.*?<\/script>/,()=>'<script type="application/ld+json">'+JSON.stringify(schema)+'</script>')
      .replace(/<div id="root">[\s\S]*?<\/div>/,()=>'<div id="root"><h1>'+label+'</h1><p>'+description+'</p>'+preview(slug,records)+'<a href="/">回到全站搜尋</a></div>'));
  }
  for (const name of fs.readdirSync(path.join(out,'projects'))) {
    if (!/^(sdg|topic|format)-.+\.html$/.test(name)) continue;
    const old = path.join(out,'projects',name);
    const html = fs.readFileSync(old,'utf8');
    const route = html.match(/data-list="(\/projects\/(?:topics|formats|sdgs)\/[^"/]+\/)"/)?.[1];
    if (!route) continue;
    const folder = decodeURIComponent(route).split('/')[3];
    if (!folder || /[/\\]/.test(folder) || ['.','..'].includes(folder)) throw new Error('Invalid category');
    write(path.join(out,decodeURIComponent(route),'index.html'),interactive(html));
    write(old,redirect(route));
  }
  for (const [slug,target] of Object.entries(aliases)) write(path.join(out,slug,'index.html'),redirect(target));
}
