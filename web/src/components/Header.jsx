import React from 'react';
import { useTranslation } from 'react-i18next';
import GitHub from '@material-ui/icons/GitHub';
import Language from '@material-ui/icons/Language';

export const paths = ['projects','proposals','cowriting','repositories','developers'];
export const categories = en => en ? ['Projects','Proposals','Notes','GitHub','People'] :
  ['專案','提案','共筆','程式庫','參與者'];

export default function Header({ home = false, onHome }) {
  const { i18n } = useTranslation();
  const en = i18n.language === 'en-US';
  function switchLanguage() {
    const lang = en ? 'zh-TW' : 'en-US';
    localStorage.setItem('language', lang);
    i18n.changeLanguage(lang);
  }
  return <header><div className="wrap">
    <a className="brand" href="/#/" onClick={onHome}><img src="/g0v.svg" alt="g0v" width="74" height="31"/> Awesome Projects</a>
    <nav>
      {home ? <a href="/#/projects">{en ? 'Projects' : '專案列表'}</a> :
        <a href="/#/">{en ? 'Search' : '全站搜尋'}</a>}
      <a href="/#/unsolved">{en ? 'Unassigned' : '未歸檔資料'}</a>
      <button onClick={switchLanguage}><Language fontSize="small"/>{en ? '中文' : 'English'}</button>
      <a aria-label="GitHub" href="https://github.com/chunyenHuang/awesome-g0v-projects"><GitHub/></a>
    </nav>
  </div></header>;
}
