import {filterKind} from '../chipKind.mjs';
import {tr} from '../i18n';
import {tagLabel} from '../tagLabels.mjs';
import { bylineNames } from '../participants.mjs';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { readField, values, selectRows, csvCell } from '../list.mjs';
import RelatedLink from './RelatedLink';
import useListLayout from './useListLayout';
import ViewModule from '@material-ui/icons/ViewModule';
import ViewList from '@material-ui/icons/ViewList';
import './list.css';

function Filter({data, column, selected, change, tr}) {
  const [search,setSearch] = useState('');
  const [limit,setLimit] = useState(8);
  const choices = useMemo(() => {
    const counts = new Map();
    for (const row of data) for (const v of new Set(values(readField(row,column.name)))) {
      counts.set(v,(counts.get(v) || 0) + 1);
    }
    return [...counts].sort((a,b) => b[1]-a[1]);
  }, [data, column.name]);
  const format = column.options.filterLabel || (v => v);
  const matches = choices.filter(([v]) => (format(v)+' '+v).toLowerCase().includes(search.trim().toLowerCase()));
  if (!choices.length) return null;
  return <fieldset>
    <legend>{column.label}</legend>
    {choices.length > 8 && <input type="search" aria-label={tr('搜尋','Search ') + column.label}
      placeholder={tr('搜尋','Search ') + column.label + '…'} value={search}
      onChange={e => {setSearch(e.target.value);setLimit(8);}}/>}
    <div className="choices">
      {matches.slice(0,limit).map(([v,n]) => {
        const active = selected.includes(v);
        return <button key={v} data-kind={filterKind(column.name,v)} aria-pressed={active}
          onClick={() => change(active ? selected.filter(x => x !== v) : [...selected,v])}>
          {active && '✓ '}{format(v)} <span>{n.toLocaleString()}</span>
        </button>;
      })}
      {!matches.length && <small>{tr('沒有符合的選項','No matching options')}</small>}
      {matches.length > limit && <button className="more-options" onClick={() => setLimit(limit+20)}>
        {tr('更多選項','More options')} ＋</button>}
      {limit > 8 && <button onClick={() => setLimit(8)}>{tr('收合','Collapse')}</button>}
    </div>
  </fieldset>;
}

