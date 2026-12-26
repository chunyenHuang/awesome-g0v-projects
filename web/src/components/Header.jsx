import React from 'react';
import { useTranslation } from 'react-i18next';
import GitHub from '@material-ui/icons/GitHub';
import Search from '@material-ui/icons/Search';
import Publication from './Publication';

export const paths = ['projects','resources/proposals','resources/notes','resources/repositories','people'];
export const categories = en => en ? ['Projects','Proposals','Notes','GitHub','People'] :
  ['專案','提案','共筆','程式庫','參與者'];

export function Footer() {
  const {i18n} = useTranslation();
  const en = i18n.language==='en-US';
  return <footer>
    <a href="/about/">{en?'About & open data':'關於與開放資料'}</a>
    <a href="/resources/notes/?archive=unassigned">{en?'Help organize':'協助整理'}</a>
    <a href="https://g0v.tw/">{en?'About g0v':'關於 g0v'}</a>
    <Publication en={en}/>
  </footer>;
}

export default function Header() {
  const {i18n} = useTranslation();
  const en = i18n.language==='en-US';
  function switchLanguage() {
    const lang = en ? 'zh-TW' : 'en-US';
    localStorage.setItem('language',lang);
    i18n.changeLanguage(lang);
  }
  const links = <>
    {['projects','people','resources/proposals'].map((path,i)=>
      <a key={path} href={'/'+path+'/'} aria-current={location.pathname.startsWith('/'+path.split('/')[0]+'/')?'page':undefined}>
        {(en?['Projects','People','Resources']:['專案','參與者','社群資源'])[i]}</a>)}
    <button onClick={switchLanguage}>{en?'中文':'English'}</button>
    <a aria-label="GitHub" href="https://github.com/chunyenHuang/awesome-g0v-projects"><GitHub/></a>
  </>;
  return <header><div className="wrap">
    <a className="brand" href="/"><img src="/g0v.svg" alt="g0v" width="74" height="31"/> Awesome Projects</a>
    <nav className="site-nav">
      <a href="/#search" aria-label={en?'Search':'全站搜尋'}><Search/></a>
      <div className="wide-nav">{links}</div>
      <details className="compact-nav"><summary aria-label={en?'Menu':'選單'}>☰</summary>
        <div>{links}<a href="/about/">{en?'About':'關於與開放資料'}</a></div>
      </details>
    </nav>
  </div></header>;
}
