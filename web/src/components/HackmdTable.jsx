import { projectUrl } from '../projectUrl';
import React from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import DescriptionIcon from '@material-ui/icons/Description';
import { useTranslation } from 'react-i18next';

import Table from './Table';
import CellList from './table/CellList';
import VisitButton from './VisitButton';
import TextLink from './TextLink';

function HackmdTable({ data, nested = false, maxHeight }) {
  const { t } = useTranslation();

  const title = t('table.hackmd.listTitle');
  const description = 'Data Source: https://g0v.hackmd.io';

  const columns = [{
    name: 'projectName',
    label: t('table.hackmd.projectName'),
    options: {
      filter: false,
      sort: true,
      customBodyRender: (value) => <TextLink title={value} url={projectUrl(value)} />,
    },
  }, {
    name: 'title',
    label: t('table.hackmd.title'),
    options: {
      filter: false,
      sort: true,
    },
  }, {
    name: 'userpath',
    label: t('table.hackmd.user'),
    options: {
      filter: false,
      sort: true,
    },
  }, {
    name: 'tags',
    label: t('table.hackmd.tags'),
    options: {
      display: !nested,
      filter: true,
      sort: true,
      customBodyRender: (value) => <CellList value={value}/>,
    },
  }, {
    name: 'publishType',
    label: t('table.hackmd.publishType'),
    options: {
      display: false,
      filter: true,
      sort: true,
    },
  }, {
    name: 'publishedAt',
    label: t('table.hackmd.publishedAt'),
    options: {
      display: false,
      filter: false,
      sort: true,
      customBodyRender: (value) => value ? moment(value).format('YYYY/MM/DD') : '',
    },
  }, {
    name: 'createdAt',
    label: t('table.hackmd.createdAt'),
    options: {
      filter: false,
      sort: true,
      customBodyRender: (value) => moment(value).format('YYYY/MM/DD'),
    },
  }, {
    name: 'lastchangeAt',
    label: t('table.hackmd.lastchangeAt'),
    options: {
      filter: false,
      sort: true,
      customBodyRender: (value) => moment(value).format('YYYY/MM/DD HH:MM'),
    },
  }, {
    name: 'id',
    label: ' ',
    options: {
      filter: false,
      sort: false,
      customBodyRender(value) {
        return (
          <VisitButton url={`https://g0v.hackmd.io/${value}`} title={t('table.hackmd.hackmd')} icon={<DescriptionIcon />}/>);
      },
    },
  }];

  const options = {
    expandableRows: true,
    isRowExpandable: () => false,
  };


  return (
    <Table
      primary="title"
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

HackmdTable.propTypes = {
  data: PropTypes.array.isRequired,
  nested: PropTypes.bool,
  maxHeight: PropTypes.string,
};

export default HackmdTable;
