import {translate as localize} from './locale.mjs';
import {tagLabel} from './tagLabels.mjs';

// Only UI text nodes in generated pages. Keep participant names and original records intact.
const labels = new Map(Object.entries({
  坑主:'Project lead',提案人:'Proposer', 'GitHub 貢獻者':'GitHub contributor','GitHub 自我介紹':'GitHub bio',
  '依同名署名與':'Account inferred from a matching name and contributions to ', '貢獻紀錄推定帳號':'',
  其他署名:'Aliases',參與專案:'Projects',署名提案:'Proposals',貢獻程式庫:'Repositories',專案主題:'Project topics',
  參與角色:'Roles',歷年提案:'Proposals by year',參與時間軸:'Participation timeline',程式庫貢獻:'Repository contributions',
  '依專案數統計，同一專案可有多種角色。':'Projects may count toward more than one role.',
  '依專案數統計，一個專案可涵蓋多個主題。':'Projects may cover more than one topic.',
  '只計入有日期且具名的提案。':'Only dated proposals with named authors are included.',
  '依具名提案年份整理，不推測其他參與日期。':'Based on dated proposals only. Other participation dates are unknown.',
  'GitHub 記錄的提交次數，未涵蓋設計、翻譯等其他參與方式。':'GitHub commits exclude other contributions such as design and translation.',
  '依專案名單、提案署名及 GitHub 公開紀錄整理。署名可能代表個人或團隊，同名紀錄可能重疊。':'Based on project lists, proposal credits and public GitHub records. A name may refer to an individual or a team. Identical names may overlap.',
  '← 提案列表':'← Proposals',主題:'Topic',提案資訊:'Proposal details',當次協作需求:'Help requested at the event',
  提案資源:'Resources',原始資料:'Source',關聯專案:'Related project',關鍵字:'Keywords',標籤:'Tags',
  'Slack 頻道':'Slack channel',程式授權:'Code license',資料授權:'Data license',教育相關:'Education',
  持續維護:'Ongoing maintenance',影片:'Video',資料文件:'Documents',其他文件:'Other documents',
  '活動流程與專案清單 ↗':'Event schedule and projects ↗','大松提案列表 ↗':'Hackathon proposals ↗',
  跨專案合作網絡:'Cross-project network',社群合作網絡:'Collaboration network',
  '選擇參與者，查看其他參與專案。切換「依專案」可找出兩個專案的共同參與者。':'Select a person to explore their other projects, or choose By project to find shared participants.',
  '依坑主、提案人與 GitHub 貢獻紀錄整理。共同參與同一專案，可能發生在不同時期。':'Based on project leads, proposal authors and GitHub contributions. Participation may have occurred at different times.',
  '目前沒有找到本專案參與者的其他專案紀錄。':'No other projects found for these participants.',
  '目前沒有找到其他署名共同參與的專案。':'No shared projects found.',
}));
const selectors = [
  '.person .badges span','.person .bio small','.person .github-bio small','.person .numbers div',
  '.person .panels h2','.person section>small','.person .bar>div:first-child','.person summary','.person .source',
  '.proposal .return','.proposal .byline','.proposal .byline span','.proposal dt','.proposal h2','.proposal h4',
  '.proposal strong','.proposal summary','.proposal-project li small','.proposal-resources li:last-child a',
  '.network>h2','.network>small',
];

function translate(text,lang) {
  if (!lang || lang==='zh-TW') return text;
  const label = en=>localize('',en,lang);
  const key = text.trim();
  if (labels.has(key)) return text.replace(key,label(labels.get(key)));
  return text.replace(/^其他 (\d+) 筆$/,label('Show $1 more'))
    .replace(/^(\d+) 年 · (\d+) 個專案$/,label('$1 · Projects: $2'))
    .replace(/^同專案的其他提案 · /,label('Other proposals for this project · '))
    .replace(/^顯示其餘 (\d+) 筆$/,label('Show $1 more'))
    .replace(/^大松提案 · /,label('Hackathon proposal · '))
    .replace(/^第 (.+?) 屆 · /,label('Edition $1 · '))
    .replace(/^其他署名　/,label('Aliases · '));
}

export function staticRenderer(document) {
  const entries = [];
  for (const element of document.querySelectorAll(selectors.join(','))) {
    for (const node of element.childNodes) {
      if (node.nodeType!==3) continue;
      const original = node.data;
      entries.push([node,lang=>translate(original,lang)]);
    }
  }
  for (const element of document.querySelectorAll('.person a[href^="/projects/topics/"],.proposal dl a[href^="/?q="]')) {
    const original = element.textContent;
    entries.push([element,lang=>tagLabel(original,lang)]);
  }
  for (const element of document.querySelectorAll('[data-english]')) {
    const original = element.textContent;
    entries.push([element,lang=>({'ja-JP':element.dataset.ja,'ko-KR':element.dataset.ko,'en-US':element.dataset.english})[lang] || original]);
  }
  const apply = lang=>{
    for (const [node,render] of entries) node.textContent = render(lang);
    const network = document.querySelector('.network[aria-label]');
    if (network) network.setAttribute('aria-label',network.querySelector('h2').textContent);
  };
  return apply;
}

export function bindStaticLabels(i18n) {
  if (document.documentElement?.dataset?.prerendered) return;
  const apply = staticRenderer(document);
  i18n.on('languageChanged',apply);
  apply(i18n.language);
}
