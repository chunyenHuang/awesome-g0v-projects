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
    page_referrer: document.referrer?.split(/[?#]/)[0] || '',
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname,
  });

  let previous;
  const titles = {projects:'探索專案', people:'參與者名錄', about:'關於與開放資料'};
  function view() {
    if (location.hash.startsWith('#/')) return;
    let path = location.pathname;
    let title = document.title;
    const route = path.split('/')[1];
    const prefix = document.documentElement.dataset.localePrefix || '';
    if (path === prefix+'/' && location.search) {
      path = prefix+'/search';
      title = ({'/en':'Search','/ja':'サイト内検索','/ko':'통합 검색'})[prefix] || '全站搜尋';
    } else if (path === '/'+route+'/' && Object.hasOwn(titles,route)) {
      title = titles[route];
    }
    if (previous === path) return;
    const page_location = location.origin + path;
    tag('set', { page_location, page_title: title });
    tag('event', 'page_view', { page_location, page_title: title });
    previous = path;
  }
  window.trackDirectory = (event, fields) => tag('event', event, fields);
  window.trackDirectoryPage = view;
  window.addEventListener('popstate', view);
  view();
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(script);
})();
