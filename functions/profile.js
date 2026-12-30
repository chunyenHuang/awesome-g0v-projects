const {tagLabel} = require('../web/src/tagLabels.mjs');
const {createHash} = require('node:crypto');
const {personUrl,personFor} = require('../web/src/identities.mjs');
const {bylineNames} = require('../web/src/participants.mjs');

const labels = {owner:'坑主',proposer:'提案人',github:'GitHub 貢獻者'};
const descending = (a,b) => b[1]-a[1];
const count = (map,key) => map.set(key,(map.get(key) || 0)+1);

function pixelAvatar(url) {
  const seed = createHash('sha256').update(url).digest();
  let cells = '';
  for (let y=0; y<7; y++) for (let x=0; x<7; x++) {
    const n = seed[y*4 + Math.min(x,6-x)];
    if (n%3) cells += `<rect x="${x+1}" y="${y+1}" width="1" height="1" fill="${n%2 ? '#13364a' : '#07816c'}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9" shape-rendering="crispEdges"><rect width="9" height="9" fill="#c4f3df"/>${cells}</svg>`;
}

function portrait(person,image) {
  const {url,github} = person;
  const fallback = url.replace(/\.html$/,'.svg');
  const src = /^https:\/\/avatars\.githubusercontent\.com\//.test(image) ? image :
    github ? 'https://github.com/'+encodeURIComponent(github)+'.png?size=192' : '';
  return {src:src || fallback,fallback};
}

function profileBody(person,byName,byRepo,{esc,related,categoryPath,projectPath},profile,network) {
  const {name,url,aliases,github,projects,repos} = person;
  const identity = github && personFor(null,github);
  const inferred = identity && identity.evidence !== 'owners.csv';
  const bio = profile?.bio ? '<p class="github-bio"><small>GitHub 自我介紹</small>'+esc(profile.bio)+'</p>' : '';
  const topics = new Map(), years = new Map(), roles = new Map();
  const signed = text => bylineNames(text).some(n => personUrl(n) === url);
  const timeline = new Map();
  let proposals = 0;
  const rows = projects.map(title => {
    const p = byName.get(title);
    const records = p.proposals.filter(x => signed(x.owner_name));
    proposals += records.length;
    for (const x of records) {
      const year = String(x.date).match(/^(?:19|20)\d{2}/)?.[0];
      if (year) {
        count(years,year);
        if (!timeline.has(year)) timeline.set(year,new Set());
        timeline.get(year).add(title);
      }
    }
    const badges = [];
    if (p.owners.some(signed)) badges.push('owner');
    if (records.length) badges.push('proposer');
    if (p.repos.some(r => repos.includes(r.full_name))) badges.push('github');
    for (const role of badges) count(roles,role);
    for (const t of new Set(p.topics)) count(topics,t);
    return `<li><div>${related(projectPath(title),title + ' ↗')}<small>${p.topics.map(t=>related(categoryPath('topic',t),t,'topic')).join(' · ')}</small></div>
      <div class="badges">${badges.map(r => '<span data-kind="'+r+'">'+labels[r]+'</span>').join('')}</div></li>`;
  });
  const ranked = [...topics].sort(descending);
  const contributions = repos.map(repo => [repo,byRepo.get(repo).contributors.find(u =>
    u.login?.toLowerCase() === github.toLowerCase())?.contributions || 0]).sort(descending);
  const focus = ranked.slice(0,3).map(([t]) => t).join('、');
  const description = projects.length ? `${name} 參與了 ${projects.length} 個 g0v 專案${focus ? '，涵蓋'+focus+'等主題' : ''}。` :
    `${name} 在 ${repos.length} 個程式庫留下貢獻紀錄，目前尚未連結至專案。`;
  const focusFor = lang=>ranked.slice(0,3).map(([topic])=>tagLabel(topic,lang)).join(lang==='ja-JP'?'、':', ');
  const ja = projects.length
    ? name+' は g0v の '+projects.length+' 件のプロジェクトに参加しました。'+(ranked.length?'主な分野：'+focusFor('ja-JP'):'')
    : name+' は GitHub の '+repos.length+' 件のリポジトリに貢献しました。関連プロジェクトはまだありません。';
  const ko = projects.length
    ? name+' 님은 g0v 프로젝트 '+projects.length+'개에 참여했습니다.'+(ranked.length?' 주요 분야 · '+focusFor('ko-KR'):'')
    : name+' 님은 GitHub 저장소 '+repos.length+'개에 기여했습니다. 아직 연결된 프로젝트가 없습니다.';
  const englishFocus = ranked.slice(0,3).map(([topic])=>tagLabel(topic,true)).join(', ');
  const englishDescription = projects.length
    ? name+' contributed to '+projects.length+' g0v project'+(projects.length===1?'':'s')+(englishFocus?' covering '+englishFocus:'')+'.'
    : name+' contributed to '+repos.length+' GitHub repositor'+(repos.length===1?'y':'ies')+'. No projects have been linked yet.';
  const stats = [[projects.length,'參與專案'],[proposals,'署名提案'],[repos.length,'貢獻程式庫'],[topics.size,'專案主題']]
    .filter(([n]) => n).map(([n,label]) => `<div><b>${n}</b>${label}</div>`).join('');
  function chart(title,data,caption,render,limit=6) {
    if (!data.length) return '';
    const max = Math.max(1,...data.map(([,n]) => n));
    const bars = data.map(([key,n]) => `<div class="bar"><div>${render(key)}<b>${n.toLocaleString('en-US')}</b></div>
      <div aria-hidden="true"><i style="width:${100*n/max}%"></i></div></div>`);
    return `<section><h2>${title}</h2><small>${caption}</small>${bars.slice(0,limit).join('')}
      ${bars.length>limit ? '<details><summary>其他 '+(bars.length-limit)+' 筆</summary>'+bars.slice(limit).join('')+'</details>' : ''}</section>`;
  }
  const body = `<article class="identity">
    <div class="bio"><div class="portrait"><img src="${esc(person.avatar.src)}" alt="" width="90" height="90" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${esc(person.avatar.fallback)}'"></div><div><h1>${esc(name)}</h1>
    <div class="badges">${person.roles.map(r => '<span data-kind="'+r+'">'+labels[r]+'</span>').join('')}
    ${github ? related('https://github.com/'+github,'@'+github+' ↗') : ''}</div>
    ${inferred ? '<small>依同名署名與 '+related('https://github.com/'+identity.evidence,identity.evidence)+' 貢獻紀錄推定帳號</small>' : ''}
    ${aliases.length ? '<small>其他署名　'+esc(aliases.join('、'))+'</small>' : ''}</div></div>
    ${bio}<p data-ja="${esc(ja)}" data-ko="${esc(ko)}" data-english="${esc(englishDescription)}">${esc(description)}</p><div class="numbers">${stats}</div></article>
    ${network}
    <div class="panels"><div>
    ${chart('參與角色',[...roles].sort(descending),'依專案數統計，同一專案可有多種角色。',r=>labels[r])}
    ${chart('專案主題',ranked,'依專案數統計，一個專案可涵蓋多個主題。',t=>related(categoryPath('topic',t),t,'topic'))}
    ${chart('歷年提案',[...years].sort((a,b)=>b[0]-a[0]),'只計入有日期且具名的提案。',esc)}
    ${timeline.size ? '<section><h2>參與時間軸</h2><small>依具名提案年份整理，不推測其他參與日期。</small>'+
      [...timeline].sort(([a],[b])=>b-a).map(([year,names])=>'<details><summary>'+year+' 年 · '+names.size+' 個專案</summary><ul>'+
        [...names].map(title=>'<li>'+related(projectPath(title),title)+'</li>').join('')+'</ul></details>').join('')+'</section>' : ''}
    </div><div>
    ${rows.length ? '<section><h2>參與專案 <em>'+rows.length+'</em></h2><ul>'+rows.join('')+'</ul></section>' : ''}
    ${chart('程式庫貢獻',contributions,'GitHub 記錄的提交次數，未涵蓋設計、翻譯等其他參與方式。',r=>related('https://github.com/'+r,r+' ↗'))}
    </div></div><p class="source">依專案名單、提案署名及 GitHub 公開紀錄整理。署名可能代表個人或團隊，同名紀錄可能重疊。</p>`;
  return {body,description};
}
module.exports = {profileBody,pixelAvatar,portrait};
