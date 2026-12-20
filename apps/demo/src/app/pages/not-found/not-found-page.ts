import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { ContainerComponent } from '@lifecorner/angular-ui-kit/container';
import { ErrorDisplayComponent } from '@lifecorner/angular-ui-kit/error-display';
import { LangService } from '../../i18n/lang.service';

/** Every unknown path: prerendered once to `not-found/index.html` and served with status 404. */
@Component({
  selector: 'demo-not-found-page',
  imports: [RouterLink, ButtonLinkComponent, ContainerComponent, ErrorDisplayComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-container size="md" [paddingY]="true">
      <div class="demo-page demo-not-found">
        <h1 class="demo-h1">{{ t().notFound.title }}</h1>
        <lc-error-display
          severity="warning"
          [title]="t().notFound.label"
          [message]="t().notFound.message"
          [dismissible]="false"
          [warningTitleLabel]="t().notFound.label"
        />
        <div><a lcButton variant="primary" size="md" hitArea="touch" routerLink="/">{{ t().notFound.back }}</a></div>
      </div>
    </lc-container>
  `,
})
export class NotFoundPage {
  protected readonly t = inject(LangService).t;
}
