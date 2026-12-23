import type { Routes } from '@angular/router';
import type { DemoRouteData } from './i18n/title.strategy';

const data = (page: DemoRouteData['page']): DemoRouteData => ({ page });

/**
 * The demo's routes, under the base href `/demo/`. Public pages (start,
 * components, not found) use the public shell, the app pages the app shell.
 */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./shell/public-shell').then((m) => m.PublicShell),
    children: [
      { path: '', pathMatch: 'full', data: data('start'), loadComponent: () => import('./pages/start/start-page').then((m) => m.StartPage) },
      { path: 'components', data: data('components'), loadComponent: () => import('./pages/components/components-page').then((m) => m.ComponentsPage) },
      { path: 'not-found', data: data('notFound'), loadComponent: () => import('./pages/not-found/not-found-page').then((m) => m.NotFoundPage) },
    ],
  },
  {
    path: '',
    loadComponent: () => import('./shell/app-layout').then((m) => m.AppLayout),
    children: [
      { path: 'overview', data: data('overview'), loadComponent: () => import('./pages/overview/overview-page').then((m) => m.OverviewPage) },
      { path: 'projects', data: data('projects'), loadComponent: () => import('./pages/projects/projects-page').then((m) => m.ProjectsPage) },
      { path: 'reports', data: data('reports'), loadComponent: () => import('./pages/reports/reports-page').then((m) => m.ReportsPage) },
      { path: 'projects/:slug', data: data('detail'), loadComponent: () => import('./pages/project-detail/project-detail-page').then((m) => m.ProjectDetailPage) },
      { path: 'settings', data: data('settings'), loadComponent: () => import('./pages/settings/settings-page').then((m) => m.SettingsPage) },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./shell/public-shell').then((m) => m.PublicShell),
    children: [{ path: '', data: data('notFound'), loadComponent: () => import('./pages/not-found/not-found-page').then((m) => m.NotFoundPage) }],
  },
];
