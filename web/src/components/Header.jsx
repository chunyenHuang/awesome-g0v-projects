import {localLink,localized,unprefixed} from '../localeRoutes.mjs';
import {languages} from '../locale.mjs';
import {tr} from '../i18n';
import React from 'react';
import { useTranslation } from 'react-i18next';
import GitHub from '@material-ui/icons/GitHub';
import Language from '@material-ui/icons/Language';
import ExpandMore from '@material-ui/icons/ExpandMore';
import Search from '@material-ui/icons/Search';
import Publication from './Publication';

export const paths = ['projects','resources/proposals','resources/notes','resources/repositories','people'];
export const categories = () => [tr('專案','Projects'),tr('提案','Proposals'),tr('共筆','Notes'),tr('程式庫','GitHub'),tr('參與者','People')];

export function Footer() {
  const {i18n} = useTranslation();
  const lang = i18n.language;
  return <footer>
    <a href={localLink('/about/')}>{tr('關於與開放資料','About & open data')}</a>
    <a href={localLink('/resources/notes/?archive=unassigned')}>{tr('協助整理','Help organize')}</a>
    <a href="https://g0v.tw/">{tr('關於 g0v','About g0v')}</a>
    <Publication lang={lang}/>
  </footer>;
}

export default function Header() {
  const {i18n} = useTranslation();
  const path = unprefixed(location.pathname);
  const section = path.startsWith('/proposals/') ? 'resources' : path.split('/')[1];
  function switchLanguage(event) {
    const lang = event.target.value;
    localStorage.setItem('language',lang);
    location.assign(localized(path,lang)+location.search+location.hash);
  }
  const links = <>
    {['projects','people','resources/proposals'].map((path,i)=>
      <a key={path} href={localLink('/'+path+'/')} aria-current={section===path.split('/')[0]?'page':undefined}>
        {[tr('專案','Projects'),tr('參與者','People'),tr('社群資源','Resources')][i]}</a>)}
    <span className="language-picker" title={languages[i18n.language]}>
      <Language fontSize="small"/>
      <span aria-hidden="true">{i18n.language.split('-')[0].toUpperCase()}</span>
      <ExpandMore fontSize="small"/>
      <select aria-label={tr('語言','Language')} value={i18n.language} onChange={switchLanguage}>
        {Object.entries(languages).map(([code,label])=><option key={code} value={code} lang={code}>{label}</option>)}
      </select>
    </span>
    <a aria-label="GitHub" href="https://github.com/chunyenHuang/awesome-g0v-projects"><GitHub/></a>
  </>;
  return <header><div className="wrap">
    <a className="brand" href={localLink('/')}><img src="/g0v.svg" alt="g0v" width="74" height="31"/> Awesome Projects</a>
    <nav className="site-nav">
      <a href={localLink('/#search')} aria-label={tr('全站搜尋','Search')}><Search/></a>
      <div className="wide-nav">{links}</div>
      <details className="compact-nav"><summary aria-label={tr('選單','Menu')}>☰</summary>
        <div>{links}<a href={localLink('/about/')}>{tr('關於與開放資料','About')}</a></div>
      </details>
    </nav>
  </div></header>;
}
