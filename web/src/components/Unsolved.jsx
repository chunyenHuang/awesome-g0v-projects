import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getProposals, getRepos, getHackmdData } from '../data';
import ProposalTable from './ProposalTable';
import RepoTable from './RepoTable';
import HackmdTable from './HackmdTable';

export default function Unsolved() {
  const { i18n } = useTranslation();
  const en = i18n.language === 'en-US';
  const [groups, setGroups] = useState();
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState(0);
  const labels = en ? ['Proposals','Repositories','Notes','Untitled notes','Template titles'] :
    ['提案','程式庫','具名共筆','無標題共筆','範本標題'];
  useEffect(() => {
    Promise.all([getProposals(), getRepos(), getHackmdData()]).then(results => {
      const [proposals, repos, notes] = results.map(({ data }) => data.filter(x => !x.projectName));
      const templates = [];
      const defaults = new Set(['Markdown quick start guide','My first HackMD note (change me!)',
        'Collect your documents with a book','Project documentation template','Talk slides template']);
      const titled = [];
      const untitled = [];
      for (const note of notes) {
        (defaults.has(note.title?.trim()) ? templates : note.title?.trim() && note.title.trim() !== 'Untitled' ? titled : untitled).push(note);
      }
      setGroups([proposals, repos, titled, untitled, templates]);
      setSelected(proposals.length ? 0 : 1);
    }).catch(() => setFailed(true));
  }, []);
  if (failed) return <p role="alert">{en ? 'Unable to load data.' : '資料載入失敗，請重新整理。'}</p>;
  if (!groups) return <p role="status">{en ? 'Loading…' : '載入中…'}</p>;
  const Table = [ProposalTable, RepoTable, HackmdTable, HackmdTable, HackmdTable][selected];
  return <div>

    <p>{en ? 'Verify the source before linking records to projects.' : '以下資料尚未連結至專案，請先核對提案人、文件或程式庫。'}
      {' '}<a href="https://github.com/chunyenHuang/awesome-g0v-projects/tree/master/data">{en ? 'Edit data' : '協助整理'}</a></p>
    <div className="subnav">
      {groups.map((rows, i) => <button key={i} aria-pressed={i === selected} onClick={() => setSelected(i)}>
        {labels[i]} · {rows.length.toLocaleString()}
      </button>)}
    </div>
    {groups[selected].length ? <Table key={selected} data={groups[selected]} maxHeight="60vh"/> :
      <p>{en ? 'All records in this group are linked.' : '這個分類的資料都已歸檔。'}</p>}
  </div>;
}
