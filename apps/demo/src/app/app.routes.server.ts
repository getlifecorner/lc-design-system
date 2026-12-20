import { RenderMode, type ServerRoute } from '@angular/ssr';
import { projects } from './data/sample';

/** Every page is prerendered (English); the five project pages from the sample. */
export const serverRoutes: ServerRoute[] = [
  { path: 'projects/:slug', renderMode: RenderMode.Prerender, getPrerenderParams: async () => projects.map((p) => ({ slug: p.slug })) },
  { path: '**', renderMode: RenderMode.Prerender },
];
