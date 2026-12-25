import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { BarListComponent, type BarListItem } from '@lifecorner/angular-ui-kit/bar-list';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { SummaryBandComponent, type SummaryBandFigure } from '@lifecorner/angular-ui-kit/summary-band';
import { nextVisits, openTasks, openTickets, overdueInvoice, projectOf, projects } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** The workspace as it looks in a browser: the overview's parts with its data, too small to use. */
@Component({
  selector: 'demo-workspace-preview',
  imports: [BarListComponent, CardComponent, ListComponent, SummaryBandComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Not for the keyboard and not read out: the frame around it has the description.
  host: { inert: '', 'data-lc-density': 'compact' },
  template: `
    <div class="page">
      <lc-summary-band [value]="t().overview.greeting" [figures]="figures()" />
      <div class="cols">
        <lc-card variant="outlined" padding="sm" headerSize="sm" [title]="t().overview.projects">
          <lc-bar-list [items]="bars()" [max]="100" [formatValue]="percent" />
        </lc-card>
        <lc-card variant="outlined" padding="sm" headerSize="sm" [title]="t().overview.visits">
          <lc-list size="sm" [items]="visits()" [showDividers]="true" />
        </lc-card>
      </div>
    </div>
  `,
  styles: `
    .page { display: grid; gap: var(--lc-gap); padding: var(--lc-gap); background: var(--lc-sheet); }
    :host { container-type: inline-size; }
    .cols { display: grid; gap: var(--lc-gap); }
    .cols > * { min-width: 0; }
    /* A narrow frame shows the projects only. */
    .cols > :last-child { display: none; }
    @container (min-width: 32rem) {
      .cols { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
      .cols > :last-child { display: block; }
    }
  `,
})
export class WorkspacePreview {
  private readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly percent = (value: number): string => this.lang.percent(value);

  protected readonly figures = computed((): SummaryBandFigure[] => [
    { label: this.t().overview.projects, value: `${projects.length}` },
    { label: this.t().overview.openTasks, value: `${openTasks.length}` },
    { label: this.t().overview.overdue, value: this.lang.money(overdueInvoice.amountMinor, false) },
    { label: this.t().overview.openTickets, value: `${openTickets.length}` },
  ]);

  protected readonly bars = computed((): BarListItem[] =>
    projects.filter((p) => p.progress).map((p) => ({ id: p.slug, label: p.short, value: p.progress, icon: p.icon, accent: p.accent })),
  );

  protected readonly visits = computed((): ListItem[] =>
    nextVisits.slice(0, 3).map((visit) => {
      const project = projectOf(visit.project);
      return { id: visit.id, icon: project.icon, iconAccent: project.accent, label: this.lang.text(visit.title), subtitle: this.lang.when(visit) };
    }),
  );
}
