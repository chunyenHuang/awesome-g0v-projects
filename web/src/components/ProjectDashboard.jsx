import {tagKind} from '../chipKind.mjs';
import {projectSummary} from '../projectSummary.mjs';
import {localLink} from '../localeRoutes.mjs';
import {tr} from '../i18n';
import englishReasons from '../sdgReasons.en.json';
import {tagLabel} from '../tagLabels.mjs';
import { proposalPath, editionLabel } from '../proposals.mjs';
import { activityText } from '../activity.mjs';
import { personFor } from '../identities.mjs';
import React, { useEffect, useState } from 'react';
import { participantDirectory, bylineNames } from '../participants.mjs';
import SimilarProjectList from './SimilarProjectList';
import Pixel from './Pixel';
import RelatedLink from './RelatedLink';

function relatedLinks(items,type = 'q',{showGithub = false} = {}) {
  return items.map((value,i) => {
    const github = showGithub && personFor(value)?.github;
    return <React.Fragment key={i}>{i > 0 && '、'}<RelatedLink type={type} value={value}/>
      {github && <> · <a target="_blank" rel="noreferrer" href={'https://github.com/' + github}>@{github} ↗</a></>}
    </React.Fragment>;
  });
}

function web(url) {
  try { return ['http:', 'https:'].includes(new URL(url).protocol); } catch { return false; }
}
const date = x => x?.slice(0,10);
function resource(url) {
  const { hostname, pathname } = new URL(url);
  if (hostname.endsWith('hackmd.io')) return tr('專案共筆','HackMD notes');
  if (hostname === 'docs.google.com' && pathname.startsWith('/presentation/')) return tr('提案簡報','Slides');
  if (hostname === 'docs.google.com' && pathname.startsWith('/document/')) return tr('專案文件','Google Docs');
  if (hostname === 'docs.google.com' && pathname.startsWith('/spreadsheets/')) return tr('試算表','Google Sheets');
  if (hostname === 'github.com') return 'GitHub';
  if (/youtube|youtu\.be/.test(hostname)) return tr('提案影片','Video');
  if (hostname.endsWith('.google.com')) return tr('雲端文件','Google Drive');
  return hostname;
}

function Rows({id, title, rows, render, size = 5}) {
  const [limit, setLimit] = useState(size);
  if (!rows.length) return null;
  return <section id={id}>
    <h2>{title}<small>{rows.length}</small></h2>
    {rows.slice(0,limit).map((item,i) => <div className="entry" key={i}>{render(item)}</div>)}
    {limit < rows.length && <button onClick={() => setLimit(limit+20)}>
      {tr('顯示更多','Show more')} ＋</button>}
  </section>;
}

