import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LangService } from '../i18n/lang.service';

/**
 * The skip link, first in each shell. With the base href `/demo/` a plain
 * `href="#main"` would resolve to `/demo/#main` (the start page), so the link
 * points at the current URL + `#main` and its click focuses `<main id="main">`.
 */
@Component({
  selector: 'demo-skip-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<a class="skip-to-content" [attr.href]="href()" (click)="skip($event)">{{ lang.t().skipLink }}</a>`,
})
export class SkipLink {
  protected readonly lang = inject(LangService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  protected href(): string {
    return `${this.router.url.split('#')[0].replace(/^\//, '')}#main`;
  }

  protected skip(event: Event): void {
    const main = this.document.getElementById('main');
    if (!main) return;
    event.preventDefault();
    main.focus();
  }
}
