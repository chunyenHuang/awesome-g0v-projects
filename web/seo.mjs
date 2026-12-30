import {redirect} from './listPages.mjs';
import {projectSummary} from './src/projectSummary.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {parseHTML} from 'linkedom';
import {languages,localeIndex,translate} from './src/locale.mjs';
import {localized,locales} from './src/localeRoutes.mjs';
import {tagLabel} from './src/tagLabels.mjs';
import {staticRenderer} from './src/staticLabels.mjs';
import {activityText} from './src/activity.mjs';
import reasons from './src/sdgReasons.en.json' with {type:'json'};
import {publication} from '../functions/publication.js';
import {lists} from './src/cleanRoutes.mjs';

const site = 'https://awesome.g0v.tw';
const codes = Object.keys(locales);
const directory = {
  '/':['令人驚奇的g0v零時政府','Awesome g0v Projects'],
  '/projects/':['探索專案','Explore projects'],
  '/people/':['參與者名錄','People'],
  '/resources/proposals/':['歷屆提案','Proposals'],
  '/resources/notes/':['共筆文件','Notes'],
  '/resources/repositories/':['程式庫','Repositories'],
  '/about/':['關於與開放資料','About & open data'],
};
const descriptions = {
  '/':['探索台灣 g0v 零時政府的公民科技專案、歷屆黑客松提案、共筆、GitHub 程式庫與社群參與者。',
    'Explore civic tech in Taiwan with g0v. Discover projects, hackathon proposals, shared notes, GitHub repositories and the people behind them.',
    '台湾のシビックテックコミュニティ g0v 零時政府のプロジェクト、ハッカソンの提案、共同ノート、GitHub リポジトリ、参加者を探せます。',
    '대만 시빅테크 커뮤니티 g0v 제로 정부의 프로젝트와 해커톤 제안, 공동 노트, GitHub 저장소, 참여자를 찾아보세요.'],
  '/projects/':['依議題、形式與聯合國永續發展目標探索台灣 g0v 公民科技專案。','Browse Taiwan’s g0v civic tech projects by topic, format and UN Sustainable Development Goal.','台湾の g0v シビックテックプロジェクトを分野、形式、国連の持続可能な開発目標（SDGs）から探せます。','대만 g0v 시빅테크 프로젝트를 주제, 형식, 유엔 지속가능발전목표(SDGs)별로 살펴보세요.'],
  '/people/':['探索 g0v 坑主、提案人、GitHub 貢獻者和他們共同參與的專案。','Meet g0v project leads, proposal authors and GitHub contributors and explore how they collaborate.','g0v のリーダー、提案者、GitHub 貢献者と共同プロジェクトを紹介します。','g0v 리더, 제안자, GitHub 기여자와 이들의 협업 프로젝트를 살펴보세요.'],
  '/resources/proposals/':['依場次、日期與協作需求探索歷屆 g0v 黑客松提案。','Find g0v hackathon proposals by event, date and requests for help.','g0v ハッカソンの提案を開催回、日付、募集内容から探せます。','행사 회차, 날짜, 도움 요청별로 g0v 해커톤 제안을 찾아보세요.'],
  '/resources/notes/':['依標籤與歸檔狀態查找 g0v 社群的 HackMD 共筆文件。','Explore g0v community notes on HackMD by tag and project association.','タグやプロジェクトとの関連から g0v の HackMD 共同ノートを探せます。','태그와 프로젝트 연결 상태로 g0v의 HackMD 공동 노트를 찾아보세요.'],
  '/resources/repositories/':['依程式語言與授權條款探索 g0v 社群的 GitHub 程式庫。','Explore the g0v community’s GitHub repositories by programming language and license.','g0v の GitHub リポジトリをプログラミング言語とライセンスから探せます。','프로그래밍 언어와 라이선스별로 g0v의 GitHub 저장소를 살펴보세요.'],
  '/about/':['認識 g0v 專案資料來源、分類與參與者辨識方式，下載開放資料或協助整理。','Learn how g0v projects are classified and participants identified. Download open data and help improve the directory.','g0v のデータソース、分類方法、参加者の識別方法を紹介します。オープンデータのダウンロードや整理に参加できます。','g0v의 자료 출처, 프로젝트 분류 및 참여자 식별 방식을 알아보고 공개 데이터를 내려받거나 정리에 참여하세요.'],
};

