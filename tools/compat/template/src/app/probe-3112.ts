import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AvatarComponent } from '@lifecorner/angular-ui-kit/avatar';

/**
 * 3.11.2 (request 012, G-40), rendered on the server: an avatar image with its
 * size's width/height and `loading="lazy"`. Secondary entries only.
 */
@Component({
  selector: 'lc-compat-3112',
  imports: [AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-avatar id="compat-avatar" src="/compat-logo/lifecorner-emblem.svg" alt="Emblem" size="lg" loading="lazy" />
  `,
})
export class Probe3112 {}
