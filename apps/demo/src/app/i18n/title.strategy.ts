import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { type RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { projectBySlug } from '../data/sample';
import type { Dict } from './en';
import { LangService } from './lang.service';

/** Route data: which page title of the dictionary the route shows. */
export interface DemoRouteData {
  readonly page: keyof Dict['pages'];
}

/** "‹page› · Farnholm Workspace", in the current language; a project page shows the project's name. */
@Injectable({ providedIn: 'root' })
export class DemoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly lang = inject(LangService);
  private last: RouterStateSnapshot | null = null;

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.last = snapshot;
    let route = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    const t = this.lang.t();
    const page = (route.data as Partial<DemoRouteData>).page ?? 'notFound';
    const project = route.paramMap.get('slug');
    const name = project ? projectBySlug(project) : undefined;
    const heading = name ? this.lang.text(name.name) : t.pages[page];
    this.title.setTitle(`${heading} · ${t.titleSuffix}`);
  }

  /** The current route's title again, after a language switch. */
  refresh(): void {
    if (this.last) this.updateTitle(this.last);
  }
}
