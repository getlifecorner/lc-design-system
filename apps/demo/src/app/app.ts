import { ChangeDetectionStrategy, Component, DOCUMENT, afterNextRender, effect, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet, TitleStrategy } from '@angular/router';
import { filter } from 'rxjs';
import { LangService } from './i18n/lang.service';
import { DemoTitleStrategy } from './i18n/title.strategy';
import { ProfileService } from './shell/profile.service';

/**
 * The demo's root: the routed shells. After hydration it restores the
 * language and the profile; after each route change (not the first) it moves the focus to the
 * page's `<main id="main">`.
 */
@Component({
  selector: 'demo-root',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<router-outlet />`,
})
export class App {
  private readonly document = inject(DOCUMENT);
  private readonly lang = inject(LangService);
  private readonly profile = inject(ProfileService);

  constructor() {
    const router = inject(Router);
    const titles = inject(TitleStrategy) as DemoTitleStrategy;
    effect(() => {
      this.lang.lang();
      titles.refresh();
    });
    afterNextRender(() => {
      this.lang.restore();
      this.profile.restore();
      router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe((end) => {
        // Navigation 1 is the page load: the focus stays at the top of the document.
        if (end.id === 1) return;
        // The page's <main> is focusable (tabindex -1, no ring), in lc-app-page and the public shell.
        setTimeout(() => this.document.getElementById('main')?.focus({ preventScroll: false }));
      });
    });
  }
}
