const { parse } = require('csv-parse/sync');

module.exports = (csv, events = []) => {
  const values = parse(csv, { bom: true, to: 10000 });
  const headers = values.shift().slice(0, 23).map(x => x.replace(/ /g, '_'));
  for (const key of ['project', 'date', 'manpower', 'tags', 'three_brief']) {
    if (!headers.includes(key)) throw new Error('Missing proposal column ' + key);
  }

  const data = values
    .map((row, rowIndex) => {
      return headers.reduce((obj, header, index) => {
        row[index] = row[index] || '';
        if (['manpower', 'three_brief', 'tags', 'license_data'].includes(header)) {
          obj[header] = row[index]
            .replace(/[.,、，；\\/](\s+)?/g, ',')
            .split(',');
        } else {
          obj[header] = row[index];
        }
        obj.row = rowIndex + 2; // header + index
        return obj;
      }, {});
    })
    .filter(item => item.project.trim());

  // Keep stable project references even if the master sheet later adds these terms.
  const localTerms = new Set(events.map(event => event.term));
  const additions = events.flatMap(({ term, date, event_name, sheet, proposals }) =>
    proposals.map(({ sourceRow, ...proposal }) => ({
      term, date, event_name,
      row: Number(term) * 1000 + sourceRow,
      sourceUrl: sheet + '&range=A' + sourceRow,
      owner_name: '', three_brief: [], manpower: [], tags: [], license_data: [],
      ...proposal,
    })));

  return data.filter(item => !localTerms.has(item.term))
    .concat(additions)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
};
