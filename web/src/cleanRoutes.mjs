export const lists = {
  projects:'探索專案', people:'參與者名錄', 'resources/proposals':'歷屆提案',
  'resources/notes':'共筆文件', 'resources/repositories':'程式庫', about:'關於與開放資料',
};
export const aliases = {
  developers:'/people/', info:'/about/', resources:'/resources/proposals/',
  proposals:'/resources/proposals/', cowriting:'/resources/notes/', repositories:'/resources/repositories/',
  unsolved:'/resources/notes/?archive=unassigned',
};
export const groups = {topic:'topics', format:'formats', sdg:'sdgs'};
export function categoryPath(key,id) {
  if (!Object.hasOwn(groups,key) || !id || /^(\.|\.\.)$/.test(id)) return '/projects/';
  return '/projects/'+groups[key]+'/'+encodeURIComponent(id)+'/';
}
export function listRoute(slug,query='') {
  const target = Object.hasOwn(aliases,slug) ? aliases[slug] :
    Object.hasOwn(lists,slug) ? '/'+slug+'/' : '/';
  return target+(query?(target.includes('?')?'&':'?')+query:'');
}
export function legacyRoute(hash,projectUrl) {
  if (!hash.startsWith('#/')) return null;
  const [path,query] = hash.slice(2).split(/\?(.*)/s);
  const [slug,name,section] = path.split('/');
  if (slug==='project' && name) {
    let title = name;
    try { title = decodeURIComponent(name); } catch { /* keep literal percent */ }
    const anchor = ['repos','proposals','developers','links','cowritings','connections'].includes(section) ? '#'+section : '';
    return projectUrl(title)+anchor;
  }
  return listRoute(path.replace(/\/$/,''),query);
}
export function directoryQuery(params) {
  if (params.has('q') || params.has('owner') || params.has('github')) return;
  const key = Object.keys(groups).find(k=>params.get(k));
  if (!key && params.get('browse')!=='projects' && !params.get('tag') && !params.get('status')) return;
  const path = key ? categoryPath(key,params.get(key)) : '/projects/';
  const rest = new URLSearchParams(params);
  if (key) rest.delete(key);
  rest.delete('browse');
  return path+(rest.size?'?'+rest:'');
}
