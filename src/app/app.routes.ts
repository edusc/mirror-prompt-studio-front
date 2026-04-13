import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'sessions/new',
    loadComponent: () =>
      import('./pages/session-create/session-create.component').then(
        (m) => m.SessionCreateComponent,
      ),
  },
  {
    path: 'sessions/:id/run',
    loadComponent: () =>
      import('./pages/session-run/session-run.component').then(
        (m) => m.SessionRunComponent,
      ),
  },
  {
    path: 'sessions/:id/result',
    loadComponent: () =>
      import('./pages/session-result/session-result.component').then(
        (m) => m.SessionResultComponent,
      ),
  },
  {
    path: 'sessions/:id',
    redirectTo: 'sessions/:id/run',
    pathMatch: 'full',
  },
  { path: '**', redirectTo: '' },
];
