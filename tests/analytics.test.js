const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

test('GA4 excludes previews, opt-outs, duplicate page views and search strings', () => {
  const code = fs.readFileSync('web/public/analytics.js', 'utf8');
  const location = { origin: 'http://localhost:5173', pathname: '/', hash: '', search: '' };
  const navigator = {};
  const window = { addEventListener: (event, fn) => { window[event] = fn; } };
  const document = { title: 'g0v', createElement: () => ({}), head: { appendChild() {} } };
  const run = () => vm.runInNewContext(code, { window, location, navigator, document });
  run();
  assert.equal(window.dataLayer, undefined);
  location.origin = 'https://awesome.g0v.tw';
  navigator.globalPrivacyControl = true;
  run();
  assert.equal(window.dataLayer, undefined);
  navigator.globalPrivacyControl = false;
  run();
  location.search = '?q=private-keyword';
  window.trackDirectoryPage();
  window.trackDirectoryPage();
  window.trackDirectory('directory_search', { result_count: 2 });
  assert.equal(window.dataLayer.filter(entry => entry[1] === 'page_view').length, 2);
  assert.doesNotMatch(JSON.stringify(window.dataLayer), /private-keyword/);
});
