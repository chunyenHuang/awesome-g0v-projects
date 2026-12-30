const {tagKind} = require('../web/src/chipKind.mjs');
const {bylineNames} = require('../web/src/participants.mjs');
const {personUrl} = require('../web/src/identities.mjs');
const {editionLabel, proposalPath} = require('../web/src/proposals.mjs');

const masterSheet = 'https://docs.google.com/spreadsheets/d/1C9-g1pvkfqBJbfkjPB0gvfBbBxVlWYJj6tTVwaI5_x8/edit#gid=1563040282&range=A';
const values = field => [...new Set([].concat(field || []).map(v => v.trim()).filter(Boolean))];

function proposalBody(x, projects, people, {esc, link, related, projectPath, http}) {
  const edition = editionLabel(x.term, x.event_name);
  const list = '/resources/proposals/';
  const authors = bylineNames(x.owner_name).map(name => {
    const url = personUrl(name);
    return people.has(url) ? link(url,name,'proposer') : esc(name);
  });
  const keywords = values(x.three_brief);
  const tags = values(x.tags);
  const needs = values(x.manpower);
  const chips = items => items.map(s => link('/?q='+encodeURIComponent(s),s,tagKind(s))).join('');
  const field = (name,content) => content ? '<div><dt>'+name+'</dt><dd>'+content+'</dd></div>' : '';
  const info = [
    field('關鍵字',chips(keywords)),
    field('標籤',chips(tags)),
    field('Slack 頻道',esc(x.slack_channel || '')),
    field('程式授權',esc(x.license_code || '')),
    field('資料授權',esc(values(x.license_data).join('、'))),
    field('教育相關',esc(x.education_project || '')),
    field('持續維護',esc(x.continue_maintain || '')),
  ].join('');

  const resources = [];
  const seen = new Set();
  function resource(label,raw) {
    for (const line of (raw || '').split(/\r?\n/)) {
      const value = line.trim();
      if (!value || seen.has(value)) continue;
      seen.add(value);
      // Some legacy cells contain notes and several links in the same field.
      const content = value.split(/(https?:\/\/[^\s<>"']+)/i).map(part =>
        http(part) ? related(part,new URL(part).hostname+' ↗') : esc(part)).join(' ');
      resources.push('<li><strong>'+label+'</strong><span>'+content+'</span></li>');
    }
  }
  resource('影片',x.video_link);
  resource('資料文件',x.guideline);
  for (const key of ['other_document','other_document_2','other_document_3']) resource('其他文件',x[key]);
  if (http(x.facebook_)) resource('Facebook',x.facebook_);
  if (http(x.telegram)) resource('Telegram',x.telegram);
  const source = http(x.sourceUrl) ? x.sourceUrl : masterSheet+x.row;

  const connections = projects.map(p => {
    const others = p.proposals.filter(y=>y.row!==x.row);
    const history = others.map(y => '<li><small>第 '+esc(y.term || '–')+' 屆 · '+esc(y.date || '')+'</small>'+
      link(proposalPath(y.row),[y.project,y.topic].filter(Boolean).join(' · '))+'</li>');
    return '<section class="proposal-project"><h2>關聯專案</h2><h3>'+link(projectPath(p.name),p.name+' →')+'</h3>'+
      (p.description ? '<p>'+esc(p.description)+'</p>' : '')+
      (history.length ? '<h4>同專案的其他提案 · '+history.length+'</h4><ul>'+history.slice(0,3).join('')+'</ul>'+
        (history.length>3 ? '<details><summary>顯示其餘 '+(history.length-3)+' 筆</summary><ul>'+history.slice(3).join('')+'</ul></details>' : '') : '')+
      '</section>';
  }).join('');

  return `<a class="return" href="${list}">← 提案列表</a>
    <div class="intro" data-term="${esc(x.term ?? '')}" data-date="${esc(x.date || '')}" data-authors="${esc(bylineNames(x.owner_name).join('、'))}">
      <div class="byline">大松提案 · ${esc(x.date || '')}</div>
      <h1>${esc(x.project)}</h1>
      ${x.topic ? '<p><strong>主題</strong>　'+esc(x.topic)+'</p>' : ''}
      ${authors.length ? '<div class="byline"><span>提案人　'+authors.join('、')+'</span></div>' : ''}
      ${edition ? '<div class="byline">'+link(list+'?term='+encodeURIComponent(x.term),edition+' →')+'</div>' : ''}
    </div>
    <div class="story"><div>
      ${info ? '<section><h2>提案資訊</h2><dl>'+info+'</dl></section>' : ''}
      ${needs.length ? '<section class="join"><h2>當次協作需求</h2><p>'+needs.map(esc).join('、')+'</p></section>' : ''}
      <section><h2>提案資源</h2><ul class="proposal-resources">${resources.join('')}
        <li><strong>原始資料</strong><span>${related(source,(x.sourceUrl ? '活動流程與專案清單' : '大松提案列表')+' ↗')}</span></li>
      </ul></section>
    </div><aside>${connections}</aside></div>`;
}

module.exports = {proposalBody};
