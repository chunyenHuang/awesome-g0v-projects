import {directoryQuery} from '../cleanRoutes.mjs';
import { personFor } from '../identities.mjs';
import RelatedLink from './RelatedLink';
import { projectUrl } from '../projectUrl';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Search from '@material-ui/icons/Search';
import Header, { Footer, paths, categories } from './Header';
import ArrowForward from '@material-ui/icons/ArrowForward';
import Shuffle from '@material-ui/icons/Shuffle';
import Pixel from './Pixel';
import { activityLabels,activityText } from '../activity.mjs';
import { interpret } from '../intent.mjs';
import { makeIndex, search, rolesFor } from '../search.mjs';

const types = ['project','proposal','note','repository','participant'];
const picks = [
  ['Cofacts 真的假的', '一起查證通訊軟體上流傳的訊息，讓查核結果人人可用。', 'Collaboratively verify messages shared on chat apps.', '事實查核', 'Fact checking'],
  ['萌典', '查詢國語、臺語和客語辭典，探索詞義與讀音。', 'Explore Mandarin, Taiwanese and Hakka dictionaries.', '語言教育', 'Language'],
  ['違章工廠舉報系統 Disfactory', '透過地圖回報農地上的違章工廠，追蹤處理進度。', 'Map and track reports of illegal factories on farmland.', '環境保護', 'Environment'],
  ['vTaiwan', '讓公民參與公共政策討論，線上線下共同尋找共識。', 'Join public policy discussions online and offline.', '民主參與', 'Democracy'],
  ['中央政府總預算', '透過視覺化，了解中央政府各項預算如何分配。', 'Visualize the distribution of the national budget.', '開放資料', 'Open data'],
  ['阿美語萌典', '用線上辭典查詢阿美語詞彙，參與族語數位保存。', 'Look up Amis words in an open dictionary.', '語言教育', 'Language'],
];
const pending = {};
async function json(name) {
  const response = await fetch('/data/' + name + '.json');
  if (!response.ok) throw new Error(name);
  return response.json();
}

