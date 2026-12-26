export const readField = (row, field) => field.split('.').reduce((x,k) => x?.[k], row);
export const values = value => (Array.isArray(value) ? value : [value])
  .map(v => String(v?.name ?? v ?? '').trim()).filter(Boolean);
const normalize = s => s.normalize('NFKC').toLowerCase().replaceAll('臺','台');
const collator = new Intl.Collator('zh-TW',{numeric:true,sensitivity:'base'});

export function selectRows(data, fields, query, filters, sort, descending) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const rules = Object.entries(filters).filter(([,v]) => v.length);
  const indices = [];
  data.forEach((row,i) => {
    if (!rules.every(([key,selected]) => values(readField(row,key)).some(x => selected.includes(x)))) return;
    if (terms.length) {
      const text = normalize(fields.map(key => values(readField(row,key)).join(' ')).join(' '));
      if (!terms.every(term => text.includes(term))) return;
    }
    indices.push(i);
  });
  if (sort) indices.sort((a,b) => {
    const x = readField(data[a],sort), y = readField(data[b],sort);
    if (x == null || y == null) return Number(x == null) - Number(y == null);
    return (descending ? -1 : 1) * collator.compare(String(x),String(y));
  });
  return indices;
}

export function csvCell(value) {
  const text = values(value).join('、').replaceAll('"','""');
  return '"' + (/^[=+@-]/.test(text) ? "'" : '') + text + '"';
}
