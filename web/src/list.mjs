import {translate,languages} from './locale.mjs';
import {tagAliases} from './tagLabels.mjs';
const roles = {owner:['坑主','Project lead'],proposer:['提案人','Proposer'],github:['GitHub 貢獻者','GitHub contributor']};
const roleNames = Object.fromEntries(Object.entries(roles).map(([key,args])=>
  [key,Object.keys(languages).map(lang=>translate(...args,lang)).join(' ')]));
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
      const text = normalize(fields.map(key => {
        const parts = values(readField(row,key));
        if (key==='roles') return parts.flatMap(r=>[r,roleNames[r]]).join(' ');
        return (key==='tags' ? parts.concat(parts.flatMap(tagAliases)) : parts).join(' ');
      }).join(' '));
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
