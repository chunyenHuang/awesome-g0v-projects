import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getLogs } from '../data';

export default function Info() {
  const { i18n } = useTranslation();
  const en = i18n.language === 'en-US';
  const [logs, setLogs] = useState([]);
  useEffect(() => { getLogs().then(result => setLogs(result.data)); }, []);
  return <div className="details">
    <section className="panel">
      <h2>{en ? 'Open data' : '開放資料'}</h2>
      <ul>{['projects','g0vDbData','repos','participants','hackmd','tags','owners'].map(key =>
        <li key={key}><a href={'/data/' + key + '.json'}>{key}.json</a></li>)}</ul>
    </section>
    <section className="panel">
      <h2>{en ? 'Refresh log' : '資料更新紀錄'}</h2>
      <ul>{logs.map((line,i) => <li key={i}>{String(line)}</li>)}</ul>
    </section>
  </div>;
}
