const {languages,translate} = require('../web/src/locale.mjs');
const fs = require('node:fs');
const path = require('node:path');

const actions = 'https://github.com/chunyenHuang/awesome-g0v-projects/actions';
const workflow = actions + '/workflows/publish.yml';
const events = {
  push:['程式碼推送','Push'],
  schedule:['定時更新','Scheduled'],
  workflow_dispatch:['手動更新','Manual'],
};

function publication(root, env=process.env) {
  const logs = path.join(root,'data/logs.json');
  const updated = fs.existsSync(logs) && JSON.parse(fs.readFileSync(logs)).updatedAt;
  const date = updated && new Date(updated);
  const time = date && Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('sv-SE',{
    timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',
  }).format(date) : '';
  const run = env.GITHUB_ACTIONS==='true' && Object.hasOwn(events,env.GITHUB_EVENT_NAME) &&
    /^\d+$/.test(env.GITHUB_RUN_ID) ? env.GITHUB_RUN_ID : '';
  const target = 'target="_blank" rel="noopener noreferrer"';
  return Object.keys(languages).map(lang=>{
    const tr = (zh,english)=>translate(zh,english,lang);
    const trigger = run ? tr(...events[env.GITHUB_EVENT_NAME]) : tr('本機預覽','Local preview');
    const current = run ? `<a href="${actions}/runs/${run}" ${target}>${trigger} ↗</a>` : trigger;
    return `<div class="publication">
      <div><strong>${tr('更新排程','Refresh schedule')}</strong>${tr('每天凌晨 03:00（台灣時間）','Daily at 03:00 Taipei time')}</div>
      ${time ? `<div><strong>${tr('資料更新','Data updated')}</strong><time datetime="${date.toISOString()}">${time} UTC+8</time></div>` : ''}
      <div><strong>${tr('本次建置','This build')}</strong>${current}</div>
      <a class="workflow" href="${workflow}" ${target}>GitHub Actions ${tr('執行紀錄','history')} ↗</a>
    </div>`;
  });
}
module.exports = {publication};
