import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { HeaderComponent, type HeaderNavItem } from '@lifecorner/angular-ui-kit/header';

/**
 * 3.56 (request 077, AC-2, AC-16, AC-27), rendered on the server: a header
 * with short labels in its end slot (G-OP17), an `inverse-ghost` language
 * link (G-OP19) and the nav link padding hook (G-OP22). Both label texts are
 * in the HTML and the switch is a viewport query, so the page is right before
 * JavaScript. Secondary entries only.
 */
@Component({
  selector: 'lc-compat-356',
  imports: [HeaderComponent, ButtonComponent, ButtonLinkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" id="compat-header-356" style="--lc-header-nav-link-padding-x: var(--spacing-2)">
      <lc-header size="sm" logoSize="xs" [sticky]="false" [showUserMenu]="false" homeHref="/de/"
                 homeAriaLabel="LifeCorner – Startseite" navAriaLabel="Abschnitte" [navItems]="nav">
        <a slot="end" lcButton variant="inverse-ghost" size="lg" href="/en/" hreflang="en" lang="en"
           shortLabel="EN" aria-label="Open this page in English, EN">English</a>
        <a slot="end" lcButton variant="primary" size="lg" href="/de/#warteliste" shortLabel="Warteliste">Auf die Warteliste</a>
      </lc-header>
      <lc-button id="compat-button-356" variant="secondary" shortLabel="Senden">Anfrage senden</lc-button>
    </div>
  `,
})
export class Probe356 {
  protected readonly nav: HeaderNavItem[] = [
    { label: 'Fragen', href: '/de/#fragen' },
    { label: 'Start', href: '/de/#start' },
  ];
}