export default function Table({ title, data, columns, options = {}, primary, detailLabel }) {
  const { i18n } = useTranslation();
  const {mobile,layout,choose} = useListLayout();
  const [query,setQuery] = useState(()=>new URLSearchParams(location.search).get('q') || '');
  const [sort,setSort] = useState('');
  const [desc,setDesc] = useState(false);
  const [filters,setFilters] = useState(options.initialFilters || {});
  const [shown,setShown] = useState({});
  const [size,setSize] = useState(10);
  const [page,setPage] = useState(0);
  useEffect(() => setPage(0), [data]);
  const [panel,setPanel] = useState('');
  const [detail,setDetail] = useState(null);
  const root = useRef();
  const position = useRef();
  const names = [...new Set(columns.map(c => c.name))].join('|');
  const results = useMemo(() => selectRows(data,names.split('|'),query,filters,sort,desc),
    [data,names,query,filters,sort,desc]);
  const pages = Math.max(1,Math.ceil(results.length/size));
  const current = Math.min(page,pages-1);
  const start = current * size;
  const fields = columns.filter(c => c.label?.trim() && c.name !== primary);
  const enabled = c => shown[c.name] ?? (c.options?.display !== false);
  const filterable = fields.filter(c => c.options?.filter).map(c=>c.name==='tags' ?
    {...c,options:{...c.options,filterLabel:v=>tagLabel(v,i18n.language)}} : c);
  const count = Object.values(filters).flat().length;
  const name = primary || columns[0].name;
  const heading = row => readField(row,name) || row.id || tr('未命名','Untitled');
  const toggle = key => setPanel(panel === key ? '' : key);
  const top = () => requestAnimationFrame(() => root.current?.scrollIntoView({block:'start'}));
  function download() {
    const keys = names.split('|');
    const csv = [keys.join(','), ...results.map(i => keys.map(k => csvCell(readField(data[i],k))).join(','))];
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF',csv.join('\r\n')], {type:'text/csv;charset=utf-8'}));
    link.download = title + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),1000);
  }

  if (detail !== null && data[detail]) return <div className="drill" ref={root}>
    <button onClick={() => {
      setDetail(null);
      requestAnimationFrame(() => {
        root.current?.querySelector('[data-open="' + detail + '"]')?.focus({preventScroll:true});
        window.scrollTo(0,position.current);
      });
    }}>← {tr('返回','Back to ')}{title}</button>
    <h2>{heading(data[detail])}</h2>
    {options.renderExpandableRow([], {dataIndex:detail})}
  </div>;

  const main = columns.find(c => c.name === name);
  const visible = fields.filter(enabled);
  const tableFields = mobile ? visible.filter(c => c.options?.showOnMobile) : visible.slice(0,options.maxColumns ?? 7);
  const extras = visible.filter(c => !tableFields.includes(c));
  const rows = results.slice(start,start+size).map(index => {
    const row = data[index];
    const rowData = columns.map(c => readField(row,c.name));
    const render = c => {
      const v = readField(row,c.name);
      if (['owners','tags','keywords','needs','three_brief','manpower','labels','languages'].includes(c.name)) {
        const type = c.name === 'owners' ? 'owner' : c.name === 'tags' && row.sourceTags ? 'tag' : 'q';
        const items = c.name === 'owners' ? [...new Set(values(v).flatMap(bylineNames))] : values(v);
        const chips = items.map((word,i) => <RelatedLink key={i} kind={filterKind(c.name,word)} type={c.name !== 'tags' ? type : row.topics?.includes(word)?'topic':row.formats?.includes(word)?'format':type} value={word}>{c.name==='tags'?tagLabel(word,i18n.language):null}</RelatedLink>);
        const limit = layout === 'table' ? 2 : 8;
        return <div className="tokens">{chips.slice(0,limit)}
          {items.length > limit && <details><summary>+{items.length-limit}</summary>
            <div className="tokens">{chips.slice(limit)}</div></details>}
        </div>;
      }
      if (c.name === 'owner_name') return <div className="tokens">{bylineNames(v).map(n =>
        <RelatedLink key={n} value={n} type="proposer"/>)}</div>;
      if (c.name === 'details.login') return <RelatedLink value={v} type="github"/>;
      if (['tag','user.login','userpath','language','slack_channel'].includes(c.name))
        return <RelatedLink value={v}/>;
      return c.options?.customBodyRender ? c.options.customBodyRender(v,{rowData,dataIndex:index}) : values(v).join('、');
    };
    const canOpen = options.renderExpandableRow && (!options.isRowExpandable || options.isRowExpandable(index));
    const actions = <div className="record-actions">
      {columns.filter(c => !c.label?.trim() && readField(row,c.name)).map(c =>
        <React.Fragment key={c.name}>{render(c)}</React.Fragment>)}
      {canOpen && <button data-open={index} onClick={() => {
        position.current = window.scrollY;
        setDetail(index);
        top();
      }}>{detailLabel || tr('查看詳細資料','Details')} →</button>}
    </div>;
    const present = c => values(readField(row,c.name)).length || c.name === 'g0vJsonUrl';
    const details = list => <dl>{list.filter(present).map(c =>
      <div key={c.name}><dt>{c.label}</dt><dd>{render(c)}</dd></div>)}</dl>;
    const label = readField(row,name) && main ? render(main) : heading(row);
    if (layout === 'grid') return <article key={index} className="record">
      <h3>{label}</h3>{details(visible)}{actions}
    </article>;
    return <tr key={index}>
      <th scope="row">{label}
        {extras.some(present) && <details><summary>{tr('更多欄位','More fields')}</summary>{details(extras)}</details>}
      </th>
      {tableFields.map(c => <td key={c.name}>{present(c) ? render(c) : '–'}</td>)}
      <td>{actions}</td>
    </tr>;
  });
  return <section className="records" ref={root}>
    <div className="list-heading">
      <h2>{title}</h2><small aria-live="polite">{results.length.toLocaleString()} {tr('筆','records')}</small>
      <div className="view-switch" role="group" aria-label={tr('顯示方式','Layout')}>
        <button aria-pressed={layout === 'table'} onClick={() => choose('table')}><ViewList/>{tr('表格','Table')}</button>
        <button aria-pressed={layout === 'grid'} onClick={() => choose('grid')}><ViewModule/>{tr('卡片','Grid')}</button>
      </div>
      <button onClick={() => toggle('tools')} aria-expanded={panel === 'tools'}>{tr('欄位與匯出','Columns & export')}</button>
    </div>
    <div className="list-tools">
      <input type="search" aria-label={tr('搜尋此列表','Search list')} placeholder={tr('搜尋此列表…','Search this list…')}
        value={query} onChange={e => {setQuery(e.target.value);setPage(0);}}/>
      <select aria-label={tr('排序欄位','Sort by')} value={sort} onChange={e => {setSort(e.target.value);setPage(0);}}>
        <option value="">{tr('預設排序','Default order')}</option>
        {columns.filter(c => c.label?.trim() && c.options?.sort !== false).map(c =>
          <option value={c.name} key={c.name}>{c.label}</option>)}
      </select>
      {sort && <button onClick={() => {setDesc(!desc);setPage(0);}}>{desc ? tr('↓ 降冪','↓ Desc') : tr('↑ 升冪','↑ Asc')}</button>}
      {!!filterable.length && <button aria-expanded={panel === 'filter'} onClick={() => toggle('filter')}>
        {tr('篩選','Filters')}{count ? ' · ' + count : ''}</button>}
    </div>
    {panel === 'tools' && <div className="list-settings">
      {fields.map(c => <label key={c.name}><input type="checkbox" checked={enabled(c)}
        onChange={() => setShown({...shown,[c.name]:!enabled(c)})}/>{c.label}</label>)}
      <button onClick={download}>{tr('下載 CSV','Download CSV')}</button>
      <button onClick={() => window.print()}>{tr('列印','Print')}</button>
    </div>}
    {count > 0 && <div className="applied">
      {filterable.flatMap(c => (filters[c.name] || []).map(v =>
        <button key={c.name + v} data-kind={filterKind(c.name,v)} onClick={() => {
          setFilters({...filters,[c.name]:filters[c.name].filter(x => x !== v)});setPage(0);
        }}>{c.options.filterLabel?.(v) || v} ×</button>))}
      <button onClick={() => {setFilters({});setPage(0);}}>{tr('全部清除','Clear all')}</button>
    </div>}
    {panel === 'filter' && <div className="facets">
      <small>{tr('同組可複選，跨組需同時符合。數字為各選項的總筆數。','Match any within a group, all across groups. Counts show totals.')}</small>
      {filterable.map(c => <Filter key={c.name} data={data} column={c} selected={filters[c.name] || []}
        tr={tr} change={v => {setFilters({...filters,[c.name]:v});setPage(0);}}/>)}
      <button className="show-results" onClick={() => {setPanel('');top();}}>
        {tr('查看','Show ')} {results.length.toLocaleString()} {tr('筆結果','results')} →</button>
    </div>}
    {!results.length && <p role="status">{tr('目前沒有符合的資料','No matching records')}</p>}
    {layout === 'grid' ? <div className="record-grid">{rows}</div> :
      <table className={`records-table ${options.tableClassName || ''}`} aria-label={title}>
        <thead><tr>{[main,...tableFields].map(c =>
          <th scope="col" data-field={c.name} key={c.name} aria-sort={sort === c.name ? desc ? 'descending' : 'ascending' : undefined}>
            {c.options?.sort === false ? c.label : <button onClick={() => {
              setDesc(sort === c.name ? !desc : false);setSort(c.name);setPage(0);
            }}>{c.label}{sort === c.name && (desc ? ' ↓' : ' ↑')}</button>}
          </th>)}
          <th scope="col">{options.actionLabel || tr('操作','Actions')}</th></tr></thead>
        <tbody>{rows}</tbody>
      </table>}
    <div className="pager">
      <select aria-label={tr('每頁筆數','Page size')} value={size} onChange={e => {setSize(Number(e.target.value));setPage(0);top();}}>
        {[5,10,20,100].map(n => <option key={n} value={n}>{n} {tr('筆／頁','per page')}</option>)}
      </select>
      <button disabled={!current} onClick={() => {setPage(current-1);top();}}>{tr('上一頁','Prev')}</button>
      <span>{current+1} / {pages}</span>
      <button disabled={current+1 >= pages} onClick={() => {setPage(current+1);top();}}>{tr('下一頁','Next')}</button>
    </div>
  </section>;
}
