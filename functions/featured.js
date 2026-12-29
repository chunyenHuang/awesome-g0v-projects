const {createHash} = require('node:crypto');

const clean = text => String(text || '').replace(/\s+/g,' ').trim();
function excerpt(text,limit) {
  const letters = Array.from(clean(text));
  return letters.length > limit ? letters.slice(0,limit).join('')+'…' : letters.join('');
}

function candidate(p,now,day) {
  const proposals = [...p.proposals].sort((a,b)=>b.row-a.row);
  const brief = proposals.find(x=>x.three_brief?.length)?.three_brief.map(clean).filter(Boolean).join('、');
  const summary = [p.description,brief,...p.repos.map(r=>r.description)]
    .map(clean).find(s=>s && s!==p.name && !/^https?:\/\//i.test(s));
  const request = proposals.find(x=>{
    const age = now-Date.parse(x.date);
    return age>=0 && age<=180*86400000 && x.manpower?.some(usefulNeed);
  });
  return {
    p, summary:excerpt(summary,85),
    need:request && excerpt(request.manpower.filter(usefulNeed).slice(0,2).join('、'),45),
    date:request?.date,
    order:createHash('sha256').update(day+'\n'+p.name).digest('hex'),
  };
}
function usefulNeed(value) {
  const text = clean(value);
  return text && !/^(?:無|沒有|不限|待確認|無需求|nobody|none|n\/a|[-－]+)$/i.test(text) && !/^https?:/i.test(text);
}

// Daily ordering is stable across rebuilds. Keep each project in just one batch.
function featuredProjects(projects,now,manual=[]) {
  const day = new Date(now+8*3600000).toISOString().slice(0,10);
  const pool = projects.map(p=>candidate(p,now,day)).sort((a,b)=>a.order.localeCompare(b.order));
  const pinned = [...new Set(manual)].map(name=>pool.find(c=>c.p.name===name)).filter(Boolean);
  const used = new Set(pinned.map(c=>c.p.name));
  const eligible = pool.filter(({p,summary,need})=>p.topics.length && (summary || need));
  const active = eligible.filter(c=>!c.need && c.p.status==='hot');
  const help = eligible.filter(c=>c.need);
  const explore = eligible.filter(({p,summary,need})=>!need && summary &&
    (clean(p.description) || (p.proposals.length && (p.repos.length || p.hackmds?.length))))
    .sort((a,b)=>Number(b.p.status!=='hot')-Number(a.p.status!=='hot'));
  const batches = [];
  for (let i=0;i<Math.max(10,pinned.length);i++) {
    const cards = [];
    const topics = new Set();
    function add(c,reason) {
      const {p,summary,need,date} = c;
      used.add(p.name);
      p.topics.forEach(t=>topics.add(t));
      cards.push({name:p.name,reason,summary,topic:p.topics[0],format:p.formats[0],activity:p.activity,
        ...(reason==='help'?{need,date}:{})});
    }
    function take(list,reason) {
      const available = list.filter(c=>!used.has(c.p.name));
      const choice = available.find(c=>c.p.topics.every(t=>!topics.has(t))) ||
        available.find(c=>!topics.has(c.p.topics[0])) || available[0];
      if (choice) add(choice,reason);
    }
    if (pinned[i]) add(pinned[i],'manual');
    take(help,'help');
    take(active,'active');
    while (cards.length<3) {
      const before = cards.length;
      take(explore,'discover');
      if (cards.length===before) break;
    }
    if (!cards.length) break;
    batches.push(cards);
  }
  return batches;
}
module.exports = {featuredProjects};
