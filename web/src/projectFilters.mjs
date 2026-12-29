import {categoryPath, groups} from './cleanRoutes.mjs';

const categories = Object.keys(groups);
const keys = [...categories, 'tag'];

export function projectSelections({pathname, search}) {
  const params = new URLSearchParams(search);
  const [, , group, value] = pathname.split('/');
  const selected = {};
  for (const key of keys) {
    const values = params.getAll(key).filter(Boolean);
    if (groups[key] === group && value) values.unshift(decodeURIComponent(value));
    selected[key] = [...new Set(values)];
  }
  return selected;
}

// Keep the first category in its existing shareable path and repeat query keys for additional choices.
export function projectFilterUrl(selected, search) {
  const params = new URLSearchParams(search);
  params.delete('browse');
  const first = categories.find(key => selected[key]?.length);
  for (const key of keys) {
    params.delete(key);
    for (const value of (selected[key] || []).slice(key === first ? 1 : 0)) params.append(key, value);
  }
  const path = first ? categoryPath(first, selected[first][0]) : '/projects/';
  return path + (params.size ? '?' + params : '');
}

export function toggleSelection(selected, key, id) {
  const values = selected[key];
  if (key !== 'sdg') return values.includes(id) ? values.filter(v => v !== id) : [...values, id];
  const goal = id.split('.')[0];
  const other = values.filter(v => v.split('.')[0] !== goal);
  if (id === goal) return other.length === values.length ? [...values, goal] : other;
  // A target narrows its own goal. Removing its last target restores the whole goal.
  if (!values.includes(id)) return [...values.filter(v => v !== goal), id];
  const remaining = values.filter(v => v !== id);
  return remaining.length === other.length ? [...remaining, goal] : remaining;
}

export function filterProjects(projects, selected, facets = row => row) {
  const counts = {topic:new Map(), format:new Map(), sdg:new Map()};
  const rows = [];
  const groupsToCount = selected.status ? [...categories, 'status'] : categories;
  if (selected.status) counts.status = new Map();
  for (const row of projects) {
    const project = facets(row);
    if (selected.tag.length && !selected.tag.some(tag => project.tags.includes(tag))) continue;
    const fields = {
      topic:new Set(project.topics),
      format:new Set(project.formats),
      sdg:new Set(project.sdgs.flatMap(id => [id, id.split('.')[0]])),
    };
    if (selected.status) fields.status = new Set(project.activity ? [project.activity.status] : []);
    const missed = groupsToCount.filter(key => selected[key].length && !selected[key].some(id => fields[key].has(id)));
    if (missed.length > 1) continue;
    if (!missed.length) rows.push(row);
    // Counts include the other groups' conditions so alternatives within a group remain selectable.
    for (const key of missed.length ? missed : groupsToCount) {
      for (const id of fields[key]) counts[key].set(id, (counts[key].get(id) || 0) + 1);
    }
  }
  return {rows, counts};
}
