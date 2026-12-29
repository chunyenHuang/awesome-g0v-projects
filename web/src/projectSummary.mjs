import {tagLabel} from './tagLabels.mjs';

export function projectSummary(name,topics,count,lang) {
  const tags = topics.slice(0,3).map(t=>tagLabel(t,lang));
  switch (lang) {
    case 'en-US': return name+' is a g0v civic tech project'+(tags.length?' covering '+tags.join(', '):'')+'.'+
      (count?' The directory lists '+count+(count===1?' proposal.':' proposals.'):'');
    case 'ja-JP': return '「'+name+'」は'+(tags.length?tags.join('、')+'に取り組む':'')+' g0v のシビックテックプロジェクトです。'+
      (count?'提案を '+count+' 件収録しています。':'');
    case 'ko-KR': return '「'+name+'」'+(tags.length?' · '+tags.join(', ')+' 분야의':' ·')+' g0v 시빅테크 프로젝트입니다.'+
      (count?' 제안 '+count+'건이 등록되어 있습니다.':'');
    default: return '';
  }
}
