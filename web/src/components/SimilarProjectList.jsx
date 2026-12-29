import {localLink} from '../localeRoutes.mjs';
import {tagLabel} from '../tagLabels.mjs';
import RelatedLink from './RelatedLink';
import { projectUrl } from '../projectUrl';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getProjects } from '../data';

import { related } from '../search.mjs';

export default function SimilarProjectList({ project }) {
  const { t,i18n } = useTranslation();
  const [similar, setSimilar] = useState([]);
  useEffect(() => {
    let active = true;
    getProjects().then(({data}) => { if (active) setSimilar(related(project, data)); });
    return () => { active = false; };
  }, [project]);
  if (!similar.length) return null;
  return <section>
    <h2>{t('project.similarProjects')}</h2>
    <ul>{similar.slice(0,5).map(p => <li key={p.name}>
      <a href={localLink(projectUrl(p.name))}>{p.name}</a>
      <small>{p.reasons.slice(0,3).map((v,i) => <React.Fragment key={v}>{i > 0 && ' · '}
        <RelatedLink type={v.startsWith('SDG ') ? 'sdg' : project.topics.includes(v)?'topic':project.formats.includes(v)?'format':'tag'} value={v.replace(/^SDG /,'')}>{tagLabel(v,i18n.language)}</RelatedLink>
      </React.Fragment>)}</small>
    </li>)}</ul>
  </section>;
}
