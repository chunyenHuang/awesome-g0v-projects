const { Octokit } = require('@octokit/rest');
const { setTimeout: sleep } = require('node:timers/promises');
const { fixJSONString } = require('../utils');

function createClient(auth) {
  const client = new Octokit({ auth, request: { timeout: 30000 } });
  // A cold cache can need more than one hourly quota with GITHUB_TOKEN.
  client.hook.wrap('request', async (request, options) => {
    for (let attempt = 0; ; attempt++) {
      try {
        return await request(options);
      } catch (error) {
        const headers = error.response?.headers || {};
        const exhausted = headers['x-ratelimit-remaining'] === '0';
        const limited = error.status === 429 || (error.status === 403 &&
          (exhausted || headers['retry-after'] || /rate limit/i.test(error.message)));
        if (attempt >= 3 || (!limited && !(error.status >= 500))) throw error;
        const reset = exhausted && Number(headers['x-ratelimit-reset']) - Date.now() / 1000;
        const delay = Math.max(reset || 0, Number(headers['retry-after']) || 0, limited ? 60 : 2 ** attempt);
        console.log('Retrying GitHub request in', Math.ceil(delay), 'seconds');
        await sleep((delay + 1) * 1000);
      }
    }
  });
  return client;
}

async function getRepos(projects, client, cache = []) {
  const logs = [];
  const repos = [];
  const previous = new Map(cache.map(repo => [repo.full_name, repo]));
  const { repos: api } = client.rest;
  const records = await client.paginate(api.listForOrg, { org: 'g0v', type: 'public', per_page: 100 });
  if (!records.length) throw new Error('No g0v repositories');
  const names = new Set(projects.flatMap(p => p.github_repos.split(',')).filter(Boolean));
  for (const name of names) {
    if (name.toLowerCase().startsWith('g0v/')) continue;
    if (!/^[\w.-]+\/[\w.-]+$/.test(name)) throw new Error('Invalid repo name ' + name);
    const [owner, repo] = name.split('/');
    try {
      const { data } = await api.get({ owner, repo });
      if (!data.private && !data.fork) records.push(data);
    } catch (error) {
      if (![404, 410, 451].includes(error.status)) throw error;
      logs.push('Unavailable: ' + name);
    }
  }

  for (const repo of new Map(records.map(r => [r.full_name, r])).values()) {
    const saved = previous.get(repo.full_name);
    if (saved && saved.pushed_at === repo.pushed_at && saved.default_branch === repo.default_branch) {
      const { contributors, languages, languagePrimary, languageSecondary, g0vJsonUrl, g0vJson } = saved;
      repos.push(formatRepo(repo, contributors, languages, g0vJsonUrl, g0vJson, languagePrimary, languageSecondary));
      continue;
    }
    const [owner, name] = repo.full_name.split('/');
    const params = { owner, repo: name };
    let contributors = [];
    let languages = [];
    let g0vJsonUrl = null;
    let g0vJson = {};
    if (repo.size) {
      try {
        const users = await client.paginate(api.listContributors, { ...params, anon: true, per_page: 100 });
        contributors = users.map(({ login, avatar_url, html_url, site_admin, contributions, type }) =>
          ({ login, avatar_url, html_url, site_admin, contributions, type }));
        if (repo.language) languages = Object.keys((await api.listLanguages(params)).data);
      } catch (error) {
        if (![404, 409, 422, 451].includes(error.status)) throw error;
        logs.push('Unavailable details: ' + repo.full_name);
      }
      const url = `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/g0v.json`;
      const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (response.ok) {
        const { data, error } = fixJSONString(await response.text());
        if (error) logs.push('Invalid JSON: ' + url);
        g0vJson = data || {};
        g0vJsonUrl = url;
      } else if (![404, 451].includes(response.status)) {
        throw new Error('Cannot load ' + url + ' HTTP ' + response.status);
      }
    }
    repos.push(formatRepo(repo, contributors, languages, g0vJsonUrl, g0vJson));
  }

  logs.push(`${repos.length} repos`);
  return { repos, logs };
}

module.exports = { getRepos, createClient };

function formatRepo(repo, contributors, languages, g0vJsonUrl, g0vJson,
  languagePrimary = languages[0], languageSecondary = languages[1]) {
  // only keep necessary data
  return {
    name: repo.name,
    full_name: repo.full_name,
    owner: {
      login: repo.owner.login,
      type: repo.owner.type,
      avatar_url: repo.owner.avatar_url,
      html_url: repo.owner.html_url,
      site_admin: repo.owner.site_admin,
    },
    size: repo.size,
    html_url: repo.html_url,
    description: repo.description,
    created_at: repo.created_at,
    updated_at: repo.updated_at,
    pushed_at: repo.pushed_at,
    homepage: repo.homepage,
    language: repo.language,
    fork: repo.fork,
    forks_count: repo.forks_count,
    archived: repo.archived,
    disabled: repo.disabled,
    license: repo.license,
    forks: repo.forks,
    stargazers_count: repo.stargazers_count,
    watchers_count: repo.watchers_count,
    watchers: repo.watchers,
    default_branch: repo.default_branch,
    // optional g0v.json
    g0vJsonUrl,
    g0vJson,
    // custom
    languages,
    languagePrimary,
    languageSecondary,
    contributors,
  };
}
