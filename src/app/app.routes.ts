import { Routes } from '@angular/router';
import { HomePage } from './pages/home-page/home-page';
import { RunScriptPage } from './pages/run-script-page/run-script-page';
import { ResultsPage } from './pages/results-page/results-page';

export const routes: Routes = [
  {
    path: '',
    component: HomePage
  },
  {
    path: 'run-script',
    component: RunScriptPage
  },
  {
    path: 'results',
    component: ResultsPage 
  },
  {
    path: '**',
    redirectTo: ''
  }
];