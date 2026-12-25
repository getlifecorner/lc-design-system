import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { ContainerComponent } from '@lifecorner/angular-ui-kit/container';
import { EmptyStateComponent } from '@lifecorner/angular-ui-kit/empty-state';
import { StackComponent } from '@lifecorner/angular-ui-kit/stack';
import { LangService } from '../../i18n/lang.service';

/** Every unknown path: prerendered once to `not-found/index.html` and served with status 404. */
@Component({
  selector: 'demo-not-found-page',
  imports: [ButtonLinkComponent, ContainerComponent, EmptyStateComponent, RouterLink, StackComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-container size="md">
      <lc-empty-state size="lg" icon="search" iconTone="primary" [heading]="t().notFound.title" [headingLevel]="1" messageSize="md" [message]="t().notFound.message">
        <lc-stack direction="horizontal" gap="sm" justify="center" [wrap]="true">
          <a lcButton variant="primary" size="md" hitArea="touch" routerLink="/">{{ t().notFound.back }}</a>
          <a lcButton variant="outline" size="md" hitArea="touch" routerLink="/overview">{{ t().header.open }}</a>
        </lc-stack>
      </lc-empty-state>
    </lc-container>
  `,
  // In the middle of the page: a little more room above and below than the kit gives.
  styles: `lc-empty-state { display: block; padding-block: clamp(1rem, 10vh, 7rem); }`,
})
export class NotFoundPage {
  protected readonly t = inject(LangService).t;
}
