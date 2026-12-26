const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { writeData } = require('../functions/process');
const { generate, projectPath } = require('../functions/pages');

test('build connects proposals, short note IDs and explicit tags without propagating generic tags', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'g0v-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, 'data');
  const name = 'Cofacts 真的假的';
  const projects = [{ name, g0v_db_rows: '2', github_repos: 'g0v/DEMO', owners: 'Alice',
    tags: '測試', description: '</script><script>alert(1)</script>' }];
  const sources = {
    projects, tags: [{}], owners: [{}],
    db: [{ project: 'Cofacts', row: 2, guideline: 'https://g0v.hackmd.io/s/short',
      three_brief: [], manpower: ['設計'], tags: [] }],
    posts: [{ id:'a', shortId:'short', tags:['hackpad'] }, { id:'b', tags:['hackpad'] },
      { id:'c', title:'例會', tags:['CoFacts'] }],
    repos: [{ full_name: 'g0v/demo', html_url: 'https://github.com/g0v/demo',
      contributors: [{ login:'dev', type:'User', html_url:'https://github.com/dev' }] }],
    logs: [],
  };
  assert.throws(() => writeData(dir, { ...sources, db: [] }), /Empty/);
  writeData(dir, sources);
  assert.equal(projects[0].repos.length, 1);
  assert.deepEqual(projects[0].hackmds.map(h => h.id).sort(), ['a','c']);
  assert.equal(fs.existsSync(path.join(dir,'issues.json')),false);
  generate(root,{dev:{bio:'<script>alert(1)</script>',avatarUrl:'https://avatars.githubusercontent.com/u/1'}});
  const read = file => fs.readFileSync(path.join(root,file),'utf8');
  const html = read(projectPath(name));
  assert.doesNotMatch(html, /<script>alert/);
  assert.match(html, /設計/);
  assert.ok(read('sitemap.xml').includes(projectPath(name)));
  assert.ok(read('projects/index.html').includes(projectPath(name)));
  const { search, makeIndex } = await import('../web/src/search.mjs');
  const index = makeIndex(JSON.parse(read('data/search.json')));
  const participants = JSON.parse(read('data/participants.json'));
  assert.equal(participants.length,2);
  for (const person of participants) {
    assert.match(person.url,/^\/people\/[a-z0-9-]+\.html$/);
    const profile = read(person.url);
    assert.ok(profile.includes('src="'+person.avatar.src+'"'));
    assert.match(read(person.avatar.fallback),/^<svg /);
    if (!person.github) assert.equal(person.avatar.src,person.avatar.fallback);
    assert.ok(profile.includes(projectPath(name)));
    assert.ok(profile.includes('參與角色'));
    assert.ok(read('sitemap.xml').includes(person.url));
    assert.ok(index.some(row => row.kind === 4 && row.url === person.url));
    const identity = profile.split('<article class="identity">')[1].split('</article>')[0];
    const network = JSON.parse(profile.match(/id="connections-data" type="application\/json">(.+?)<\/script>/)[1]);
    assert.equal(network.people[0].url,participants.find(p=>p.url!==person.url).url);
    assert.equal(network.projects[0].url,projectPath(name));
    if (person.name === 'Alice') {
      assert.ok(html.includes(person.url));
      assert.doesNotMatch(identity,/GitHub 自我介紹|avatars.githubuser/);
    } else {
      assert.match(identity,/avatars.githubuser/);
      assert.match(profile,/&lt;script&gt;alert/);
      assert.doesNotMatch(profile,/<script>alert/);
    }
  }
  assert.equal(new Set(index.map(x => x.kind)).size, 5);
  assert.equal(search(index, 'ＣＯＦＡＣＴＳ 設計')[0].title, name);
  assert.equal(search(index, 'missing').length, 0);
});

test('canonical project URLs are independent of row order and safe for names with slashes', () => {
  assert.equal(projectPath('珊瑚體檢十年數據怎麼看'), '/projects/dfba583233c5680e.html');
  assert.match(projectPath('a/b?#'), /^\/projects\/[a-f0-9]{16}\.html$/);
});
