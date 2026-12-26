import ProjectFilters, {projectParams} from './ProjectFilters';
import { activityLabels,activityText } from '../activity.mjs';
import { projectUrl } from '../projectUrl';
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import moment from 'moment';
import DescriptionIcon from '@material-ui/icons/Description';

import Table from './Table';
import CellList from './table/CellList';
import VisitButton from './VisitButton';
// import ProjectDetails from './G0vJsonProjectDetails';
import { getProjects } from '../data';
import TextLink from './TextLink';

function ProjectTable({ data: inData, maxHeight }) {
  const { t, i18n } = useTranslation();
  const [data, setData] = useState();
  const [stats,setStats] = useState();
  // const [keywords, setKeywords] = useState([]);

  const title = t('table.project.title');
  const description = 'Data Source: g0v database & GitHub & g0v.json';

  const en = i18n.language === 'en-US';
  const status = Object.fromEntries(Object.entries(activityLabels).map(([k,v])=>[k,v[Number(en)]]));
  const source = i18n.language === 'en-US' ?
    {manual:'Manual',g0v_db:'Hackathons',github:'GitHub'} :
    {manual:'人工整理',g0v_db:'大松提案',github:'GitHub'};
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
    label: en ? 'Activity' : '專案活躍度',
    options: {
      filter: true,
      sort: true,
      filterLabel: v => status[v] || v,
      customBodyRender: (v,{dataIndex}) => <span className={'activity '+v}>
        {data[dataIndex].activity ? activityText(data[dataIndex].activity,en) : status[v]}</span>,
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
    name: 'homepage',
    label: ' ',
    options: {
      filter: false,
      sort: false,
      customBodyRender: (value) => <VisitButton url={value} title={t('table.project.homepage')} icon={<DescriptionIcon />}/>,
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
      .then(([{data:projects},stats])=>{
        const params = projectParams();
        const sdg = params.get('sdg');
        setStats(stats);
        setData(projects.filter(p=>
          (!params.get('topic') || p.topics.includes(params.get('topic'))) &&
          (!params.get('format') || p.formats.includes(params.get('format'))) &&
          (!params.get('tag') || p.tags.includes(params.get('tag'))) &&
          (!sdg || p.sdgs.some(id=>id===sdg || id.startsWith(sdg+'.')))));
      }).catch(()=>setData(null));
  }, [inData]);

  if (data===null) return <p role="alert">{en?'Cannot load projects':'專案資料載入失敗，請重新整理'}</p>;
  if (!data) return <p role="status">{en?'Loading…':'載入中…'}</p>;
  const statusFilter = projectParams().get('status');
  return <>
    <ProjectFilters stats={stats} en={en}/>
    <Table
      options={{initialFilters:Object.hasOwn(status,statusFilter)?{status:[statusFilter]}:{}}}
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
