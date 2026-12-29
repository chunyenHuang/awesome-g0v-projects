// An unprefixed address is always Traditional Chinese, including for crawlers.
export const locales = {
  'zh-TW': {prefix:'', hreflang:'zh-Hant', html:'zh-Hant-TW'},
  'en-US': {prefix:'/en', hreflang:'en', html:'en-US'},
  'ja-JP': {prefix:'/ja', hreflang:'ja', html:'ja-JP'},
  'ko-KR': {prefix:'/ko', hreflang:'ko', html:'ko-KR'},
};

export function routeLanguage(pathname) {
  return Object.keys(locales).find(lang=>{
    const {prefix} = locales[lang];
    return prefix && (pathname===prefix || pathname.startsWith(prefix+'/'));
  }) || 'zh-TW';
}

export function unprefixed(pathname) {
  return pathname.slice(locales[routeLanguage(pathname)].prefix.length) || '/';
}

export function localized(href,lang) {
  if (!href?.startsWith('/') || href.startsWith('//')) return href;
  const route = unprefixed(href);
  if (!/^\/(?:[?#]|$|(?:projects|people|proposals|resources|about)\/|index\.html|llms\.txt)/.test(route) || route.endsWith('.svg')) return href;
  return locales[lang].prefix+route;
}

export const localLink = href=>localized(href,routeLanguage(location.pathname));
