const {test} = require('node:test');
const assert = require('node:assert/strict');

test('list search, OR within facets, AND across facets and stable original indices', async () => {
  const {selectRows, csvCell} = await import('../web/src/list.mjs');
  const rows = [
    {name:'A',tags:['台灣','開放'],repos:[1,2],source:'manual'},
    {name:'B',tags:['台灣'],repos:[1],source:'community'},
    {name:'C',tags:['民主'],repos:[],source:'manual'},
  ];
  const find = (query,filters) => selectRows(rows,['name','tags'],query,filters,'repos.length',false);
  assert.deepEqual(find('',{tags:['開放','民主'],source:['manual']}),[2,0]);
  assert.deepEqual(find('臺灣',{}),[1,0]);
  assert.deepEqual(find('Ａ', {tags:['開放']}),[0]);
  assert.equal(csvCell('=3+2'), '"\'=3+2"');
  assert.equal(csvCell('a"b'), '"a""b"');
});
