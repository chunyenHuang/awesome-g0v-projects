import {translate} from './locale.mjs';
export const activityLabels = {
  hot:['近 30 天有活動','Active within 30 days'],
  normal:['31–180 天前有活動','Active 31–180 days ago'],
  low:['超過 180 天未見活動','No activity seen in 180 days'],
  unknown:['資料不足','No dated records'],
};
export function activityText(a,lang=false) {
  const tr = (zh,english)=>translate(zh,english,lang);
  const source = {proposal:tr('提案','Proposal'),repo:'GitHub',note:tr('共筆','Note')};
  return [tr(...activityLabels[a.status]),source[a.source],a.date?.slice(0,10)].filter(Boolean).join(' · ');
}
export function activity(p,now=Date.now()) {
  const dates = [['proposal',p.lastProposedDate],['repo',p.lastRepoUpdatedDate],['note',p.lastHackmdUpdatedDate]]
    .map(([source,v])=>[source,Date.parse(v)]).filter(([,t])=>t<=now).sort((a,b)=>b[1]-a[1]);
  if (!dates.length) return {status:'unknown'};
  const [source,time] = dates[0];
  const days = Math.floor((now-time)/86400000);
  return {status:days<=30?'hot':days<=180?'normal':'low',date:new Date(time).toISOString(),source};
}
