const { parse } = require('csv-parse/sync');

module.exports = (csv) => {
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
    .filter(item => item.project.trim())
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  return data;
};