export default function Landing() {
  const { i18n } = useTranslation();
  const en = i18n.language === 'en-US';
  const tr = (zh, english) => en ? english : zh;
  const labels = categories(en);
  const history = useHistory();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const [query,topic,format,sdg,owner,tag,github] = ['q','topic','format','sdg','owner','tag','github'].map(key => params.get(key) || '');
  const person = personFor(owner,github);
  const browse = ['projects','all'].includes(params.get('browse')) ? params.get('browse') : '';
  const status = Object.hasOwn(activityLabels,params.get('status')) ? params.get('status') : '';
  const literal = params.get('mode') === 'literal';
  const intent = !literal && interpret(query);
  const filtered = Boolean(status || topic || format || sdg || owner || tag || github || browse === 'projects');
  const active = query || filtered || browse;
  const [input, setInput] = useState(query);
  const [stats, setStats] = useState({});
  const goal = stats.goals?.find(g => g.id === sdg.split('.')[0]);
  const [index, setIndex] = useState(null);
  const [error, setError] = useState(false);
  const [kind, setKind] = useState(-1);
  const [limit, setLimit] = useState(20);
  const [offset, setOffset] = useState(0);
  const field = useRef();
  const request = useRef(0);
  useEffect(()=>{if (location.hash==='#search') field.current?.focus();},[location.hash]);
  const projectsOnly = !intent?.people && (filtered || intent?.recent || intent?.requested.length || intent?.nonCode);
  const dataset = projectsOnly ? 'project-search' : 'search';
  const load = () => {
    const id = ++request.current;
    setError(false);
    pending[dataset] ||= json(dataset).then(makeIndex);
    pending[dataset].then(rows => {
      if (request.current === id) setIndex(rows);
    }).catch(() => { delete pending[dataset]; if (request.current === id) setError(true); });
  };
  useEffect(() => { json('stats').then(setStats).catch(() => setError(true)); }, []);
  useEffect(() => {
    window.trackDirectoryPage?.();
    setInput(query);
    setKind(-1);
    setLimit(20);
    setIndex(null);
    if (active) load();
    window.scrollTo(0,0);
    return () => {request.current++;};
  }, [location.search]);
  function change(key, value) {
    value ? params.set(key,value) : params.delete(key);
    if (key === 'status' && intent?.recent) {
      const remaining = input.replace(/最近|近期|活躍|還在運作|近30天/g,'').trim();
      const q = /^(的?專案)?$/.test(remaining) ? '' : remaining;
      if (q) params.set('q',q);
      else {
        params.delete('q');
        params.set('browse','projects');
      }
    }
    if (key === 'q' || !input.trim()) params.delete('mode');
    if (key !== 'q' && !(key === 'status' && intent?.recent)) input.trim() ? params.set('q',input.trim()) : params.delete('q');
    if (!params.size) params.set('browse',filtered ? 'projects' : 'all');
    const directory = directoryQuery(params);
    if (directory) return window.location.assign(directory);
    history.push('/?' + params);
    if (key !== 'q') window.trackDirectory?.('filter_results', { content_type: key, item_id: value });
  }
  function submit(value) {
    const q = value.trim();
    if (q !== query) change('q',q);
    else field.current.focus();
  }
  const hits = useMemo(() => search(index || [], query, {topic, format, sdg, owner, tag, github, browse, status, literal}), [index, query, topic, format, sdg, owner, tag, github, browse, status, literal]);
  useEffect(() => {
    if (query && index) window.trackDirectory?.('directory_search', {
      result_count: hits.length, has_results: hits.length ? 'yes' : 'no',
    });
  }, [index, query, hits]);
  const visible = kind < 0 ? hits : hits.filter(hit => hit.kind === kind);
  const number = value => value?.toLocaleString('en-US') ?? '–';
  return <div className="home">
    <Header/>
    <main>
      <section className={'sky' + (active ? ' compact' : '')}>
        <h1>{tr('令人驚奇的g0v零時政府','Awesome g0v Projects')}</h1>
        <p>{tr('從查證謠言到追蹤政府預算，你關心的事，誰正在做？','From checking rumors to tracking budgets, find people working on what matters to you.')}</p>
        <form role="search" onSubmit={e => { e.preventDefault(); submit(input); }}>
          <Search/><input id="search" type="search" ref={field} aria-label={tr('全站搜尋','Search all')} value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={tr('搜尋專案、提案、共筆、GitHub 或參與者…','Search projects, proposals, notes, repositories or people…')}/>
          <button>{tr('搜尋','Search')}</button>
        </form>
        <div className="examples">{tr('試試看','Try')}
          {['我會設計','查證謠言','最近活躍的專案','Cofacts','AI'].map(x => <button key={x} onClick={() => history.push('/?q='+encodeURIComponent(x))}>{x}</button>)}
        </div>
      </section>
      <div className="wrap">
        {!active && <section><div className="line"><h2>{tr('分類探索','Browse by category')}</h2></div>
          <div className="categories">{[0,4,1,2,3].map(i =>
            <a key={paths[i]} href={'/' + paths[i] + '/'} onClick={() =>
              window.trackDirectory?.('browse_category', { content_type: types[i] })}><Pixel id={i}/><div><b>{labels[i]}</b><small>{number(stats.counts?.[i])}</small></div></a>)}</div>
        </section>}
        {!active && stats.goals && <div className="explore">
          <section><div className="line"><h2>{tr('專案標籤','Project tags')}</h2></div>
            {['topic','format'].map(key => <div key={key}>
              <h3>{key === 'topic' ? tr('議題領域','Topics') : tr('專案形式','Formats')}</h3>
              <div className="filters">{stats[key].map(({id,count}) =>
                <RelatedLink key={id} type={key} value={id}>{id} <span>{count}</span></RelatedLink>)}</div>
            </div>)}
          </section>
          <section><div className="line"><h2>{tr('聯合國 SDGs','UN SDGs')}</h2>
            <a href="https://sdgs.un.org/goals">{tr('永續發展目標','About the goals')} ↗</a></div>
            <div className="goals">{stats.goals.map(g =>
              <RelatedLink key={g.id} type="sdg" value={g.id}>
                <b style={{borderColor:g.color}}>{g.id}</b>{tr(g.name,g.en)}<span>{g.count}</span>
              </RelatedLink>)}</div>
            <small>{tr('依專案資料整理，點選目標可查看細項。','Editorial mapping. Select a goal to see targets.')}</small>
          </section>
        </div>}
        {active ? <section className="results">
          <div className="line"><h2>{owner || github ? (person?.owners[0] || owner || '@'+github) + tr(' 參與的專案',' · Projects') : tag ? '#' + tag : browse === 'projects' ? tr('所有專案','All projects') : tr('搜尋結果','Results')}{query && '「' + query + '」'} · {index ? number(hits.length) : '…'}</h2>
            <button onClick={() => {
              setInput(''); setKind(-1); setLimit(20);
              if (filtered) return window.location.assign('/projects/');
              const next = '/?browse=all';
              if (location.pathname + location.search !== next) history.push(next);
            }}>{tr('清除全部','Clear all')}</button></div>
          {person && <section className="person-summary">
            <div><strong>{tr('坑主名稱','Project lead names')}</strong> {person.owners.join('、')}</div>
            <a href={'https://github.com/' + person.github} target="_blank" rel="noreferrer">GitHub @{person.github} ↗</a>
            <small>{person.evidence === 'owners.csv' ? tr('依原始坑主名單對照','From the original directory') :
              tr('依同名帳號與共同專案推定','Inferred from the same handle and project')}
              {person.evidence !== 'owners.csv' && <> · <a href={'https://github.com/' + person.evidence} target="_blank" rel="noreferrer">{person.evidence} ↗</a></>}
              {person.aliasEvidence && <span> · {person.aliasEvidence}</span>}
            </small>
          </section>}
          {(intent || literal) && <div className="intent">
            <span>{literal ? tr('原文搜尋','Literal search') : tr('搜尋條件','Interpreted as')+' · '+intent.reasons.join(' ＋ ')}</span>
            <button onClick={()=>change('mode',literal ? '' : 'literal')}>{literal ? tr('智慧搜尋','Smart search') : tr('改用原文搜尋','Search literally')}</button>
          </div>}
          {stats.goals && <div className="refine">
            {['topic','format','sdg'].map((key,i) => {
              const title = [tr('議題領域','Topics'),tr('專案形式','Formats'),tr('聯合國 SDGs','UN SDGs')][i];
              return <select key={key} aria-label={title} value={key === 'sdg' ? sdg.split('.')[0] : params.get(key) || ''}
                onChange={e => change(key,e.target.value)}>
                <option value="">{title}</option>
                {(key === 'sdg' ? stats.goals : stats[key]).map(g =>
                  <option key={g.id} value={g.id}>{key === 'sdg' ? g.id + ' ' + tr(g.name,g.en) : g.id}</option>)}
              </select>;
            })}
            <select aria-label={tr('專案活躍度','Project activity')} value={status || (intent?.recent ? 'hot' : '')} onChange={e=>change('status',e.target.value)}>
              <option value="">{tr('專案活躍度','Project activity')}</option>
              {Object.entries(activityLabels).map(([id,text])=><option key={id} value={id}>{text[Number(en)]}</option>)}
            </select>
          </div>}
          {goal?.targets.length > 0 && <div className="filters">
            {[{id:goal.id,name:tr('全目標','All targets')},...goal.targets].map(t =>
              <button key={t.id} aria-pressed={sdg === t.id} onClick={() => change('sdg',t.id)}>{t.id} {t.name}</button>)}
          </div>}
          {error ? <button onClick={load}>{tr('索引載入失敗，按此重試','Retry loading search')}</button> :
            !index ? <p role="status">{tr('正在載入搜尋索引…','Loading search…')}</p> : <>
              {!projectsOnly && !intent?.people && <div className="filters">{[tr('全部','All'),...labels].map((label,i) =>
                <button key={label} aria-pressed={kind === i-1} onClick={() => { setKind(i-1); setLimit(20);
                  window.trackDirectory?.('filter_results', { content_type: types[i-1] || 'all' }); }}>
                  {label} {number(i ? hits.filter(x => x.kind === i-1).length : hits.length)}
                </button>)}</div>}
              {!visible.length && <p role="status">{tr('沒有符合的資料，請試試其他關鍵字或類別。','No matches. Try another keyword or category.')}</p>}
              {visible.slice(0,limit).map(({kind,title,url,detail,facets,reason,matchedProjects},i) =>
                <div key={url + i}>
                <a className="hit" href={url} onClick={() =>
                  window.trackDirectory?.('select_content', { content_type: types[kind], position: i+1 })}><Pixel id={kind}/><div><small>{owner || github ? rolesFor({facets},owner,github).map(role =>
                    ({owner:tr('坑主','Lead'),proposer:tr('提案人','Proposer'),github:tr('GitHub 貢獻者','GitHub contributor')})[role]).join(' · ') : labels[kind]}</small><h3>{title}</h3>
                    {facets?.activity && <span className={'activity '+facets.activity.status}>{activityText(facets.activity,en)}</span>}
                    {reason && <p className="evidence">{tr('歷次協作需求','Past requests')} · {reason.slice(0,140)}</p>}
                    <p>{matchedProjects ? tr('相關專案','Matching projects')+' · '+matchedProjects.slice(0,3).join('、') : detail.slice(0,260)}</p></div><ArrowForward/></a>
                {facets && <div className="result-links">
                  {facets.owners.map(v => <RelatedLink key={'owner'+v} type="owner" value={v}>@{v}</RelatedLink>)}
                  {facets.tags.map(v => <RelatedLink key={'tag'+v} type={facets.topics.includes(v)?'topic':facets.formats.includes(v)?'format':'tag'} value={v}>#{v}</RelatedLink>)}
                </div>}</div>)}
              {visible.length > limit && <button className="more" onClick={() => setLimit(limit+20)}>{tr('顯示更多','Show more')}</button>}
            </>}
        </section> : <>
          <section><div className="line"><h2>{tr('精選專案','Featured projects')}</h2>
            <button onClick={() => setOffset(offset ? 0 : 3)}><Shuffle fontSize="small"/>{tr('換一批','Show others')}</button></div>
            <div className="picks">{picks.slice(offset,offset+3).map(([name,zh,english,tag,tagEn],i) =>
              <article key={name}>
                <div><Pixel id={offset ? [4,3,6][i] : i+5}/><RelatedLink type={['q','topic','topic','topic','format','topic'][i+offset]} value={['事實查核','語言文字','環境生態','公民參與','開放資料','語言文字'][i+offset]}>{tr(tag,tagEn)}</RelatedLink><ArrowForward/></div>
                <h3><a href={projectUrl(name)}>{name}</a></h3><p>{tr(zh,english)}</p>
              </article>)}</div>
          </section>
        </>}
        <Footer/>
      </div>
    </main>
  </div>;
}
