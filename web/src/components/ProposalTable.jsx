import {localLink} from '../localeRoutes.mjs';
import { proposalPath } from '../proposals.mjs';
import React from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import { useTranslation } from 'react-i18next';
import useMediaQuery from '@material-ui/core/useMediaQuery';
import Table from './Table';

function ProposalTable({ data, nested = false, hideFields = [], maxHeight }) {
  const { t } = useTranslation();
  const compact = useMediaQuery('(max-width: 1060px)', {noSsr:true});

  const title = t('table.proposal.listTitle');

  const columns = [{
    name: 'topic',
    label: t('table.proposal.topic'),
    options: {showOnMobile: true, sort: true},
  }, {
    name: 'term',
    label: t('table.proposal.term'),
    options: {
      display: !hideFields.includes('term'),
      filter: nested,
      sort: true,
    },
  }, {
    name: 'event_name',
    label: t('table.proposal.eventName'),
    options: {
      display: false,
      filter: !nested,
      sort: true,
    },
  }, {
    name: 'dummy_event_type',
    label: t('table.proposal.eventType'),
    options: {
      filterLabel: value=>value==='大松'?t('table.proposal.hackathon'):value,
      customBodyRender: value=>value==='大松'?t('table.proposal.hackathon'):value,
      display: false,
      filter: !nested,
      sort: true,
    },
  }, {
    name: 'date',
    label: t('table.proposal.date'),
    options: {
      display: !hideFields.includes('date'),
      sort: true,
      customBodyRender: (value) => moment(value,'YYYY/M/D').format('YYYY/MM/DD'),
    },
  }, {
    name: 'project',
    label: t('table.proposal.project'),
    options: {
      filter: false,
      sort: true,
      customBodyRender: (value,{dataIndex}) =>
        <a className="related-link" href={localLink(proposalPath(data[dataIndex].row))}>{value}</a>,
    },
  }, {
    name: 'owner_name',
    label: t('table.proposal.ownerName'),
    options: {
      filter: false,
      sort: true,
    },
  }, {
    name: 'three_brief',
    label: t('table.proposal.threeBrief'),
    options: {
      showOnMobile: true,
      filter: false,
      sort: true,
    },
  }, {
    name: 'slack_channel',
    label: t('table.proposal.slackChannel'),
    options: {
      filter: false,
      sort: true,
    },
  }, {
    name: 'manpower',
    label: t('table.proposal.manpower'),
    options: {
      filter: true,
      sort: true,
    },
  }, {
    name: 'tags',
    label: t('table.proposal.tags'),
    options: {
      filter: true,
      sort: true,
    },
  }, {
    name: 'education_project',
    label: t('table.proposal.educationProject'),
    options: {
      filter: true,
      sort: true,
    },
  }, {
    name: 'license_data',
    label: t('table.proposal.license'),
    options: {
      filter: true,
      sort: true,
    },
  }, {
    name: 'row',
    label: ' ',
    options: {
      sort: false,
      customBodyRender: row => <a className="visit primary" href={localLink(proposalPath(row))}>
        {t('table.proposal.view')} <span aria-hidden="true">→</span>
      </a>,
    },
  }];

  return (
    <Table
      primary="project"
      title={title}
      data={data}
      columns={columns}
      options={{tableClassName:'proposal-table', actionLabel:t('table.proposal.details'), maxColumns:compact ? 5 : 7}}
      nested={nested}
      maxHeight={maxHeight}
    />
  );
}

ProposalTable.propTypes = {
  data: PropTypes.array.isRequired,
  nested: PropTypes.bool,
  hideFields: PropTypes.array,
  maxHeight: PropTypes.string,
};

export default ProposalTable;
