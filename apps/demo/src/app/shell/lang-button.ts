import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { LangService } from '../i18n/lang.service';

/** The language switch: the other language's name, its short form below 768 px, a 44 px hit area below 1024 px. */
@Component({
  selector: 'demo-lang-button',
  imports: [ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-button
      variant="ghost"
      size="sm"
      hitArea="touch"
      [attr.lang]="t().lang.code"
      [shortLabel]="t().lang.short"
      [ariaLabel]="t().lang.ariaLabel"
      (clicked)="lang.toggle()"
    >{{ t().lang.label }}</lc-button>
  `,
})
export class LangButton {
  protected readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
}