function label(text,lang) {
  const [,prefix='',name] = /^(SDG [\d.]+ )?([\s\S]*)$/.exec(text);
  return prefix+tagLabel(name,lang);
}
const chrome = new Map(Object.entries({
  搜尋:'Search',專案:'Projects',參與者:'People',社群資源:'Resources',關於:'About',關於與開放資料:'About & open data',
  協助整理:'Help organize',所有專案:'All projects',聯合國目標原文:'UN goal',專案介紹:'Project overview',
  如何參與:'Get involved','歷次記錄的協作需求，參與前請先向團隊確認。':'Past requests. Check with the team before joining.',
  歷次提案:'Proposal history',專案網站與文件:'More resources',相關共筆:'Notes',專案標籤:'Project tags',
  '聯合國 SDGs · 編輯對照':'UN SDGs',原始標籤:'Original tags',關鍵字:'Keywords',開放資料:'Open data',
  'AI 索引':'Open data & AI index',回到全站搜尋:'Search all',
}));

function localizeContent(doc,route,lang,footers) {
  const tr = (zh,en)=>translate(zh,en,lang);
  const i = localeIndex(lang);
  const one = s=>doc.querySelector(s);
  const all = s=>doc.querySelectorAll(s);
  const name = one('h1')?.textContent || '';
  const project = one('#project-root');
  const profile = one('.person');
  const proposal = one('.proposal');
  const footer = one('.publication');
  if (footer) footer.outerHTML = footers[i];
  if (profile || proposal || project) staticRenderer(doc)(lang);
  for (const el of all('header nav a,footer>a,#root>a,.reading main>a,.reading h2,#project-root h2:not(.network h2),#project-root .join small,#project-root .intro>.byline:first-child')) {
    const en = chrome.get(el.textContent);
    if (en) el.textContent = tr(el.textContent,en);
  }
  one('header summary')?.setAttribute('aria-label',tr('選單','Menu'));
  for (const span of all('.network li span')) {
    span.textContent = span.textContent.replace(/(\d+) 個(其他|共同)專案/,(_,n,which)=>
      [_,n+(which==='其他'?' other projects':' shared projects'),(which==='其他'?'他の':'共通の')+'プロジェクト '+n+' 件',(which==='其他'?'다른':'공동')+' 프로젝트 '+n+'개'][i]);
  }
  if (profile) {
    return [name+' · g0v '+tr('參與者','Participant'),one('[data-english]').textContent];
  }
  if (proposal) {
    const {term,date,authors} = one('.intro').dataset;
    const title = [name,'g0v '+tr('黑客松','Hackathon')+' '+tr('提案','Proposal'),term].filter(Boolean).join(' · ');
    const info = one('.intro p')?.textContent;
    const when = date?' ('+date+')':'';
    const summary = [
      name+' · g0v '+(term?'第 '+term+' 屆':'')+'黑客松提案'+when+(authors?' · 提案人 '+authors:''),
      '“'+name+'” was proposed'+(authors?' by '+authors:'')+' at the g0v hackathon'+(term?' #'+term:'')+when+'.',
      '「'+name+'」は'+(term?'第'+term+'回':'')+' g0v ハッカソン'+when+'で'+(authors?authors+' が提案した企画です。':'提案された企画です。'),
      '「'+name+'」 · '+(term?'제'+term+'회 ':'')+'g0v 해커톤'+when+'에서 '+(authors?authors+' 님이 제안한 프로젝트입니다.':'제안된 프로젝트입니다.'),
    ][i];
    if (lang!=='zh-TW') {
      const intro = one('.intro .byline');
      intro.textContent = tr('黑客松','Hackathon')+' · '+tr('提案','Proposal');
      const p = doc.createElement('p');
      p.textContent = summary;
      one('h1').after(p);
    }
    return [title,[summary,info].filter(Boolean).join(' · ')];
  }
  if (project) {
    one('.return').textContent = '← '+tr('所有專案','All projects');
    for (const span of all('.intro .byline span')) {
      const node = span.firstChild;
      node.data = node.data.replace(/^坑主/,tr('坑主','Project leads')).replace(/^最近提案/,tr('最近提案','Latest proposal'));
    }
    const intro = one('.intro>p:not(.activity)');
    if (intro) intro.textContent = intro.textContent.replace(/^提案重點 · /,tr('提案重點','Proposal highlights')+' · ');
    const activity = one('.intro .activity');
    if (activity?.dataset.activity) activity.textContent = activityText(JSON.parse(activity.dataset.activity),lang);
    const topics = all('aside a[href^="/projects/topics/"]').map(a=>a.textContent);
    const summary = projectSummary(name,topics,Number(one('.intro .byline').dataset.count),lang);
    if (summary) {
      const p = doc.createElement('p');
      p.textContent = summary;
      one('h1').after(p);
    }
    const tags = [];
    for (const a of all('aside a')) {
      a.textContent = label(a.textContent,lang);
      if (a.getAttribute('href').startsWith('/projects/')) tags.push(a.textContent);
      const node = a.nextSibling;
      if (node?.nodeType===3 && node.data.startsWith(' · ')) {
        const reason = node.data.slice(3);
        node.data = ' · '+tr(reason,reasons[reason]);
      }
    }
    const title = name+' · '+tr('公民科技專案','Project');
    const description = summary
      ? [summary,...tags.filter(t=>t.startsWith('SDG ')),one('.intro .byline span')?.textContent].filter(Boolean).join(' · ')
      : one('meta[name=description]').getAttribute('content');
    return [title,description];
  }
  if (directory[route]) {
    const title = tr(...directory[route]);
    const description = descriptions[route][i];
    if (one('h1')) one('h1').textContent = title;
    if (one('h1+p')) one('h1+p').textContent = description;
    if (route==='/') {
      const root = one('#root');
      root.querySelector('a')?.remove();
      for (const [href,labels] of Object.entries(directory).slice(1)) {
        const a = doc.createElement('a');
        a.href = href;
        a.textContent = tr(...labels);
        root.append(a,' ');
      }
    }
    if (route==='/projects/') {
      const heading = one('main h2');
      if (heading) heading.textContent = tr('專案標籤','Project tags')+' · '+tr('聯合國 SDGs','UN SDGs');
      for (const a of all('main ol:first-of-type a')) a.textContent = label(a.textContent,lang);
    }
    return [title,description];
  }
  const category = label(name.replace(/ · g0v 專案$/,''),lang);
  const title = category+' · g0v '+tr('專案','Projects');
  const n = all('main ol li').length;
  const description = [category+'收錄 '+n+' 個相關公民科技專案。','Explore '+n+' g0v civic tech projects related to '+category+'.',
    category+' に関連する g0v のシビックテックプロジェクト '+n+' 件を紹介します。',
    category+' 관련 g0v 시빅테크 프로젝트 '+n+'개를 살펴보세요.'][i];
  one('h1').textContent = title;
  one('h1+p').textContent = description;
  return [title,description];
}

