import {tagKind} from '../chipKind.mjs';
import {tr} from '../i18n';
import {tagLabel} from '../tagLabels.mjs';
import './ProjectFilters.css';
import {activityLabels} from '../activity.mjs';
import React, {useState} from 'react';
import {useHistory, useLocation} from 'react-router-dom';
import useMediaQuery from '@material-ui/core/useMediaQuery';
import {projectFilterUrl, toggleSelection} from '../projectFilters.mjs';

export default function ProjectFilters({stats, selected, counts, lang, onChange}) {
  const history = useHistory();
  const {search} = useLocation();
  const mobile = useMediaQuery('(max-width: 800px)', {noSsr:true});
  const [expanded,setExpanded] = useState({});
  const [onlySelected,setOnlySelected] = useState(false);
  const hasFilters = Object.values(selected).some(values => values.length);
  const goals = new Set(selected.sdg.map(id => id.split('.')[0]));
  const update = next => onChange ? onChange(next) : history.push(projectFilterUrl(next,search));
  function toggle(key,id) {
    const next = {...selected,[key]:toggleSelection(selected,key,id)};
    if (!Object.values(next).some(values => values.length)) setOnlySelected(false);
    update(next);
  }

  function group(key,title,items,goal) {
    const groupId = goal ? 'sdg-' + goal.id : key;
    const active = id => key === 'sdg' && !goal ? goals.has(id) : selected[key].includes(id);
    const available = items.filter(({id}) => active(id) || (!onlySelected && counts[key].has(id)));
    if (!available.length) return null;
    const limit = mobile ? 2 : key === 'sdg' ? 4 : 6;
    const preview = available.filter(({id},i) => i < limit || active(id));
    const open = expanded[groupId];
    return <div key={groupId} role="group" aria-label={title} className="chip-group">
      <h3>{title}</h3>
      <div className="filters">
        {(open ? available : preview).map(({id,name,en:english,color,count,label}) =>
          <button key={id} data-kind={key} aria-pressed={active(id)} onClick={()=>toggle(key,id)}>
            {color && <b style={{borderColor:color}}>{id}</b>}
            {label || (color ? tr(name,english) : name ? id+' '+tagLabel(name,lang) : tagLabel(id,lang))}
            <small style={count ? {width:String(count).length+'ch'} : undefined}>{counts[key].get(id) || 0}</small>
          </button>)}
        {available.length > preview.length && <button className="chip-more" aria-expanded={!!open}
          onClick={()=>setExpanded({...expanded,[groupId]:!open})}>
          {open ? tr('收合','Show less') : tr('更多','More')+' ＋'+(available.length-preview.length)}
        </button>}
        {goal && !onlySelected && <a href={'https://sdgs.un.org/goals/goal'+goal.id}>{tr('聯合國目標原文','UN goal')} ↗</a>}
      </div>
    </div>;
  }

  return <section className="project-filters" aria-label={tr('專案分類篩選','Project categories')}>
    <div className="chip-tools">
      <small>{tr('同組符合任一項，跨組須同時符合。','Match any within a group, all across groups.')}</small>
      {hasFilters && <button onClick={()=>{setOnlySelected(false);update({});}}>{tr('清除分類','Clear categories')}</button>}
      <button aria-expanded={!onlySelected} onClick={()=>setOnlySelected(!onlySelected)}>
        {onlySelected ? tr('顯示篩選選項','Show options') : tr('隱藏未選項目','Hide unselected')}
      </button>
    </div>
    {selected.tag.length > 0 && <div className="filters">
      {selected.tag.map(tag=><button key={tag} data-kind={tagKind(tag)} aria-pressed="true" onClick={()=>toggle('tag',tag)}>#{tagLabel(tag,lang)} ×</button>)}
    </div>}
    {group('topic',tr('議題領域','Topics'),stats.topic)}
    {group('format',tr('專案形式','Formats'),stats.format)}
    {group('sdg',tr('聯合國 SDGs','UN SDGs'),stats.goals)}
    {stats.goals.filter(g=>goals.has(g.id)).map(g=>group('sdg','SDG '+g.id,g.targets,g))}
    {selected.status && group('status',tr('專案活躍度','Project activity'),
      Object.entries(activityLabels).map(([id,text])=>({id,label:tr(...text)})))}
  </section>;
}
