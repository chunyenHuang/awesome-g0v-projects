// The measurement ID is public. Never mix previews and the production stream.
(() => {
  if (location.origin !== 'https://awesome.g0v.tw' ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const id = 'G-8L4XY2JK6N';
  window.dataLayer = window.dataLayer || [];
  function tag() { window.dataLayer.push(arguments); }
  tag('js', new Date());
  tag('config', id, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname,
  });

  let previous;
  const titles = {
    projects: '專案列表', proposals: '提案', cowriting: '共筆',
    repositories: '程式庫', developers: '參與者', unsolved: '未歸檔資料', info: '資料來源',
  };
  function view() {
    const [, route, project, tab] = location.hash.split('?')[0].split('/');
    let path = location.pathname;
    let title = document.title;
    if (path === '/') {
      if (route === 'project' && project) {
        return; // Only count the canonical project after the redirect.
      } else if (Object.hasOwn(titles, route)) {
        path = '/' + route;
        title = titles[route];
      } else if (location.hash.startsWith('#/?')) {
        path = '/search';
        title = '全站搜尋';
      }
    }
    if (previous === path) return;
    const page_location = location.origin + path;
    tag('set', { page_location, page_title: title });
    tag('event', 'page_view', { page_location, page_title: title });
    previous = path;
  }
  window.trackDirectory = (event, fields) => tag('event', event, fields);
  window.addEventListener('hashchange', view);
  view();
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(script);
})();
