import {localLink} from '../localeRoutes.mjs';
import {tr} from '../i18n';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { projectUrl } from '../projectUrl';
import Table from './Table';

export default function DeveloperTable() {
  useTranslation();
  const [people,setPeople] = useState();
  useEffect(() => {
    fetch('/data/participants.json').then(r => {
      if (!r.ok) throw new Error('participants');
      return r.json();
    }).then(setPeople).catch(() => setPeople(null));
  },[]);
  const data = people;
  const labels = {owner:tr('坑主','Lead'),proposer:tr('提案人','Proposer'),github:tr('GitHub 貢獻者','GitHub contributor')};
  if (people === null) return <p role="alert">{tr('參與者資料載入失敗','Unable to load participants')}</p>;
  if (!data) return <p role="status">{tr('載入中…','Loading…')}</p>;

  const columns = [
    {name:'url',label:'',options:{customBodyRender:(url,{dataIndex}) =>
      <a className="visit primary" href={localLink(url)} target="_blank" rel="noopener noreferrer"
        aria-label={tr('查看介紹','View profile') + ' · ' + data[dataIndex].name}>
        {tr('查看介紹','View profile')} ↗
      </a>}},
    {name:'name',label:tr('參與者','Participant'),options:{customBodyRender:(name,{dataIndex}) => {
      const person = data[dataIndex];
      const avatar = person.avatar;
      return <a className="related-link participant-link" target="_blank" rel="noreferrer" href={localLink(person.url)}>
        {avatar && <img key={person.url} src={avatar.src} alt="" width="40" height="40"
          loading="lazy" referrerPolicy="no-referrer" onError={({currentTarget}) => {
            if (currentTarget.getAttribute('src') !== avatar.fallback) currentTarget.src = avatar.fallback;
          }}/>}
        <span>{name}</span>
      </a>;
    }}},
    {name:'roles',label:tr('參與角色','Roles'),options:{filter:true,filterLabel:role=>labels[role],sort:false,customBodyRender:roles =>
      <div className="tokens">{roles.map(role => <span key={role} className="role-chip" data-kind={role}>{labels[role]}</span>)}</div>}},
    {name:'projects.length',label:tr('專案數','Projects')},
    {name:'projects',label:tr('參與專案','Related projects'),options:{sort:false,customBodyRender:projects =>
      <div className="tokens">{projects.slice(0,2).map(name =>
        <a key={name} className="related-link" href={localLink(projectUrl(name))} target="_blank" rel="noreferrer">{name}</a>)}
        {projects.length > 2 && <small>+{projects.length-2}</small>}</div>}},
    {name:'github',label:'GitHub',options:{customBodyRender:login => login &&
      <a className="related-link" href={'https://github.com/' + login} target="_blank" rel="noreferrer">@{login} ↗</a>}},
    {name:'aliases',label:tr('其他署名','Aliases'),options:{display:false}},
    {name:'contributions',label:tr('GitHub 貢獻次數','GitHub contributions'),options:{display:false}},
    {name:'repos',label:tr('程式庫','Repositories'),options:{display:false,sort:false}},
  ];
  return <>
    <p className="participant-note">{tr('收錄坑主、提案人與 GitHub 貢獻者，包含團隊署名。點選名稱查看參與者介紹與相關專案。','Includes project leads, proposers, GitHub contributors and teams. Select a name to view their profile and projects.')}</p>
    <Table title={tr('參與者名錄','Participants')} primary="name" data={data} columns={columns}/>
  </>;
}
