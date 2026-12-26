import React, { useEffect, useState } from 'react';
import { Redirect, Route, Switch, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import routes from './routes';
import { load } from './data';
import Header, { paths, categories } from './components/Header';
import Pixel from './components/Pixel';
import './directory.css';

export default function Directory() {
  const [updatedAt, setUpdatedAt] = useState();
  const [failed, setFailed] = useState(false);
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const en = i18n.language === 'en-US';
  const section = pathname.split('/')[1];
  const labels = categories(en);
  const active = section === 'project' ? 0 : paths.indexOf(section);
  const title = section === 'unsolved' ? (en ? 'Unassigned records' : '未歸檔資料') :
    section === 'info' ? (en ? 'Data sources' : '資料來源') :
      (en ? 'Explore ' + labels[active] : '探索' + labels[active]);
  useEffect(() => { load().then(setUpdatedAt).catch(() => setFailed(true)); }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <div className="home directory">
    <Header />
    {section !== 'project' && <div className="panorama"><h1>{title}</h1></div>}
    <main className="wrap">
      {section !== 'project' && <div className="sections">
        {paths.map((path, i) => <a key={path} href={'#/' + path} aria-current={active === i ? 'page' : undefined}>
          <Pixel id={i}/>{labels[i]}</a>)}
      </div>}
      {failed && <p role="alert">資料載入失敗，請重新整理或<a href="/projects/index.html">瀏覽專案目錄</a>。</p>}
      {!failed && !updatedAt && <p role="status">載入中…</p>}
      {updatedAt && <Switch>
        {routes.map(({ paths, component }) =>
          <Route path={paths} exact key={paths[0]} component={component}/>)}
        <Redirect to="/"/>
      </Switch>}
      <footer>
        <a href="#/">{en ? 'Search' : '全站搜尋'}</a>
        <a href="/projects/index.html">{en ? 'Directory' : '專案目錄'}</a>
        <a href="#/unsolved">{en ? 'Unassigned' : '未歸檔資料'}</a>
        <a href="#/info">{en ? 'Data sources' : '資料來源'}</a>
        {updatedAt && <span>{en ? 'Updated' : '更新於'} {updatedAt.slice(0,10)}</span>}
      </footer>
    </main>
  </div>;
}
