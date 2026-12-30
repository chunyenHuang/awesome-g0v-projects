import taxonomy from '../../data/taxonomy.json' with {type:'json'};

// Match the stored label exactly. An alias in a project description is not a category.
export function tagKind(value) {
  if (Object.hasOwn(taxonomy.topics,value)) return 'topic';
  if (Object.hasOwn(taxonomy.formats,value)) return 'format';
  return 'tag';
}

export function filterKind(field,value) {
  if (field==='tags' || field==='keywords' || field==='three_brief') return tagKind(value);
  if (field==='owners' || (field==='roles' && value==='owner')) return 'owner';
  if (field==='owner_name' || field==='roles') return 'tag';
}