function setMetadata(doc,route,lang,title,summary) {
  const {html,prefix} = locales[lang];
  const head = doc.head;
  const canonical = head.querySelector('link[rel="canonical"]');
  // A few SDG targets have exactly the same project set as their parent.
  const original = new URL(canonical.href).pathname;
  const url = site+localized(original,lang);
  const chars = [...summary.replace(/\s+/g,' ').trim()];
  const description = chars.length>200 ? chars.slice(0,199).join('').trimEnd()+'…' : chars.join('');
  doc.documentElement.lang = html;
  doc.documentElement.setAttribute('data-locale-prefix',prefix);
  doc.documentElement.setAttribute('data-prerendered','true');
  canonical.href = url;
  const fullTitle = title==='Awesome g0v Projects' ? title : title+' | Awesome g0v Projects';
  // linkedom serializes title as raw text. Escape original project names before serialization.
  doc.title = fullTitle.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function append(tag,attrs) {
    const node = doc.createElement(tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    head.append(node);
  }
  for (const code of codes) {
    append('link',{rel:'alternate',hreflang:locales[code].hreflang,href:site+localized(original,code)});
    if (code!==lang) append('meta',{property:'og:locale:alternate',content:code.replace('-','_')});
  }
  append('link',{rel:'alternate',hreflang:'x-default',href:site+original});
  for (const [key,value] of Object.entries({
    description,'og:title':fullTitle,'og:description':description,'og:url':url,'og:locale':lang.replace('-','_'),
    'twitter:title':fullTitle,'twitter:description':description,
  })) {
    const attr = key.startsWith('og:')?'property':'name';
    const meta = head.querySelector('meta['+attr+'="'+key+'"]');
    if (meta) meta.setAttribute('content',value);
    else append('meta',{[attr]:key,content:value});
  }
  const script = head.querySelector('script[type="application/ld+json"]');
  if (script) {
    const schema = JSON.parse(script.textContent);
    Object.assign(schema,{name:title,description,url,inLanguage:html});
    if (schema.keywords) schema.keywords = schema.keywords.map(word=>label(word,lang));
    if (route!=='/') schema.isPartOf = {'@type':'WebSite',name:'Awesome g0v Projects',url:site+localized('/',lang)};
    script.textContent = JSON.stringify(schema).replaceAll('<','\\u003c');
  }
  return original===route;
}

function write(out,route,content) {
  const file = path.join(out,decodeURIComponent(route),route.endsWith('/')?'index.html':'');
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,content);
}

