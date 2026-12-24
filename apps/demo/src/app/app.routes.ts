import type { Routes } from '@angular/router';
import type { DemoRouteData } from './i18n/title.strategy';

const data = (page: DemoRouteData['page']): DemoRouteData => ({ page });

/**
 * The demo's routes, under the base href `/demo/`. The start page and the not
 * found page use the public shell, everything else the workspace.
 */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./shell/public-shell').then((m) => m.PublicShell),
    children: [
      { path: '', pathMatch: 'full', data: data('start'), loadComponent: () => import('./pages/start/start-page').then((m) => m.StartPage) },
      { path: 'not-found', data: data('notFound'), loadComponent: () => import('./pages/not-found/not-found-page').then((m) => m.NotFoundPage) },
    ],
  },
  {
    path: '',
    loadComponent: () => import('./shell/app-layout').then((m) => m.AppLayout),
    children: [
      { path: 'overview', data: data('overview'), loadComponent: () => import('./pages/overview/overview-page').then((m) => m.OverviewPage) },
      { path: 'projects', data: data('projects'), loadComponent: () => import('./pages/projects/projects-page').then((m) => m.ProjectsPage) },
      { path: 'projects/:slug', data: data('detail'), loadComponent: () => import('./pages/project-detail/project-detail-page').then((m) => m.ProjectDetailPage) },
      { path: 'tasks', data: data('tasks'), loadComponent: () => import('./pages/tasks/tasks-page').then((m) => m.TasksPage) },
      { path: 'tasks/import', data: data('import'), loadComponent: () => import('./pages/import/import-page').then((m) => m.ImportPage) },
      { path: 'visits', data: data('visits'), loadComponent: () => import('./pages/visits/visits-page').then((m) => m.VisitsPage) },
      { path: 'costs', data: data('costs'), loadComponent: () => import('./pages/costs/costs-page').then((m) => m.CostsPage) },
      { path: 'reports', data: data('reports'), loadComponent: () => import('./pages/reports/reports-page').then((m) => m.ReportsPage) },
      { path: 'settings', data: data('settings'), loadComponent: () => import('./pages/settings/settings-page').then((m) => m.SettingsPage) },
      { path: 'components', data: data('components'), loadComponent: () => import('./pages/components/components-page').then((m) => m.ComponentsPage) },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./shell/public-shell').then((m) => m.PublicShell),
    children: [{ path: '', data: data('notFound'), loadComponent: () => import('./pages/not-found/not-found-page').then((m) => m.NotFoundPage) }],
  },
];
