// Deterministic query expansion. Preserve unfamiliar terms as literal constraints.
const subjects = [
  ['事實查核',/查證(?:假訊息|謠言)|假訊息|查核事實|事實查核|謠言|假新聞/g,/事實查核|查證|假訊息|謠言|假新聞|cofacts/],
  ['環境生態',/環境污染|環境保護|環保|環境生態|生態保育/g,/環境生態|污染|環保|環境保護/],
  ['開放資料',/開放資料|開放數據|open data/g,/開放資料|開放數據|open data/],
  ['教育學習',/教育學習|教育|教學/g,/教育學習|教育|教學/],
  ['人工智慧',/人工智慧|人工智能|\bai\b/g,/人工智[慧能]|\b(?:ai|llm|chatgpt|gpt)\b|生成式模型/],
  ['政府預算',/追蹤政府預算|政府預算|預算監督/g,/預算|政府支出/],
  ['交通運輸',/公共運輸|交通運輸|交通安全|交通/g,/交通|運輸|行人安全/],
  ['醫療健康',/醫療健康|醫療|健康照護/g,/醫療|照護|醫院/],
];
const skills = [
  ['設計',/設計|美編|\b(?:ui|ux)\b/g,/設計|美編|\b(?:ui|ux|designer|design)\b|插畫/],
  ['翻譯',/翻譯|口譯/g,/翻譯|口譯|譯者|英文|translation/],
  ['文字編輯',/文案|編輯|寫作/g,/文案|編輯|寫作|撰稿|文字/],
  ['資料整理',/整理資料|資料整理|找資料/g,/整理|找資料|資料搜集|資料蒐集|查證|標註/],
  ['測試',/測試/g,/測試|試用|tester/],
  ['開發',/寫程式|開發|程式設計/g,/開發|工程師|程式|前端|後端|developer/],
];
export function interpret(input) {
  const examples = {
    'デザインができます':'我會設計','디자인을 할 수 있어요':'我會設計',
    'ファクトチェック':'查證謠言','팩트체크':'查證謠言',
    '最近活動したプロジェクト':'最近活躍的專案','최근 활동한 프로젝트':'最近活躍的專案',
    'i can design':'我會設計','fact-checking':'查證謠言','recently active projects':'最近活躍的專案'};
  const example = input.trim().toLowerCase();
  if (Object.hasOwn(examples,example)) input = examples[example];
  let text = input.normalize('NFKC').trim().toLowerCase();
  if (/不會設計|不想設計|不需要設計|不會翻譯/.test(text)) return null;
  const people = /(?:哪些人|找.*(?:的人|夥伴|參與者|貢獻者)|誰在)/.test(text);
  const recent = /最近|近期|活躍|還在運作|近30天/.test(text);
  const nonCode = /(?:不會|不懂|不能|不想|無需|不用)(?:寫)?(?:程式|編碼|coding)/.test(text);
  const request = /我可以|我能|我會|擅長|我想|想找|想幫|想做|我關心|想參與|可以幫|適合我|有哪些|幫忙|誰在|需要|參與的專案|不會寫/.test(text);
  if (!people && !recent && !request && !nonCode && !/^(查證謠言|查證假訊息|假訊息|謠言|假新聞|環保|開放數據|追蹤政府預算|政府預算|人工智慧)$/.test(text)) return null;
  text = text.replace(/(?:不會|不懂|不能|不想|無需|不用)(?:寫)?(?:程式|編碼|coding)|最近|近期|活躍|還在運作|近30天/g,' ');
  const groups = [], requested = [];
  for (const item of subjects) if (text.search(item[1])>=0) {
    groups.push(item);
    text = text.replace(item[1],' ');
  }
  if (!people) for (const item of skills) if (text.search(item[1])>=0) {
    requested.push(item);
    text = text.replace(item[1],' ');
  }
  text = text.replace(/我可以|我能|我會|我想找|我想要|我想|我關心|擅長|想找|想做|想幫忙|想參與|有哪些人|哪些人|有哪些|有什麼|可以幫忙|可以參與|幫忙|適合我|適合|曾經|做過|誰在|參與者|貢獻者|夥伴|的人|專案|項目|參與|還有|需要|正在|幫我|請問|[，、。？！,?!]|(?:^|\s)(?:但|和|與|或|的|有|做|找|想|在|跟|可以|能|嗎|了|是|我要|我|要)(?=\s|$)/g,' ');
  const terms = text.trim().split(/\s+/).filter(v=>v && !/^(我|找|做|想|有|但|的|和|與|可以|能|嗎|了|要|幫|但我|我可以|是|在|人|幫忙)$/.test(v));
  if (!recent && !nonCode && !groups.length && !requested.length && !terms.length) return null;
  const reasons = [...groups.map(g=>g[0]),...requested.map(g=>g[0]+'需求'),...terms];
  if (recent) reasons.push('近 30 天有活動');
  if (nonCode) reasons.push('非程式協作');
  if (people) reasons.push('找參與者');
  return {people,recent,nonCode,groups,requested,terms,reasons};
}

export function matchProject(row,intent) {
  const a = row.facets?.activity;
  if (!a || (intent.recent && a.status!=='hot')) return;
  const content = row.name+' '+row.detail.normalize('NFKC').replaceAll('臺','台').toLowerCase().replace(/#[a-z0-9_-]+/g,'')+' '+row.facets.topics.join(' ');
  if (!intent.groups.every(g=>g[2].test(content)) || !intent.terms.every(t=>content.includes(t))) return;
  const needs = (row.facets.needs || []).flatMap(n=>String(n).split(/[\n、，,]/)).map(n=>n.trim()).filter(Boolean);
  if (intent.nonCode && intent.requested.some(g=>g[0]==='開發')) return;
  const evidence = intent.requested.map(g=>needs.find(n=>g[2].test(n.toLowerCase())));
  if (evidence.some(v=>!v)) return;
  if (intent.nonCode && !intent.requested.length) {
    const other = needs.find(n=>skills.slice(0,-1).some(g=>g[2].test(n.toLowerCase())) || /查核|一般民眾|志工|行銷|社群|任何人/.test(n));
    if (!other) return;
    evidence.push(other);
  }
  return [...new Set(evidence)].join('、');
}
