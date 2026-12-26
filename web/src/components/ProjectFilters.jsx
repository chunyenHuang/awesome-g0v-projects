import React from 'react';
import {categoryPath,groups} from '../cleanRoutes.mjs';

export function projectParams() {
  const params = new URLSearchParams(location.search);
  const [, ,group,value] = location.pathname.split('/');
  const key = Object.keys(groups).find(k=>groups[k]===group);
  if (key && value) params.set(key,decodeURIComponent(value));
  return params;
}
export default function ProjectFilters({stats,en}) {
  const params = projectParams();
  params.delete('browse');
  const sdg = params.get('sdg') || '';
  const goal = stats.goals.find(g=>g.id===sdg.split('.')[0]);
  function href(key,value) {
    const next = new URLSearchParams(params);
    value ? next.set(key,value) : next.delete(key);
    const primary = Object.keys(groups).find(k=>next.get(k));
    const path = primary ? categoryPath(primary,next.get(primary)) : '/projects/';
    if (primary) next.delete(primary);
    return path+(next.size?'?'+next:'');
  }
  const labels = en?['Topics','Formats','UN SDGs']:['議題領域','專案形式','聯合國 SDGs'];
  return <section className="project-filters">
    <div className="archive-tools">
      {Object.keys(groups).map((key,i)=>
        <label key={key}>{labels[i]}
          <select value={key==='sdg'?sdg.split('.')[0]:params.get(key)||''}
            onChange={e=>location.assign(href(key,e.target.value))}>
            <option value="">{en?'All':'全部'}</option>
            {(key==='sdg'?stats.goals:stats[key]).filter(g=>g.count).map(g=>
              <option key={g.id} value={g.id}>{g.id} {g.name && (en?g.en:g.name)} · {g.count}</option>)}
          </select>
        </label>)}
      {params.get('tag') && <a href={href('tag','')}>#{params.get('tag')} ×</a>}
      {params.size>0 && <a href="/projects/">{en?'Clear all':'清除全部'}</a>}
    </div>
    {goal && <div className="subnav">
      {[goal,...goal.targets].map(g=><a key={g.id} href={href('sdg',g.id)} aria-current={sdg===g.id?'page':undefined}>
        {g.id} {g===goal?(en?'All targets':'全部細項'):g.name} · {g.count}</a>)}
      <a href={'https://sdgs.un.org/goals/goal'+goal.id}>{en?'UN goal':'聯合國目標原文'} ↗</a>
    </div>}
  </section>;
}
