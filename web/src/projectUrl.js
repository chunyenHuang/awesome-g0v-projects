import paths from 'virtual:project-paths';
export function projectUrl(name) {
  return Object.hasOwn(paths,name) ? paths[name] : '/#/?q=' + encodeURIComponent(name);
}
