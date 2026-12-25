import { ChangeDetectionStrategy, Component, afterRenderEffect, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { CodeBlockComponent } from '@lifecorner/angular-ui-kit/code-block';
import { CopyFieldComponent } from '@lifecorner/angular-ui-kit/copy-field';
import { EmptyStateComponent } from '@lifecorner/angular-ui-kit/empty-state';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { IconTileComponent } from '@lifecorner/angular-ui-kit/icon-tile';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';
import { TabComponent, TabsComponent } from '@lifecorner/angular-ui-kit/tabs';
import { COVERAGE, EXCLUDED, PLACE_ROUTES, categoryOf } from '../../coverage';
import { LangService } from '../../i18n/lang.service';

const KINDS = [
  { id: 'layout', icon: 'stack-2', accent: 5 },
  { id: 'navigation', icon: 'menu-2', accent: 1 },
  { id: 'components', icon: 'star', accent: 6 },
  { id: 'form', icon: 'pencil', accent: 2 },
  { id: 'data-display', icon: 'list', accent: 3 },
  { id: 'charts', icon: 'chart-bar', accent: 4 },
  { id: 'feedback', icon: 'bell', accent: 5 },
] as const;

const EXAMPLE = `import { CardComponent } from '@lifecorner/angular-ui-kit/card';

@Component({
  selector: 'app-project',
  imports: [CardComponent],
  template: \`<lc-card title="Halmgrund" icon="home" />\`,
})
export class Project {}`;

/** Every kit component the demo uses, with its pages and a link to its docs. */
@Component({
  selector: 'demo-components-page',
  imports: [
    AppPageComponent, ButtonLinkComponent, CardComponent, CodeBlockComponent, CopyFieldComponent, EmptyStateComponent, IconComponent, IconTileComponent, ListComponent, PageHeaderComponent, RouterLink,
    SearchInputComponent, TabComponent, TabsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './components-page.html',
  styleUrl: './components-page.scss',
})
export class ComponentsPage {
  /** `?kind=charts` shows one kind; the tabs are links to it. */
  readonly kind = input<string>();

  protected readonly lang = inject(LangService);
  protected readonly t = computed(() => this.lang.t().components);
  protected readonly pages = computed(() => this.lang.t().pages);
  protected readonly kit = this.lang.kit;
  protected readonly routes = PLACE_ROUTES;
  protected readonly example = EXAMPLE;
  protected readonly query = signal('');
  /** The prerendered page knows no query, so it shows every kind first. */
  protected readonly shown = signal('all');

  constructor() {
    afterRenderEffect(() => this.shown.set(KINDS.find((kind) => kind.id === this.kind())?.id ?? 'all'));
  }

  /** All kinds with what the search leaves of them. */
  private readonly kinds = computed(() => {
    const words = this.query().trim().toLowerCase();
    const found = COVERAGE.filter((row) => !words || `${row.name} ${row.selector}`.toLowerCase().includes(words)).sort((a, b) => a.name.localeCompare(b.name));
    return KINDS.map((kind) => ({ ...kind, name: this.t().categories[kind.id], rows: found.filter((row) => categoryOf(row.id) === kind.id) }));
  });

  protected readonly tabs = computed(() => [
    { id: 'all', name: this.t().all, count: this.kinds().reduce((sum, kind) => sum + kind.rows.length, 0), params: {} },
    ...this.kinds().map((kind) => ({ id: kind.id, name: kind.name, count: kind.rows.length, params: { kind: kind.id } })),
  ]);

  protected readonly groups = computed(() => this.kinds().filter((kind) => kind.rows.length && (this.shown() === 'all' || this.shown() === kind.id)));

  protected readonly lead = computed(() => this.t().lead.replace('{n}', `${COVERAGE.length}`));
  protected readonly count = computed(() => this.t().count.replace('{n}', `${this.groups().reduce((sum, kind) => sum + kind.rows.length, 0)}`));

  protected readonly excluded = computed((): ListItem[] => EXCLUDED.map((e) => ({ id: e.id, label: e.name, description: this.lang.text(e.reason), href: this.docs(e.id) })));

  protected docs(id: string): string {
    return `/?path=/docs/${id}--docs`;
  }
}
