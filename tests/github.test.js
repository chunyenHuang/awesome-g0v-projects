const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getRepos } = require('../functions/process/helper');

test('refresh reuses unchanged public repo details and never republishes prior associations', async () => {
  const repo = { full_name: 'g0v/demo', owner: { login: 'g0v' }, size: 1, pushed_at: '2026-01-01' };
  const old = { ...repo, languages: ['Go'], contributors: [], projectName: 'Old' };
  const api = {
    paginate: async () => [repo],
    rest: {
      repos: { get: async () => { throw Object.assign(new Error('secret'), { status: 404 }); } },
    },
  };
  const { repos, logs } = await getRepos([{ github_repos: 'gone/repo' }], api, [old]);
  assert.equal(repos[0].languagePrimary, 'Go');
  assert.equal(repos[0].projectName, undefined);
  assert.doesNotMatch(JSON.stringify(logs), /secret/);
  api.rest.repos.get = async () => { throw new Error('offline'); };
  await assert.rejects(getRepos([{ github_repos: 'gone/repo' }], api), /offline/);
});
