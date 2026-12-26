import React from 'react';
import { Redirect, Route, Switch, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import routes from './routes';
import Header, { Footer } from './components/Header';
import './directory.css';

export default function Directory() {
  const {pathname} = useLocation();
  const {i18n} = useTranslation();
  const title = {
    projects:['探索專案','Explore projects'], people:['參與者名錄','People'],
    resources:['社群資源','Resources'], about:['關於與開放資料','About & open data'],
  }[pathname.split('/')[1]];
  if (!title) return <Redirect to="/"/>;
  return <div className="home directory">
    <Header/>
    <div className="panorama"><h1>{title[Number(i18n.language==='en-US')]}</h1></div>
    <main className="wrap directory-content">
      <Switch>{routes.map(({path,component}) =>
        <Route path={path} exact key={String(path)} component={component}/>)}
        <Redirect to="/"/>
      </Switch>
      <Footer/>
    </main>
  </div>;
}
