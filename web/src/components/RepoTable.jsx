import { projectUrl } from '../projectUrl';
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import { useTranslation } from 'react-i18next';
// import DescriptionIcon from '@material-ui/icons/Description';

import Table from './Table';
import GithubLinkButton from './GithubLinkButton';
import TextLink from './TextLink';
import CellList from './table/CellList';
// import VisitButton from './VisitButton';
import G0vJsonIconButton from './G0vJsonIconButton';
import NestedTableContainer from './table/NestedTableContainer';
import G0vJsonProjectDetails from './G0vJsonProjectDetails';
import { getRepos } from '../data';

function RepoTable({ data: inData, nested = false, maxHeight }) {
  const { t, i18n } = useTranslation();
  const [data, setData] = useState([]);

  const title = t('table.repo.title');
  const description = 'Data Source: GitHub';

  const columns = [{
    name: 'archived',
    label: t('table.repo.activity'),
    options: {
      filter: false,
      sort: true,
      customBodyRender(value) {
        return i18n.language === 'en-US' ? (value ? 'Archived' : 'Not archived') : (value ? '已封存' : '未封存');
      },
    },
  }, {
    name: 'projectName',
    label: t('table.repo.projectName'),
    options: {
      filter: false,
      sort: true,
      customBodyRender: (value) => <TextLink title={value} url={projectUrl(value)} />,
    },
  }, {
    name: 'owner.login',
    label: t('table.repo.org'),
    options: {
      filter: false,
      sort: true,
      customBodyRender(value) {
        return (
          <TextLink title={value} url={`https://github.com/${value}`} />);
      },
    },
  }, {
    name: 'name',
    label: t('table.repo.name'),
    options: {
      filter: false,
      sort: true,
    },
  }, {
    name: 'description',
    label: t('table.repo.description'),
    options: {
      filter: false,
      sort: false,
    },
  }, {
    name: 'language',
    label: t('table.repo.language'),
    options: {
      filter: false,
      sort: true,
    },
  }, {
    name: 'languageSecondary',
    label: t('table.repo.language2'),
    options: {
      display: false,
      filter: false,
      sort: true,
    },
  }, {
    name: 'languages',
    label: t('table.repo.allLanguages'),
    options: {
      filter: true,
      sort: false,
      display: false,
      customBodyRender: (value) => <CellList value={value} />,
    },
  }, {
    name: 'contributors.length',
    label: t('table.repo.contributors'),
    options: {
      filter: false,
      sort: true,
    },
  }, {
    name: 'created_at',
    label: t('table.repo.createdAt'),
    options: {
      filter: false,
      sort: true,
      customBodyRender: (value) => moment(value).format('YYYY/MM/DD'),
    },
  }, {
    name: 'pushed_at',
    label: t('table.repo.pushedAt'),
    options: {
      filter: false,
      sort: true,
      customBodyRender: (value) => moment(value).format('YYYY/MM/DD HH:MM'),
    },
  }, {
    name: 'license.spdx_id',
    label: t('table.repo.license'),
    options: {
      display: false,
      filter: true,
      sort: true,
    },
  }, {
    name: 'g0vJsonUrl',
    label: t('table.repo.g0vJsonProvided'),
    options: {
      filter: false,
      sort: true,
      customBodyRender: (value, { rowData }) => {
        const repo = `${rowData[2]}/${rowData[3]}`;
        return (<G0vJsonIconButton url={value} repo={repo} />);
      },
    },
    // }, {
    //   name: 'hackmdUrl',
    //   label: ' ',
    //   options: {
    //     filter: false,
    //     customBodyRender: (value) => <VisitButton url={value} title={t('table.repo.hackmdUrl')} icon={<DescriptionIcon />} />,
    //   },
  }, {
    name: 'html_url',
    label: ' ',
    options: {
      filter: false,
      customBodyRender: (value) => <GithubLinkButton url={value} />,
    },
  }];

  const options = {
    filterType: 'multiselect',
    expandableRows: true,
    isRowExpandable(dataIndex) {
      return data[dataIndex].g0vJsonUrl;
    },
    renderExpandableRow(rowData, rowMeta) {
      const item = data[rowMeta.dataIndex];
      return (
        <NestedTableContainer columns={columns}>
          <G0vJsonProjectDetails project={item} />
        </NestedTableContainer>
      );
    },
  };


  useEffect(() => {
    if (inData) {
      setData(inData);
    } else {
      (async () => {
        const { data } = await getRepos();
        setData(data);
      })();
    }
  }, [inData]);

  return (
    <Table
      detailLabel={i18n.language === 'en-US' ? 'View details' : '專案資訊'}
      primary="name"
      title={title}
      description={description}
      data={data}
      columns={columns}
      options={options}
      nested={nested}
      maxHeight={maxHeight}
    />
  );
}

RepoTable.propTypes = {
  data: PropTypes.array,
  nested: PropTypes.bool,
  maxHeight: PropTypes.string,
};

export default RepoTable;
