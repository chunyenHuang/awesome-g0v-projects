import {localLink} from '../localeRoutes.mjs';
import {tr} from '../i18n';
import React, {useState,useEffect,useMemo} from 'react';
import {useTranslation} from 'react-i18next';
import {Redirect} from 'react-router-dom';
import {editionLabel} from '../proposals.mjs';
import {archiveState} from '../archive.mjs';
import {getProposals,getRepos,getHackmdData} from '../data';
import ProposalTable from './ProposalTable';
import RepoTable from './RepoTable';
import HackmdTable from './HackmdTable';

const tabs = {
  proposals:[getProposals,ProposalTable,'歷屆提案','Proposals'],
  notes:[getHackmdData,HackmdTable,'共筆文件','Notes'],
  repositories:[getRepos,RepoTable,'程式庫','Repositories'],
};
export default function Resources({match}) {
  const {kind} = match.params;
  useTranslation();
  const [rows,setRows] = useState();
  const notes = kind==='notes';
  const states = {all:['全部','All'],linked:['已歸檔','Linked'],unassigned:['尚未歸檔','Unassigned']};
  if (notes) Object.assign(states,{titled:['未歸檔 · 具名','Titled'],untitled:['未歸檔 · 無標題','Untitled'],template:['未歸檔 · 範本','Templates']});
  const params = new URLSearchParams(location.search);
  const param = params.get('archive');
  function changeFilter(key,value) {
    const url = new URL(location.href);
    if (value) url.searchParams.set(key,value);
    else url.searchParams.delete(key);
    location.assign(url.href);
  }
  const editions = useMemo(()=>{
    if (kind!=='proposals' || !rows) return [];
    const names = new Map(rows.map(row=>[row.term,row.event_name]));
    return [...names].sort(([a],[b])=>b-a).map(([n,name])=>[n,editionLabel(n,name)]);
  },[rows,kind]);
  const term = editions.find(([n])=>n===params.get('term'))?.[0] ?? '';
  const selected = Object.hasOwn(states,param)?param:'all';
  const editing = !['all','linked'].includes(selected);
  const [load,Table] = Object.hasOwn(tabs,kind)?tabs[kind]:[];
  useEffect(()=>{
    if (load) load().then(({data})=>setRows(data)).catch(()=>setRows(null));
  },[load]);
  const groups = useMemo(()=>{
    if (!rows) return {};
    const all = term ? rows.filter(row=>row.term===term) : rows;
    const result = {all,linked:[],unassigned:[],titled:[],untitled:[],template:[]};
    for (const row of all) {
      const key = archiveState(row,notes);
      result[key].push(row);
      if (notes && key!=='linked') result.unassigned.push(row);
    }
    return result;
  },[rows,notes,term]);
  if (!load) return <Redirect to="/resources/proposals/"/>;
  return <>
    <div className="subnav">{Object.entries(tabs).map(([key,tab])=>
      <a key={key} aria-current={key===kind?'page':undefined}
        href={localLink('/resources/'+key+'/'+(editing?'?archive=unassigned':selected==='linked'?'?archive=linked':''))}>{tr(tab[2],tab[3])}</a>)}</div>
    <div className="archive-tools">
      <label>{tr('歸檔狀態','Archive status')} <select value={selected}
        onChange={e=>changeFilter('archive',e.target.value==='all'?'':e.target.value)}>{Object.entries(states).map(([key,label])=>
        <option key={key} value={key}>{tr(...label)}{rows?' · '+groups[key].length.toLocaleString():''}</option>)}</select></label>
      {kind==='proposals' && <label className="edition-filter">{tr('大松屆數','Hackathon edition')}
        <select value={term} onChange={e=>changeFilter('term',e.target.value)}>
          <option value="">{tr('全部屆數','All editions')}</option>
          {editions.map(([n,label])=><option key={n} value={n}>{label}</option>)}
        </select>
      </label>}
      <a href="https://jothon.g0v.tw/events/" target="_blank" rel="noopener noreferrer">
        {tr('揪松網歷屆黑客松共筆','Past hackathon notes on Jothon')} ↗
      </a>
      {editing && <span>{tr('請先核對提案人、文件或程式庫。','Verify the source before linking. ')}
        <a href="https://github.com/chunyenHuang/awesome-g0v-projects/tree/master/data">{tr('協助整理','Edit data')} ↗</a></span>}
    </div>
    {rows===null?<p role="alert">{tr('資料載入失敗，請重新整理','Unable to load data')}</p>:
      rows?<Table data={groups[selected]}/>:<p role="status">{tr('載入中…','Loading…')}</p>}
  </>;
}
