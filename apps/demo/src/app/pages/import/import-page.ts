import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { AssignmentComponent, type AssignmentItem, type AssignmentLabels, type AssignmentSlot, type AssignmentValue } from '@lifecorner/angular-ui-kit/assignment';
import { BreadcrumbsComponent, type BreadcrumbItem } from '@lifecorner/angular-ui-kit/breadcrumbs';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DescriptionListComponent, type DescriptionListItem } from '@lifecorner/angular-ui-kit/description-list';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { ProgressBarComponent } from '@lifecorner/angular-ui-kit/progress-bar';
import { ToastService } from '@lifecorner/angular-ui-kit/toast';
import { taskImport, type Text } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

const { columns, fields, rows, rowCount, file } = taskImport;

/** One step between a file and the tasks: which column fills which field. The first task beside it fills up at once. */
@Component({
  selector: 'demo-import-page',
  imports: [
    RouterLink, AppPageComponent, AssignmentComponent, BreadcrumbsComponent, ButtonComponent, ButtonLinkComponent, CardComponent, DescriptionListComponent, ListComponent,
    PageHeaderComponent, ProgressBarComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './import-page.html',
  styleUrl: './import-page.scss',
})
export class ImportPage {
  protected readonly lang = inject(LangService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  protected readonly t = computed(() => this.lang.t().import);
  protected readonly kit = this.lang.kit;

  protected readonly crumbs = computed((): BreadcrumbItem[] => [{ label: this.lang.t().nav.tasks, href: '/demo/tasks' }, { label: this.t().title }]);

  // ── Columns and fields ──
  /** The two columns whose names say it are filled already. */
  protected readonly value = signal<AssignmentValue>({ title: 'title', person: 'responsible' });
  protected readonly items = computed((): AssignmentItem[] => columns.map(({ key, label, sample }) => ({ key, label: this.lang.text(label), sample: this.lang.text(sample) })));
  protected readonly slots = computed((): AssignmentSlot[] =>
    fields.map(({ key, label, required, description }) => ({ key, label: this.lang.text(label), required, description: description && this.lang.text(description) })),
  );
  protected readonly labels = computed((): Partial<AssignmentLabels> => {
    const t = this.t();
    return { ...this.kit().assignment, poolHint: t.pick, poolHintPicked: t.picked, search: t.search, placeholder: t.place, missing: t.missing };
  });

  private readonly tried = signal(false);
  private readonly open = computed(() => fields.filter(({ key, required }) => required && !this.value()[key]).map(({ key }) => key));
  /** A field is marked after the first try, until it has a column. */
  protected readonly missing = computed((): Record<string, true> => (this.tried() ? Object.fromEntries(this.open().map((key) => [key, true as const])) : {}));

  // ── The file ──
  protected readonly source = computed((): ListItem[] => [
    {
      id: 'file', icon: 'file-text', iconAccent: 3, label: this.lang.text(file),
      subtitle: this.t().fileText.replace('{rows}', String(rowCount)).replace('{columns}', String(columns.length)),
    },
  ]);
  private share(some: readonly { readonly key: string }[]) {
    const filled = some.filter(({ key }) => this.value()[key]).length;
    return { percent: Math.round((filled / some.length) * 100), text: this.t().requiredText.replace('{n}', String(filled)).replace('{m}', String(some.length)) };
  }
  protected readonly required = computed(() => this.share(fields.filter((field) => field.required)));
  protected readonly all = computed(() => this.share(fields));

  // ── The preview ──
  protected readonly previewText = computed(() => this.t().previewText.replace('{rows}', String(rowCount)));
  /** The first row of the file as the task that comes out of it. */
  protected readonly preview = computed((): DescriptionListItem[] => {
    const first = rows[0] as Record<string, Text>;
    return fields.map(({ key, label, required }) => {
      const text = first[this.value()[key] ?? ''];
      const term = this.lang.text(label);
      return text ? { term, value: this.lang.text(text) } : { term, value: required ? '' : '–', ...(required && { badge: this.t().open, badgeTone: 'warning' as const }) };
    });
  });

  protected run(): void {
    this.tried.set(true);
    if (this.open().length) return;
    this.toasts.show({ message: this.t().done.replace('{n}', String(rowCount)), tone: 'success', duration: 4000 });
    this.router.navigateByUrl('/tasks');
  }
}
