// The source row is the stable key used by projects.csv, including event-sheet imports.
export function proposalPath(row) {
  if (!Number.isSafeInteger(row) || row < 1) throw new Error('Invalid proposal row: ' + row);
  return '/proposals/' + row + '.html';
}

export function editionLabel(term, eventName) {
  const title = eventName?.replace(/^(?:g0v\s+)?hackath\d+n\s*[|｜]?\s*/i,'').trim();
  return [term, title].filter(value => value != null && value !== '').join(' · ');
}
