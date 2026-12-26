// Person URLs already reflect confirmed aliases. Never join people by display name.
function participantNode(p) {
  return {
    name:p.name,url:p.url,photo:p.avatar.src,
    aliases:[...new Set([...p.aliases,p.github])].filter(n=>n && n!==p.name),
    shared:[],
  };
}
function rankedPeople(nodes) {
  return nodes.sort((a,b)=>b.shared.length-a.shared.length || a.name.localeCompare(b.name,'zh-TW'));
}
function projectNetworkIndex(people,projectPath) {
  const byProject = new Map();
  for (const p of people) for (const title of new Set(p.projects)) {
    if (!byProject.has(title)) byProject.set(title,[]);
    byProject.get(title).push(p);
  }
  return title=>{
    const ids = new Map(), projects = [];
    const participants = (byProject.get(title) || []).map(p=>{
      const node = participantNode(p);
      for (const other of new Set(p.projects)) {
        if (other===title) continue;
        if (!ids.has(other)) {
          ids.set(other,projects.length);
          projects.push({name:other,url:projectPath(other)});
        }
        node.shared.push(ids.get(other));
      }
      return node;
    });
    return {project:title,projects,people:rankedPeople(participants)};
  };
}

function networkIndex(people, projectPath) {
  const members = new Map();
  for (const person of people) {
    for (const title of new Set(person.projects)) {
      if (!members.has(title)) members.set(title,[]);
      members.get(title).push(person);
    }
  }
  return function networkFor(person) {
    const peers = new Map(), projects = [];
    for (const title of new Set(person.projects)) {
      const others = members.get(title).filter(p=>p.url !== person.url);
      if (!others.length) continue;
      const id = projects.push({name:title,url:projectPath(title)})-1;
      for (const p of others) {
        if (!peers.has(p.url)) peers.set(p.url,participantNode(p));
        peers.get(p.url).shared.push(id);
      }
    }
    return {projects,people:rankedPeople([...peers.values()])};
  };
}

function networkSection(graph,related) {
  const {people,projects,project} = graph;
  const heading = project ? '跨專案合作網絡' : '社群合作網絡';
  const caption = project ? '選擇參與者，查看其他參與專案。切換「依專案」可找出兩個專案的共同參與者。' :
    '依坑主、提案人與 GitHub 貢獻紀錄整理。共同參與同一專案，可能發生在不同時期。';
  if (!projects.length) {
    const message = project ? '目前沒有找到本專案參與者的其他專案紀錄。' : '目前沒有找到其他署名共同參與的專案。';
    return `<section class="network empty" id="connections"><h2>${heading}</h2><small>${message}</small></section>`;
  }
  const fallback = people.slice(0,5).map(p=>`<li>${related(p.url,p.name)}<span>${p.shared.length} 個${project?'其他':'共同'}專案</span></li>`).join('');
  return `<section class="network" aria-label="${heading}">
    <h2>${heading}</h2>
    <small>${caption}</small>
    <div id="connections"><ul>${fallback}</ul></div>
    <script id="connections-data" type="application/json">${JSON.stringify(graph).replaceAll('<','\\u003c')}</script>
    <script defer src="/network.js"></script>
  </section>`;
}
module.exports = {networkIndex,projectNetworkIndex,networkSection};
