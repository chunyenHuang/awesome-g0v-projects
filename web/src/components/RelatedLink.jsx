import {localLink} from '../localeRoutes.mjs';
import {tagLabel} from '../tagLabels.mjs';
import {categoryPath,groups} from '../cleanRoutes.mjs';
import { personUrl } from '../identities.mjs';
import {useTranslation} from 'react-i18next';
import React from 'react';

export default function RelatedLink({type = 'q', value, children, title}) {
  const {i18n} = useTranslation();
  const label = ['topic','format','tag'].includes(type) ? tagLabel(value,i18n.language) : value;
  if (!value || value === 'unknown') return children || value || null;
  const href = type === 'owner' ? personUrl(value) : type === 'github' ? personUrl(null,value) :
    Object.hasOwn(groups,type) ? categoryPath(type,value) : type==='tag' ? '/projects/?tag='+encodeURIComponent(value) :
    /^https?:\/\//i.test(value) ? value : '/?' + type + '=' + encodeURIComponent(value);
  return <a className="related-link" data-kind={type} title={title} aria-label={title} href={localLink(href)} target="_blank" rel="noopener noreferrer">{children ?? label}</a>;
}
