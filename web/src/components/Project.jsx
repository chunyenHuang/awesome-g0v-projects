import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { projectUrl } from '../projectUrl';

// Preserve old hash bookmarks, including encoded slashes in a project name.
export default function Project() {
  const { pathname } = useLocation();
  useEffect(() => {
    const [, , rawName, section] = location.hash.split('?')[0].split('/');
    let name = rawName;
    try { name = decodeURIComponent(rawName); } catch { /* Literal percent sign */ }
    const anchor = ['repos','proposals','developers','links','cowritings'].includes(section) ? '#' + section : '';
    location.replace(projectUrl(name) + anchor);
  }, [pathname]);
  return <p role="status">載入中…</p>;
}
