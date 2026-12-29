import {localLink} from '../localeRoutes.mjs';
import {tr} from '../i18n';
import React, {useEffect,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {getLogs} from '../data';

export default function Info() {
  useTranslation();
  const [logs,setLogs] = useState([]);
  useEffect(()=>{getLogs().then(result=>setLogs(result.data)).catch(()=>setLogs(null));},[]);
  return <div className="about">
    <section className="panel">
      <h2>{tr('資料從哪裡來？','Sources')}</h2>
      <p>{tr('這裡串連 g0v 公民科技專案、歷屆黑客松提案、HackMD 共筆與 GitHub 公開貢獻紀錄。歷史協作需求可能已經改變，加入前請向團隊確認。','Explore g0v projects, hackathon proposals, HackMD notes and public GitHub contributions. Check historical requests with the team before joining.')}</p>
      <a href={localLink('/resources/proposals/')}>{tr('探索社群資源','Browse resources')}</a>
    </section>
    <section className="panel">
      <h2>{tr('如何分類與辨識身分？','Classification and identity')}</h2>
      <p>{tr('專案依議題、形式與關鍵字分類。SDGs 與細項依專案資料對照，專案頁列出判斷依據，供探索參考。','Topics, formats and SDG targets are mapped from project records. See each project for the reasoning.')}</p>
      <p>{tr('參與者依坑主、提案署名與 GitHub 貢獻整理。已知別名與帳號依對照表連結，同名或團隊署名仍可能重疊。','Profiles use leads, bylines and GitHub contributions. Known aliases are mapped explicitly. Shared names may overlap.')}</p>
    </section>
    <section className="panel">
      <h2>{tr('開放資料與 AI 索引','Open data & AI index')}</h2>
      <p><a href={localLink('/llms.txt')}>llms.txt</a> · <a href={localLink('/sitemap.xml')}>sitemap.xml</a></p>
      {['projects','g0vDbData','repos','participants','hackmd','tags','owners'].map(key=>
        <div key={key}><a href={'/data/'+key+'.json'}>{key}.json</a></div>)}
    </section>
    <section className="panel">
      <h2>{tr('更新與協作','Updates & contributions')}</h2>
      <p>{tr('每天台灣時間凌晨 3 點排程更新。頁尾可查看最近發布時間與執行紀錄。','Scheduled daily at 03:00 Taipei time. See the footer for the latest publication.')}</p>
      <a href="https://github.com/chunyenHuang/awesome-g0v-projects/actions">GitHub Actions ↗</a>
      <p>{tr('發現錯誤或缺少連結？請附上提案、文件或程式庫，協助核對。','Include a proposal, document or repository when reporting corrections.')}</p>
      <a href={localLink('/resources/notes/?archive=unassigned')}>{tr('協助整理','Help organize')}</a> · <a href="https://github.com/chunyenHuang/awesome-g0v-projects/issues">{tr('回報問題','Report an issue')} ↗</a>
    </section>
    <details className="panel"><summary>{tr('資料更新紀錄','Refresh log')}</summary>
      {logs?<ul>{logs.map((line,i)=><li key={i}>{String(line)}</li>)}</ul>:tr('讀取失敗','Unavailable')}
    </details>
  </div>;
}
