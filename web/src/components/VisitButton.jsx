import {localLink} from '../localeRoutes.mjs';
import React from 'react';
import { Link } from 'react-router-dom';

export default function VisitButton({ url, title = 'Visit', tooltip, icon, className = '' }) {
  if (typeof url !== 'string') return null;
  if (url.startsWith('/projects/')) return <a className="visit primary" href={localLink(url)}>{title} <span aria-hidden="true">→</span></a>;
  if (/^\/(?!\/)/.test(url)) return <Link className={'visit primary ' + className} to={url}>
    {title} <span aria-hidden="true">→</span>
  </Link>;
  if (!/^https?:\/\//i.test(url)) return null;
  return <a className={'visit ' + className} href={localLink(url)} title={tooltip} target="_blank" rel="noreferrer">
    {icon}{title} <span aria-hidden="true">↗</span>
  </a>;
}
