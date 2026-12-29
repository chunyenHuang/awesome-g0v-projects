import {unprefixed,localLink} from './localeRoutes.mjs';
import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import {aliases,legacyRoute,listRoute,directoryQuery} from './cleanRoutes.mjs';
import {projectUrl} from './projectUrl';
import {personUrl} from './identities.mjs';

function migrateBookmark() {
  const legacy = legacyRoute(location.hash,projectUrl);
  const url = new URL(legacy || location.href,location.origin);
  url.pathname = unprefixed(url.pathname);
  const slug = url.pathname.slice(1).replace(/(?:index\.html|\/)$/,'').replace(/\/$/,'');
  let next = legacy;
  if (Object.hasOwn(aliases,slug)) next = listRoute(slug,url.search.slice(1));
  else if (url.pathname.endsWith('/index.html')) next = url.pathname.slice(0,-10)+url.search+url.hash;
  else if (url.pathname==='/') {
    const params = url.searchParams;
    next = directoryQuery(params) || next;
    const owner = params.get('owner'), github = params.get('github');
    if ((owner || github) && !params.has('q')) {
      const target = personUrl(owner,github);
      fetch('/data/participants.json').then(r=>r.json()).then(people=>{
        if (people.some(p=>p.url===target) && location.search===url.search) location.replace(localLink(target));
      }).catch(()=>{}); // Keep the search results if the directory is unavailable.
    }
  }
  if (!next) return false;
  next = localLink(next);
  if (next===location.pathname+location.search) {
    history.replaceState(null,'',next);
    return false;
  }
  location.replace(next);
  return true;
}
window.addEventListener('hashchange',migrateBookmark);
if (!migrateBookmark()) ReactDOM.render(
  <React.StrictMode><App /></React.StrictMode>,document.getElementById('root'),
);
