import { personFor, personUrl } from './identities.mjs';

// Preserve spelling. Only explicit mappings can join a name to a GitHub account.
export function bylineNames(text) {
  const cleaned = (text || '').replace(/^\[FtO\]\s*/i,'')
    .replace(/[(（]\s*line\s*帳號[^)）]*[)）]/ig,'');
  const names = cleaned.split(/[,，、&＆+]|\s+and\s+|\/(?![^()]*\))/i)
    .map(v => v.trim()).filter(v => v && !/^(unknown|g0v|沒有人|匿名|不明|無|\?+|AI Literacy AI 素養交流聚會)$/i.test(v)
      && !/\S@\S|https?:/i.test(v));
  return [...new Set(names)];
}

export function projectParticipants(project) {
  const owners = [...new Set(project.owners.flatMap(bylineNames))];
  const proposers = [...new Set(project.proposals.flatMap(p => bylineNames(p.owner_name)))];
  const contributors = [...new Set(project.repos.flatMap(r => r.contributors)
    .filter(u => u.type === 'User' && u.login).map(u => u.login.toLowerCase()))];
  return { owners, proposers, contributors };
}

export function participantDirectory(projects, repos) {
  const people = new Map();
  function add(owner, github, role, project) {
    const identity = personFor(owner,github);
    const key = identity ? 'mapped:' + identity.github : owner ? 'owner:' + owner : 'github:' + github.toLowerCase();
    if (!people.has(key)) people.set(key,{
      name:identity?.owners[0] || owner || github,
      aliases:identity?.owners.slice(1) || [],
      github:identity?.github || github || '',
      url:personUrl(owner,github),
      roles:new Set(), projects:new Set(), repos:new Set(), contributions:0,
    });
    const item = people.get(key);
    item.roles.add(role);
    if (project) item.projects.add(project);
    return item;
  }
  for (const p of projects) {
    const {owners,proposers} = projectParticipants(p);
    for (const name of owners) add(name,null,'owner',p.name);
    for (const name of proposers) add(name,null,'proposer',p.name);
  }
  const projectsByRepo = new Map();
  for (const p of projects) for (const r of p.repos) {
    if (!projectsByRepo.has(r.full_name)) projectsByRepo.set(r.full_name,[]);
    projectsByRepo.get(r.full_name).push(p.name);
  }
  for (const repo of repos) {
    const names = projectsByRepo.get(repo.full_name) || [];
    if (repo.fork && !names.length) continue;
    for (const u of repo.contributors) {
      if (!u.login || u.type !== 'User') continue;
      const item = add(null,u.login,'github');
      for (const name of names) item.projects.add(name);
      if (item.repos.has(repo.full_name)) continue;
      item.repos.add(repo.full_name);
      item.contributions += u.contributions || 0;
    }
  }
  return [...people.values()].map(p => ({...p,roles:[...p.roles],projects:[...p.projects],repos:[...p.repos]}))
    .sort((a,b) => b.projects.length-a.projects.length || b.repos.length-a.repos.length || a.name.localeCompare(b.name,'zh-TW'));
}
