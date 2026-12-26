import {categoryPath,groups} from '../cleanRoutes.mjs';
import { personUrl } from '../identities.mjs';
import React from 'react';

export default function RelatedLink({type = 'q', value, children}) {
  if (!value || value === 'unknown') return children || value || null;
  const href = type === 'owner' ? personUrl(value) : type === 'github' ? personUrl(null,value) :
    Object.hasOwn(groups,type) ? categoryPath(type,value) : type==='tag' ? '/projects/?tag='+encodeURIComponent(value) :
    /^https?:\/\//i.test(value) ? value : '/?' + type + '=' + encodeURIComponent(value);
  return <a className="related-link" href={href} target="_blank" rel="noopener noreferrer">{children || value}</a>;
}
