import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '@lifecorner/angular-ui-kit/header';
import { LangService } from '../i18n/lang.service';
import { DemoFooter } from './demo-footer';
import { LangButton } from './lang-button';
import { SkipLink } from './skip-link';

/** The public pages: start, components, not found. One `<main id="main">`, the page puts the `<h1>`. */
@Component({
  selector: 'demo-public-shell',
  imports: [RouterOutlet, HeaderComponent, LangButton, SkipLink, DemoFooter],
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
      [homeAriaLabel]="t().nav.home"
      [showUserMenu]="false"
      [showThemeButton]="true"
      [themeToDarkAriaLabel]="t().header.toDark"
      [themeToLightAriaLabel]="t().header.toLight"
    >
      <demo-lang-button slot="end" />
    </lc-header>
    <main id="main" class="demo-public__main" tabindex="-1">
      <router-outlet />
    </main>
    <demo-footer />
  `,
})
export class PublicShell {
  protected readonly t = inject(LangService).t;
}
