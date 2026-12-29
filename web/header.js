import {localeIndex} from './src/locale.mjs';
import {tr} from './src/i18n';
import {bindStaticLabels} from './src/staticLabels.mjs';
import publication from 'virtual:publication';
import React from 'react';
import ReactDOM from 'react-dom';
import Header from './src/components/Header';
import i18n from './src/i18n';

// Keep the generated navigation usable until the shared header is ready.
const root = document.getElementById('site-header');
const mount = () => {
  bindStaticLabels(i18n);
  const footer = document.querySelector('.static-footer');
  function localizeFooter(lang) {
    const [about,help] = footer.querySelectorAll(':scope > a');
    about.textContent = tr('關於與開放資料','About & open data');
    help.textContent = tr('協助整理','Help organize');
    footer.querySelector('.publication').outerHTML = publication[localeIndex(lang)];
  }
  if (footer) {
    localizeFooter(i18n.language);
    i18n.on('languageChanged',localizeFooter);
  }
  ReactDOM.render(React.createElement(Header), root);
};
if (i18n.isInitialized) mount();
else i18n.on('initialized', mount);
