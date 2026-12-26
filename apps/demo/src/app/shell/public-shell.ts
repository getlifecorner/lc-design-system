import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { HeaderComponent, type HeaderNavItem } from '@lifecorner/angular-ui-kit/header';
import { LangService } from '../i18n/lang.service';
import { DemoFooter } from './demo-footer';
import { LangButton } from './lang-button';
import { SkipLink } from './skip-link';

/** The website of the sample company: the start page and the not found page. One `<main id="main">`, the page puts the `<h1>`. */
@Component({
  selector: 'demo-public-shell',
  imports: [RouterLink, RouterOutlet, ButtonLinkComponent, HeaderComponent, LangButton, SkipLink, DemoFooter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The website part is roomy, the workspace compact.
  host: { class: 'demo-public', 'data-lc-density': 'roomy' },
  template: `
    <demo-skip-link />
    <lc-header
      logo="full"
      logoSrc="sample/logo.svg"
      logoDarkSrc="sample/logo-dark.svg"
      [logoSrcWidth]="485"
      [logoSrcHeight]="100"
      logoAlt="Farnholm"
      contentWidth="xl"
      [brandAriaLabel]="t().nav.home"
      [navItems]="links()"
      [navAriaLabel]="t().header.nav"
      linksAlign="end"
      [showUserMenu]="false"
      [showThemeButton]="true"
      [themeToDarkAriaLabel]="t().header.toDark"
      [themeToLightAriaLabel]="t().header.toLight"
    >
      <demo-lang-button slot="end" />
      <span slot="end" class="demo-from-tablet"><a lcButton size="sm" routerLink="/overview">{{ t().header.open }}</a></span>
    </lc-header>
    <main id="main" class="demo-public__main" tabindex="-1">
      <router-outlet />
    </main>
    <demo-footer />
  `,
})
export class PublicShell {
  protected readonly t = inject(LangService).t;
  protected readonly links = computed((): HeaderNavItem[] => {
    const h = this.t().header;
    return [
      { label: h.services, href: '/demo/#services' },
      { label: h.steps, href: '/demo/#steps' },
      { label: h.team, href: '/demo/#team' },
      { label: h.questions, href: '/demo/#questions' },
    ];
  });
}
