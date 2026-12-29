import {languages,translate} from './locale.mjs';
import i18n from 'i18next';
import Backend from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';

const preferred = localStorage.getItem('language');
export const tr = (zh,english)=>translate(zh,english,i18n.language);
const defaultLng = 'zh-TW';

i18n.on('languageChanged',lang=>{
  document.documentElement.lang = lang==='zh-TW'?'zh-Hant-TW':lang;
  document.dispatchEvent(new CustomEvent('g0v-language',{detail:lang}));
});

i18n
  .use(Backend)
  .use(initReactI18next)
  .init({
    lng: Object.hasOwn(languages,preferred) ? preferred : defaultLng,
    backend: {
      /* translation file path */
      loadPath: `/assets/i18n/{{ns}}/{{lng}}.json`,
    },
    load: 'currentOnly',
    fallbackLng: defaultLng,
    debug: process.env.NODE_ENV === 'development',
    /* can have multiple namespace, in case you want to divide a huge translation into smaller pieces and load them on demand */
    ns: ['translations'],
    defaultNS: 'translations',
    keySeparator: false,
    interpolation: {
      escapeValue: false,
      formatSeparator: ',',
    },
    react: {
      wait: true,
    },
  });

export default i18n;