export default function ProjectDashboard({project:p, section, lang}) {
  const proposals = [...p.proposals].sort((a,b) => b.row - a.row);
  const latest = proposals[0];
  const people = participantDirectory([p],p.repos);
  const leads = [...new Set(p.owners.flatMap(bylineNames))];
  const links = [...new Set(p.urls.map(item => item.url).filter(web))];
  const actions = links.slice(0,3);
  const overview = projectSummary(p.name,p.topics,p.proposals.length,lang);
  const summary = p.description || p.repos.find(r => r.description)?.description ||
    (latest?.three_brief.length ? tr('提案重點','Proposal highlights') + ' · ' + latest.three_brief.join('、') : latest?.project);
  useEffect(() => {
    if (!section || section === 'dashboard') return;
    const frame = requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  },[section]);
  return <>
    <div className="intro">
      <div className="byline"><Pixel id={0}/>{tr('專案介紹','Project overview')}</div>
      <h1>{p.name}</h1>
      {overview && <p>{overview}</p>}
      {summary && summary !== p.name && <p>{summary}</p>}
      <div className="byline">
        {leads.length > 0 && <span>{tr('坑主','Project leads')}　<strong>{relatedLinks(leads,'owner')}</strong></span>}
        {latest && <span>{tr('最近提案','Latest proposal')}　<strong>{latest.date}</strong></span>}
      </div>
      {p.activity && <div className="activity-line">
        <span className={'activity '+p.activity.status}>{activityText(p.activity,lang)}</span>
        <small>{tr('依最近提案、程式碼推送或共筆編輯判斷。','Based on proposals, code pushes and note edits.')}</small>
      </div>}
      {actions.length > 0 && <div className="actions">{actions.map(url =>
        <a href={localLink(url)} key={url} target="_blank" rel="noreferrer">{resource(url)} ↗</a>)}</div>}
    </div>
    <div data-project-network=""/>
    <div className="story">
      <div>
        {p.needs.length > 0 && <section className="join">
          <h2>{tr('如何參與','Get involved')}</h2>
          <small>{tr('歷次記錄的協作需求，參與前請先向團隊確認。','Past requests. Check with the team before joining.')}</small>
          <p>{relatedLinks([...new Set([...(latest?.manpower || []),...p.needs])].slice(0,8))}</p>
          {p.needs.length > 8 && <details><summary>{tr('所有協作需求','All requests')}</summary>{relatedLinks(p.needs)}</details>}
        </section>}
        <Rows id="proposals" title={tr('歷次提案','Proposal history')} rows={proposals} render={x => <>
          <small>{x.date}　{editionLabel(x.term,x.event_name)}</small>
          <h3><a href={localLink(proposalPath(x.row))} aria-label={[x.project,x.date,x.topic].filter(Boolean).join(' · ')}>{x.project} →</a></h3>
          {x.topic && <p>{tr('主題','Topic')}　{x.topic}</p>}
          {bylineNames(x.owner_name).length > 0 && <p>{tr('提案人','Proposed by')}　{relatedLinks(bylineNames(x.owner_name),'proposer',{showGithub:true})}</p>}
        </>}/>
        <Rows id="cowritings" title={tr('相關共筆','Notes')} rows={p.hackmds} render={x =>
          <a href={'https://g0v.hackmd.io/' + encodeURIComponent(x.id)}><small>{date(x.lastchangeAt)}</small>{x.title || x.id} ↗</a>}/>
        <Rows id="repos" title={tr('程式庫','Repositories')} rows={p.repos} render={x => <>
          <a href={localLink(x.html_url)}>{x.full_name} ↗</a><p>{x.description}</p>
          <small>{[x.languagePrimary,date(x.pushed_at)].filter(Boolean).join(' · ')}</small>
        </>}/>
        <Rows id="links" title={tr('其他資源','More resources')} rows={links.slice(actions.length)} render={url =>
          <a href={localLink(url)}>{resource(url)} ↗<small>{url}</small></a>}/>
        <Rows id="developers" title={tr('專案參與者','Participants')} rows={people} render={u =>
          <><a href={localLink(u.url)} target="_blank" rel="noreferrer">{u.name}</a>
            {u.github && <> · <a href={'https://github.com/' + u.github} target="_blank" rel="noreferrer">@{u.github} ↗</a></>}
            <small className="participant-roles">{u.roles.map(r =>
              <span key={r} data-kind={r}>{({owner:tr('坑主','Lead'),proposer:tr('提案人','Proposer'),github:tr('GitHub 貢獻者','GitHub contributor')})[r]}</span>)}</small></>}/>
      </div>
      <aside>
        <section><h2>{tr('專案標籤','Project tags')}</h2>
          {[[tr('議題領域','Topics'),'topic',p.topics],[tr('專案形式','Formats'),'format',p.formats],
            [tr('原始標籤','Original tags'),'tag',p.sourceTags.filter(t => !p.topics.includes(t) && !p.formats.includes(t))],
            [tr('關鍵字','Keywords'),'q',p.keywords]].map(([label,key,tags]) => tags.length > 0 && <div key={label}>
              <small>{label}</small><div className="tags">{tags.slice(0,10).map(tag =>
                <RelatedLink key={tag} value={tag} type={key} kind={key==='q'?tagKind(tag):undefined}/>)}</div>
            </div>)}
          {p.tags[0] === '待確認' && !p.keywords.length && <small>{tr('待分類','Unclassified')}</small>}
        </section>
        {p.sdgs.length > 0 && <section><h2>{tr('聯合國 SDGs','UN SDGs')}</h2>
          {p.sdgs.map((id,i) => <div className="entry" key={id}>
            <RelatedLink type="sdg" value={id}>SDG {id}　{tagLabel(p.sdgLabels[i],lang)}</RelatedLink><small>{tr(p.sdgReasons[id],englishReasons[p.sdgReasons[id]])}</small>
          </div>)}</section>}
        <SimilarProjectList project={p}/>
      </aside>
    </div>
  </>;
}
