import {tr} from '../i18n';
import {tagLabel} from '../tagLabels.mjs';
import ProjectFilters from './ProjectFilters';
import { filterProjects, projectSelections } from '../projectFilters.mjs';
import { activityLabels,activityText } from '../activity.mjs';
import { projectUrl } from '../projectUrl';
import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import moment from 'moment';
import Tooltip from '@material-ui/core/Tooltip';
import WhatshotIcon from '@material-ui/icons/Whatshot';
import ScheduleIcon from '@material-ui/icons/Schedule';
import NightsStayIcon from '@material-ui/icons/NightsStay';
import HelpOutlineIcon from '@material-ui/icons/HelpOutline';

import Table from './Table';
import RelatedLink from './RelatedLink';
import CellList from './table/CellList';
import VisitButton from './VisitButton';
// import ProjectDetails from './G0vJsonProjectDetails';
import { getProjects } from '../data';
import TextLink from './TextLink';

const activityIcons = {hot: WhatshotIcon, normal: ScheduleIcon, low: NightsStayIcon, unknown: HelpOutlineIcon};

function ProjectTable({ data: inData, maxHeight }) {
  const { t, i18n } = useTranslation();
  const [projects, setProjects] = useState();
  const [stats,setStats] = useState();
  const location = useLocation();
  const selected = useMemo(() => projectSelections(location), [location]);
  const {rows:data, counts} = useMemo(() => filterProjects(projects || [], selected), [projects, selected]);

  const title = t('table.project.title');
  const description = 'Data Source: g0v database & GitHub & g0v.json';

  const lang = i18n.language;
  const status = Object.fromEntries(Object.entries(activityLabels).map(([k,v])=>[k,tr(...v)]));
  const source = {manual:tr('人工整理','Manual'),g0v_db:tr('大松提案','Hackathons'),github:'GitHub'};
  const columns = [{
    name: 'source',
    label: t('table.project.source'),
    options: {
      filterLabel: v => source[v] || v,
      customBodyRender: v => source[v] || v,
      display: false,
      filter: true,
      sort: true,
    },
  }, {
    name: 'status',
    label: tr('專案活躍度','Activity'),
    options: {
      showOnMobile: true,
      filter: true,
      sort: true,
      filterLabel: v => status[v] || v,
      customBodyRender: (v,{dataIndex}) => {
        const {activity} = data[dataIndex];
        const label = activity ? activityText(activity,lang) : status[v] || status.unknown;
        const Icon = activityIcons[v] || HelpOutlineIcon;
        return <Tooltip title={label} arrow enterTouchDelay={0} classes={{tooltip:'activity-tooltip'}}>
          <span className={'activity activity-icon '+v} role="img" aria-label={label} tabIndex={0}>
            <Icon fontSize="small"/>
          </span>
        </Tooltip>;
      },
    },
  }, {
    name: 'name',
    label: t('table.project.name'),
    options: {
      filter: false,
      sort: true,
      customBodyRender: (value) => <TextLink title={value} url={projectUrl(value)} />,
    },
  }, {
    name: 'aliases', // Include former names in list search without another visible column.
    label: '',
  }, {
    name: 'description',
    label: t('table.project.description'),
    options: {
      display: false,
      filter: false,
      sort: true,
    },
  }, {
    name: 'tags',
    label: t('table.project.tags'),
    options: {
      filter: true,
      sort: false,
      customBodyRender: (value) => <CellList value={value}/>,
    },
  }, {
    name: 'keywords',
    label: t('table.project.keywords'),
    options: {
      display: false,
      filter: false,
      sort: false,
      customBodyRender: (value) => <CellList value={value}/>,
    },
  }, {
    name: 'needs',
    label: t('table.project.needs'),
    options: {
      display: false,
      filter: true,
      sort: false,
      customBodyRender: (value) => <CellList value={value} />,
    },
  }, {
    name: 'owners',
    label: t('table.project.owners'),
    options: {
      filter: false,
      sort: true,
      customBodyRender: (value) => <CellList value={value}/>,
    },
  }, {
    name: 'sdgs',
    label: 'SDGs',
    options: {
      sort: false,
      showOnMobile: true,
      customBodyRender: (codes,{dataIndex}) => <div className="tokens">
        {codes.map((code,i) => {
          const label = tagLabel(data[dataIndex].sdgLabels?.[i],lang);
          return <RelatedLink key={code} type="sdg" value={code}
            title={['SDG '+code,label].filter(Boolean).join(' · ')}/>;
        })}
      </div>,
    },
  }, {
    name: 'g0v_db_rows.length',
    label: t('table.project.proposalsCount'),
    options: {
      filter: false,
      sort: true,
    },
  }, {
    name: 'lastProposedDate',
    label: t('table.project.lastProposedDate'),
    options: {
      display: false,
      filter: false,
      sort: true,
      customBodyRender: (value) => value ? moment(value).format('YYYY/MM/DD') : '-',
    },
  }, {
    name: 'github_repos.length',
    label: t('table.project.githubReposCount'),
    options: {
      filter: false,
      sort: true,
    },
  }, {
    name: 'lastRepoUpdatedDate',
    label: t('table.project.lastRepoUpdatedDate'),
    options: {
      display: false,
      filter: false,
      sort: true,
      customBodyRender: (value) => value ? moment(value).format('YYYY/MM/DD') : '-',
    },
  }, {
    name: 'hackmds.length',
    label: t('table.project.hackmdsCount'),
    options: {
      filter: false,
      sort: true,
    },
  }, {
    name: 'lastHackmdUpdatedDate',
    label: t('table.project.lastHackmdUpdatedDate'),
    options: {
      display: false,
      filter: false,
      sort: true,
      customBodyRender: (value) => value ? moment(value).format('YYYY/MM/DD') : '-',
    },
  }, {
    name: 'lastUpdatedAt',
    label: t('table.project.lastUpdatedAt'),
    options: {
      filter: false,
      sort: true,
      customBodyRender: (value) => value ? moment(value).format('YYYY/MM/DD') : '-',
    },
  }, {
    name: 'homepage',
    label: t('table.project.homepage'),
    options: {
      filter: false,
      sort: false,
      display: false,
    },
  }, {
    name: 'name',
    label: ' ',
    options: {
      filter: false,
      sort: false,
      customBodyRender: (value) => (<VisitButton url={projectUrl(value)} title={t('table.project.visit')} />),
    },
  }];

  useEffect(() => {
    Promise.all([inData ? {data:inData} : getProjects(),fetch('/data/stats.json').then(r=>r.json())])
      .then(([{data:rows},stats])=>{
        setStats(stats);
        setProjects(rows);
      }).catch(()=>setProjects(null));
  }, [inData]);

  if (projects===null) return <p role="alert">{tr('專案資料載入失敗，請重新整理','Cannot load projects')}</p>;
  if (!projects) return <p role="status">{tr('載入中…','Loading…')}</p>;
  const statusFilter = new URLSearchParams(location.search).get('status');
  return <>
    <ProjectFilters stats={stats} selected={selected} counts={counts} lang={lang}/>
    <Table
      options={{tableClassName:'project-table',maxColumns:8,initialFilters:Object.hasOwn(status,statusFilter)?{status:[statusFilter]}:{}}}
      primary="name"
      title={title}
      description={description}
      data={data}
      columns={columns}
      maxHeight={maxHeight}
    />
  </>;
}

ProjectTable.propTypes = {
  data: PropTypes.array,
  maxHeight: PropTypes.string,
};

export default ProjectTable;
