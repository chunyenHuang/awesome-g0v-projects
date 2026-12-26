const templates = new Set(['Markdown quick start guide','My first HackMD note (change me!)',
  'Collect your documents with a book','Project documentation template','Talk slides template']);
export function archiveState(row,notes) {
  if (row.projectName || row.projectNames?.length) return 'linked';
  if (!notes) return 'unassigned';
  const title = row.title?.trim();
  if (!title || title==='Untitled') return 'untitled';
  return templates.has(title)?'template':'titled';
}
