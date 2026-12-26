import React, {useState,useEffect,useMemo} from 'react';
import {useTranslation} from 'react-i18next';
import {Redirect} from 'react-router-dom';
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
  const {i18n} = useTranslation();
  const en = i18n.language==='en-US';
  const [rows,setRows] = useState();
  const notes = kind==='notes';
  const states = {all:['全部','All'],linked:['已歸檔','Linked'],unassigned:['尚未歸檔','Unassigned']};
  if (notes) Object.assign(states,{titled:['未歸檔 · 具名','Titled'],untitled:['未歸檔 · 無標題','Untitled'],template:['未歸檔 · 範本','Templates']});
  const param = new URLSearchParams(location.search).get('archive');
  const selected = Object.hasOwn(states,param)?param:'all';
  const editing = !['all','linked'].includes(selected);
  const [load,Table] = Object.hasOwn(tabs,kind)?tabs[kind]:[];
  useEffect(()=>{
    if (load) load().then(({data})=>setRows(data)).catch(()=>setRows(null));
  },[load]);
  const groups = useMemo(()=>{
    if (!rows) return {};
    const result = {all:rows,linked:[],unassigned:[],titled:[],untitled:[],template:[]};
    for (const row of rows) {
      const key = archiveState(row,notes);
      result[key].push(row);
      if (notes && key!=='linked') result.unassigned.push(row);
    }
    return result;
  },[rows,notes]);
  if (!load) return <Redirect to="/resources/proposals/"/>;
  return <>
    <div className="subnav">{Object.entries(tabs).map(([key,tab])=>
      <a key={key} aria-current={key===kind?'page':undefined}
        href={'/resources/'+key+'/'+(editing?'?archive=unassigned':selected==='linked'?'?archive=linked':'')}>{tab[en?3:2]}</a>)}</div>
    <div className="archive-tools">
      <label>{en?'Archive status':'歸檔狀態'} <select value={selected} onChange={e=>{
        const url = new URL(location.href);
        if (e.target.value==='all') url.searchParams.delete('archive');
        else url.searchParams.set('archive',e.target.value);
        location.assign(url.href);
      }}>{Object.entries(states).map(([key,label])=>
        <option key={key} value={key}>{label[Number(en)]}{rows?' · '+groups[key].length.toLocaleString():''}</option>)}</select></label>
      {editing && <span>{en?'Verify the source before linking. ':'請先核對提案人、文件或程式庫。'}
        <a href="https://github.com/chunyenHuang/awesome-g0v-projects/tree/master/data">{en?'Edit data':'協助整理'} ↗</a></span>}
    </div>
    {rows===null?<p role="alert">{en?'Unable to load data':'資料載入失敗，請重新整理'}</p>:
      rows?<Table data={groups[selected]}/>:<p role="status">{en?'Loading…':'載入中…'}</p>}
  </>;
}
