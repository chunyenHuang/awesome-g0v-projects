import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Switch } from 'react-router-dom';
import CssBaseline from '@material-ui/core/CssBaseline';
import './i18n';
import Landing from './components/Landing';

const Directory = lazy(() => import('./Directory'));

export default function App() {
  return (
    <BrowserRouter>
      <CssBaseline />
      <Suspense fallback={<p role="status">載入中…</p>}>
        <Switch>
          <Route exact path="/" component={Landing}/>
          <Route component={Directory}/>
        </Switch>
      </Suspense>
    </BrowserRouter>
  );
}