function indexText(lang) {
  const lines = ['# Awesome g0v Projects','', '> '+descriptions['/'][localeIndex(lang)],''];
  for (const [route,labels] of Object.entries(directory)) {
    lines.push('- ['+translate(...labels,lang)+']('+site+localized(route,lang)+')');
  }
  lines.push('','## '+translate('開放資料','Open data',lang),'','- [Sitemap]('+site+'/sitemap.xml)');
  for (const key of ['projects','g0vDbData','repos','hackmd','participants']) {
    lines.push('- ['+key+' JSON]('+site+'/data/'+key+'.json)');
  }
  lines.push('');
  for (const code of codes) lines.push('- ['+languages[code]+']('+site+localized('/llms.txt',code)+')');
  return lines.join('\n')+'\n';
}

// Only real HTML pages get language variants. Shared JS, avatars and JSON stay at the root.
export function writeLocalizedPages(out,redirects=new Map()) {
  const routes = ['/',...Object.keys(lists).map(slug=>'/'+slug+'/')];
  for (const folder of ['projects','people','proposals']) {
    const dir = path.join(out,folder);
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir,{recursive:true}).sort()) {
      if (/^(?:[a-f0-9]{16}|(?:name|github)-[a-z0-9-]+|\d+)\.html$/.test(name)) routes.push('/'+folder+'/'+name);
      const match = /^(topics|formats|sdgs)\/([^/]+)\/index\.html$/.exec(name);
      if (match) routes.push('/projects/'+match[1]+'/'+encodeURIComponent(match[2])+'/');
    }
  }
  const urls = [];
  const footers = publication(out);
  for (const route of routes) {
    if (redirects.has(route)) continue; // Ignore stale detail pages in local builds.
    const source = fs.readFileSync(path.join(out,decodeURIComponent(route),route.endsWith('/')?'index.html':''),'utf8');
    for (const lang of codes) {
      const {document:doc} = parseHTML(source);
      const [title,description] = localizeContent(doc,route,lang,footers);
      for (const a of doc.querySelectorAll('a[href^="/"]')) a.setAttribute('href',localized(a.getAttribute('href'),lang));
      const target = localized(route,lang);
      if (setMetadata(doc,route,lang,title,description)) urls.push(site+target);
      write(out,target,doc.toString());
    }
  }
  for (const lang of codes) {
    for (const [from,to] of redirects) {
      if (fs.existsSync(path.join(out,to))) write(out,localized(from,lang),redirect(localized(to,lang)));
    }
    write(out,localized('/llms.txt',lang),indexText(lang));
  }
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    urls.map(url=>'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n';
  write(out,'/sitemap.xml',xml);
  console.log('Localized HTML:',routes.length*codes.length,'Canonical URLs:',urls.length);
}
