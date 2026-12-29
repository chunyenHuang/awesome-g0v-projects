import {locales,routeLanguage} from './localeRoutes.mjs';
import {tr} from './i18n';
import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Switch } from 'react-router-dom';
import CssBaseline from '@material-ui/core/CssBaseline';
import i18n from './i18n';
import Landing from './components/Landing';

const Directory = lazy(() => import('./Directory'));

export default function App() {
  return (
    <BrowserRouter basename={locales[routeLanguage(location.pathname)].prefix}>
      <CssBaseline />
      <Suspense fallback={<p role="status">{i18n.t('app.loading',{defaultValue:tr('載入中…','Loading…')})}</p>}>
        <Switch>
          <Route exact path="/" component={Landing}/>
          <Route component={Directory}/>
        </Switch>
      </Suspense>
    </BrowserRouter>
  );
}
