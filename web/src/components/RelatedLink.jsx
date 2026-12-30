import {tr} from '../i18n';
import {tagKind} from '../chipKind.mjs';
import {localLink} from '../localeRoutes.mjs';
import {tagLabel} from '../tagLabels.mjs';
import {categoryPath,groups} from '../cleanRoutes.mjs';
import { personUrl } from '../identities.mjs';
import {useTranslation} from 'react-i18next';
import React from 'react';

export default function RelatedLink({type = 'q', value, children, title, kind = type==='tag'?tagKind(value):type}) {
  const {i18n} = useTranslation();
  const label = ['topic','format','tag'].includes(type) ? tagLabel(value,i18n.language) : value;
  if (!value || value === 'unknown') return children || value || null;
  const category = kind==='topic'?tr('議題領域','Topics'):kind==='format'?tr('專案形式','Formats'):kind==='owner'?tr('坑主','Lead'):null;
  const hint = title || (category ? category+' · '+label : undefined);
  const href = type === 'owner' || type==='proposer' ? personUrl(value) : type === 'github' ? personUrl(null,value) :
    Object.hasOwn(groups,type) ? categoryPath(type,value) : type==='tag' ? '/projects/?tag='+encodeURIComponent(value) :
    /^https?:\/\//i.test(value) ? value : '/?' + type + '=' + encodeURIComponent(value);
  return <a className="related-link" data-kind={kind} title={hint} aria-label={title} href={localLink(href)} target="_blank" rel="noopener noreferrer">{children ?? label}</a>;
}
