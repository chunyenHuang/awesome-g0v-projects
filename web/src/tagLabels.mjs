import {translate} from './locale.mjs';
import sdgs from '../../data/sdgs.json' with {type:'json'};

// Display labels only. Original values remain stable in filters, exports and URLs.
const english = new Map(Object.entries({
  公民參與:'Civic participation', 政府治理:'Governance', 國會與選舉:'Legislature & elections',
  法律與人權:'Law & human rights', 財政與經濟:'Public finance & economy', 勞動就業:'Labor & employment',
  環境生態:'Environment & ecology', 農業食安:'Agriculture & food safety', 城市與居住:'Cities & housing',
  交通運輸:'Transportation', 醫療健康:'Health care', 社會福利:'Social welfare',
  災害與公共安全:'Disasters & public safety', 教育學習:'Education & learning', 語言文字:'Languages & writing',
  文化歷史:'Culture & history', 媒體與資訊識讀:'Media & information literacy', 數位安全:'Digital security',
  社群協作:'Community collaboration', 開放知識:'Open knowledge', 數位技術:'Digital technology',
  國際交流:'International exchange', 設計與創作:'Design & creativity',
  開放資料:'Open data', 地圖:'Maps', 資料視覺化:'Data visualization', 資料庫:'Databases',
  查詢工具:'Lookup tools', 協作文件:'Collaborative documents', 軟體工具:'Software tools',
  應用程式:'Apps', 聊天機器人:'Chatbots', API:'API', 社群活動:'Community events', 遊戲:'Games',
  網站平台:'Web platforms', 數位典藏:'Digital archives', 待確認:'Unclassified',
  g0v基礎建設:'g0v infrastructure', 中國:'China', 事實查核:'Fact-checking', 交通:'Transport',
  人口:'Population', 人權:'Human rights', 健保:'National health insurance', 健康:'Health',
  健康與醫療:'Health & medicine', 備份:'Backups', 兒少:'Children & youth', 公共安全:'Public safety',
  公務員:'Civil servants', 公投:'Referendums', 公有地:'Public land', 公營服務:'Public services',
  公益:'Public interest', 共享:'Sharing', 剩食:'Surplus food', 動物:'Animals', 勞動:'Labor', 勞工:'Workers',
  區塊鏈:'Blockchain', 原住民:'Indigenous peoples', 國會:'Legislature', 圖鑑:'Field guides', 土地:'Land',
  地政:'Land administration', 地震:'Earthquakes', 媒體:'Media', 居住:'Housing', 工具:'Tools',
  工業:'Industry', 建築:'Architecture', 心理:'Psychology', 性別:'Gender', 性別平權:'Gender equality',
  投票:'Voting', 抗審查:'Censorship resistance', 政府採購:'Public procurement', 政府運作:'Government operations',
  政治:'Politics', 政策:'Policy', 教育:'Education', 文典:'Dictionaries', 文字:'Writing', 新住民:'New immigrants',
  新媒體:'New media', 新聞:'News', 歷史:'History', 民主參與:'Democratic participation', 民意:'Public opinion',
  氣象:'Weather', 法制與政府組織:'Legal systems & government structure', 法律:'Law', 災害:'Disasters',
  環境:'Environment', 生態:'Ecology', 生活:'Daily life', 生育:'Childbearing', 疫情:'Disease outbreaks',
  監督:'Oversight', 知識:'Knowledge', 矯正:'Corrections', 社會:'Society', 社會參與:'Social participation',
  社會議題:'Social issues', 社群:'Community', 社群媒體:'Social media', 福利:'Welfare',
  科技與工具:'Technology & tools', 空汙:'Air pollution', 紀錄:'Records', 統計:'Statistics',
  經濟:'Economy', 經濟活動:'Economic activity', 翻譯:'Translation', 能源:'Energy', 藝術:'Art',
  街友:'People experiencing homelessness', 視覺化:'Visualization', 語言:'Language', 課責:'Accountability',
  議會:'Councils', 議題:'Issues', 財政:'Public finance', 貪汙:'Corruption', 資訊戰:'Information warfare',
  轉型正義:'Transitional justice', 農業:'Agriculture', 通訊錄:'Directories', 選舉:'Elections', 都市:'Cities',
  都市計劃:'Urban planning', 醫療:'Medical care', 開放政府:'Open government', 開放文化:'Open culture',
  黑客松:'Hackathons', 人工智慧:'Artificial intelligence', 政府預算:'Government budgets',
  設計需求:'Design help', 翻譯需求:'Translation help', 文字編輯需求:'Editing help', 資料整理需求:'Data curation help',
  測試需求:'Testing help', 開發需求:'Development help', '近 30 天有活動':'Active within 30 days',
  非程式協作:'Non-coding contributions', 找參與者:'Find people',
}));

const targets = {
  '1.3':'Social protection and access to benefits', '2.1':'Access to food', '2.4':'Sustainable agriculture and food production',
  '3.6':'Reduce road deaths and injuries', '3.8':'Access to health care and coverage',
  '4.4':'Practical skills and technical education', '4.6':'Basic literacy', '4.7':'Sustainability and global citizenship education',
  '5.1':'End discrimination against women and girls', '6.1':'Safe drinking water', '6.3':'Improve water quality and reduce pollution',
  '7.3':'Energy efficiency', '8.8':'Labor rights and workplace safety', '8.7':'End forced labor and human trafficking',
  '9.1':'Reliable and resilient infrastructure', '10.2':'Social, economic and political inclusion',
  '11.1':'Adequate, affordable and safe housing', '11.2':'Safe and accessible transportation',
  '11.3':'Participatory urban planning', '11.6':'Urban air quality and environmental impact',
  '11.5':'Reduce disaster casualties and losses', '12.3':'Reduce food loss and waste', '12.5':'Waste reduction',
  '12.6':'Corporate sustainability practices and reporting', '13.3':'Climate education and public awareness',
  '14.2':'Protect marine and coastal ecosystems', '15.5':'Protect biodiversity and threatened species',
  '16.3':'Rule of law and equal access to justice', '16.5':'Reduce corruption and bribery',
  '16.6':'Effective, transparent and accountable institutions', '16.7':'Inclusive and representative decision-making',
  '16.10':'Public access to information and fundamental freedoms', '17.16':'Global multi-stakeholder partnerships',
  '17.17':'Public, private and civil society partnerships',
};
for (const goal of sdgs.goals) english.set(goal.name,goal.en);
for (const [code,name] of Object.entries(sdgs.targets)) english.set(name,targets[code]);

export function tagLabel(value,lang) {
  return translate(value,english.get(value),lang);
}
export function tagAliases(value) {
  return ['en-US','ja-JP','ko-KR'].map(lang=>tagLabel(value,lang));
}

const goalNames = new Map(sdgs.goals.map(goal=>[String(goal.id),goal.name]));
export function sdgAliases(code) {
  const goal = goalNames.get(String(code).split('.')[0]);
  return [goal,sdgs.targets[code]].filter(Boolean).flatMap(tagAliases);
}
