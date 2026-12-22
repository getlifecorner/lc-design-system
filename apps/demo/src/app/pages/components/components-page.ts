import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CodeBlockComponent } from '@lifecorner/angular-ui-kit/code-block';
import { ContainerComponent } from '@lifecorner/angular-ui-kit/container';
import { EmptyStateComponent } from '@lifecorner/angular-ui-kit/empty-state';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';
import { COVERAGE, EXCLUDED, PLACE_ROUTES, categoryOf, type CoverageRow, type DemoCategory } from '../../coverage';
import { LangService } from '../../i18n/lang.service';

const CATEGORIES: readonly DemoCategory[] = ['layout', 'navigation', 'components', 'form', 'data-display', 'charts', 'feedback', 'editors'];

/** Every kit component the demo uses, with its pages and a link to its docs. */
@Component({
  selector: 'demo-components-page',
  imports: [RouterLink, CodeBlockComponent, ContainerComponent, EmptyStateComponent, ListComponent, PageHeaderComponent, SearchInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-container size="lg" [paddingY]="true">
      <div class="demo-page">
        <lc-page-header [noPaddingX]="true" [title]="t().components.title" [subtitle]="t().components.lead" />
        <lc-code-block code="npm install @lifecorner/angular-ui-kit" language="bash" [filename]="t().components.install" [copyLabel]="kit().copy.copy" [copyAriaLabel]="kit().copy.command" [copiedLabel]="kit().copy.copied" [copiedAnnouncement]="kit().copy.announcement" />
        <lc-search-input [placeholder]="t().components.search" [ariaLabel]="t().components.search" [value]="query()" [clearAriaLabel]="kit().search.clear" (searchChange)="query.set($event)" />
        <p class="demo-muted" role="status">{{ count() }}</p>

        @for (group of groups(); track group.category) {
          <section class="demo-block" [attr.aria-labelledby]="'cat-' + group.category">
            <h2 class="demo-h2" [id]="'cat-' + group.category">{{ t().components.categories[group.category] }}</h2>
            <ul class="demo-components" role="list">
              @for (item of group.rows; track item.id) {
                <li class="demo-components__row">
                  <a class="demo-link demo-link--target demo-strong" [href]="docs(item)">{{ item.name }}</a>
                  <span class="demo-muted">{{ t().components.on }}</span>
                  @for (place of item.places; track place; let last = $last) {
                    <a class="demo-link demo-link--target" [routerLink]="routes[place]">{{ t().pages[place] }}</a>{{ last ? '' : ',' }}
                  }
                </li>
              }
            </ul>
          </section>
        } @empty {
          <lc-empty-state icon="search" [heading]="t().components.none" [message]="t().components.noneText" [headingLevel]="2" />
        }

        <section class="demo-block" aria-labelledby="excluded-title">
          <h2 id="excluded-title" class="demo-h2">{{ t().components.excluded }}</h2>
          <lc-list [items]="excluded()" [showDividers]="true" />
        </section>
      </div>
    </lc-container>
  `,
})
export class ComponentsPage {
  protected readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly kit = this.lang.kit;
  protected readonly routes = PLACE_ROUTES;
  protected readonly query = signal('');

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return COVERAGE.filter((r) => !q || r.name.toLowerCase().includes(q) || r.selector.toLowerCase().includes(q));
  });

  protected readonly groups = computed(() =>
    CATEGORIES.map((category) => ({ category, rows: this.filtered().filter((r) => categoryOf(r.id) === category) })).filter((g) => g.rows.length),
  );

  protected readonly count = computed(() => this.t().components.count.replace('{n}', `${this.filtered().length}`));

  protected readonly excluded = computed<ListItem[]>(() =>
    EXCLUDED.map((e) => ({ id: e.id, label: e.name, description: this.lang.text(e.reason), href: `/?path=/docs/${e.id}--docs` })),
  );

  protected docs(item: CoverageRow): string {
    return `/?path=/docs/${item.id}--docs`;
  }
}
