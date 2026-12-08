import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HeaderComponent } from '@lifecorner/angular-ui-kit/header';
import { SidenavComponent } from '@lifecorner/angular-ui-kit/sidenav';

/**
 * 3.57 (request 078, life-os T026, AC-9), rendered on the server: a header
 * with its own emblem files and their intrinsic size, and a sidenav with a
 * natural brand image and its size. The `width`/`height` attributes are in the
 * HTML, so the boxes are reserved before JavaScript and before the files load.
 * Secondary entries only.
 */
@Component({
  selector: 'lc-compat-357',
  imports: [HeaderComponent, SidenavComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-header id="compat-header-357" size="sm" logoSize="sm" [sticky]="false" [showUserMenu]="false" [homeLink]="false" logoAlt="Acme"
               logoEmblemSrc="/compat-logo/lifecorner-emblem-mono.svg" logoDarkEmblemSrc="/compat-logo/lifecorner-emblem-on-dark.svg"
               logoEmblemSrcWidth="100" logoEmblemSrcHeight="100" />
    <lc-sidenav id="compat-sidenav-357" mode="docked" [isOpen]="true" width="240px" [mobileBreakpoint]="0" brandName="Acme"
                brandLogoSrc="/compat-logo/lifecorner-logo.svg" brandLogoFit="natural" brandLogoSrcWidth="485" brandLogoSrcHeight="100"
                ariaLabel="Navigation 357" />
  `,
})
export class Probe357 {}
