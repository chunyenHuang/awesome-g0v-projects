import Publication from './components/Publication';
import React from 'react';
import ReactDOM from 'react-dom';
import CssBaseline from '@material-ui/core/CssBaseline';
import { useTranslation } from 'react-i18next';
import i18n from './i18n';
import Header from './components/Header';
import ProjectDashboard from './components/ProjectDashboard';
import { getProject } from './data';
import directoryStyle from './directory.css?inline';

function Profile({project}) {
  const { i18n } = useTranslation();
  const en = i18n.language === 'en-US';
  return <div className="home directory">
    <CssBaseline/><Header/>
    <main className="wrap">
      <article className="profile">
        <a className="return" href="/#/projects">← {en ? 'All projects' : '所有專案'}</a>
        <ProjectDashboard project={project} section={location.hash.slice(1)} en={en}/>
      </article>
      <footer><a href="/#/">{en ? 'Search' : '全站搜尋'}</a>
        <a href="/projects/index.html">{en ? 'Directory' : '專案目錄'}</a>
        <a href="/#/info">{en ? 'Data sources' : '資料來源'}</a><Publication en={en}/></footer>
    </main>
  </div>;
}

// Keep the readable HTML in place if the data or translations cannot load.
const root = document.getElementById('project-root');
const ready = i18n.isInitialized ? Promise.resolve() : new Promise(resolve => i18n.on('initialized',resolve));
Promise.all([getProject(root.dataset.project),ready]).then(([project]) => {
  if (!project) return;
  const style = document.createElement('style');
  style.textContent = directoryStyle;
  document.head.appendChild(style);
  const container = document.createElement('div');
  ReactDOM.render(<Profile project={project}/>,container);
  // Keep the prerendered graph and its interaction state when the project loads.
  const graph = root.querySelector('.network');
  if (graph) container.querySelector('[data-project-network]').append(graph);
  root.replaceChildren(container);
  document.body.className = '';

}).catch(() => {});
