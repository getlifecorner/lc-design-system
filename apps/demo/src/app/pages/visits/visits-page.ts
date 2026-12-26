import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { BarListComponent, type BarListItem } from '@lifecorner/angular-ui-kit/bar-list';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { CalendarComponent, type CalendarEvent, type CalendarEventAccent, type CalendarView } from '@lifecorner/angular-ui-kit/calendar';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { DatepickerComponent } from '@lifecorner/angular-ui-kit/datepicker';
import { DrawerComponent } from '@lifecorner/angular-ui-kit/drawer';
import { EmptyStateComponent } from '@lifecorner/angular-ui-kit/empty-state';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { SelectComponent, type SelectOption } from '@lifecorner/angular-ui-kit/select';
import { ToastService } from '@lifecorner/angular-ui-kit/toast';
import { customerById, firstName, people, personByName, projectOf, projects, referenceDate, visits, type Visit } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** The month of site visits: the colour says the project, a click opens the visit beside it. */
@Component({
  selector: 'demo-visits-page',
  imports: [
    RouterLink, AppPageComponent, BarListComponent, ButtonComponent, ButtonLinkComponent, CalendarComponent, CardComponent, DatepickerComponent, DrawerComponent, EmptyStateComponent, IconComponent, InputComponent,
    ListComponent, ModalComponent, PageHeaderComponent, SelectComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './visits-page.html',
  styleUrl: './visits-page.scss',
})
export class VisitsPage {
  protected readonly lang = inject(LangService);
  private readonly toasts = inject(ToastService);
  private readonly window = inject(DOCUMENT).defaultView;
  protected readonly t = computed(() => this.lang.t().visits);
  protected readonly kit = this.lang.kit;

  private readonly entries = signal<readonly Visit[]>(visits);
  private readonly coming = computed(() => this.entries().filter((visit) => visit.start > referenceDate));
  protected readonly lead = computed(() => this.t().lead.replace('{total}', String(this.entries().length)).replace('{open}', String(this.coming().length)));

  // ── The month ──
  protected readonly today = referenceDate;
  protected readonly date = signal<Date | undefined>(referenceDate);
  protected readonly view = signal<CalendarView>('month');
  /** The projects pressed in the list beside the calendar; none shows every visit. */
  protected readonly chosen = signal<readonly string[]>([]);
  private readonly isShown = (visit: Visit) => !this.chosen().length || this.chosen().includes(visit.project);

  protected readonly events = computed((): CalendarEvent[] =>
    this.entries()
      .filter(this.isShown)
      .map((visit) => ({
        id: visit.id,
        title: this.lang.text(visit.title),
        start: visit.start,
        end: visit.end,
        allDay: visit.allDay,
        accent: projectOf(visit.project).accent as CalendarEventAccent,
      })),
  );
  protected readonly next = computed((): ListItem[] =>
    this.coming()
      .filter(this.isShown)
      .map((visit) => {
        const project = projectOf(visit.project);
        return {
          id: visit.id, icon: project.icon, iconAccent: project.accent, label: this.lang.text(visit.title),
          subtitle: `${this.lang.when(visit)} · ${firstName(visit.person)}`,
        };
      }),
  );
  /** The bars name the calendar's colours and choose what it shows. */
  protected readonly byProject = computed((): BarListItem[] =>
    projects.map((project) => {
      const value = this.entries().filter((visit) => visit.project === project.slug).length;
      return { id: project.slug, label: project.short, value, valueText: value === 1 ? this.t().countOne : this.t().count.replace('{n}', String(value)), accent: project.accent };
    }),
  );

  /** On a phone the calendar lists the chosen day itself, below the month. */
  protected showDay(day: Date): void {
    this.date.set(day);
    if (this.window?.matchMedia('(min-width: 48rem)').matches) this.view.set('day');
  }

  // ── One visit ──
  protected readonly open = signal(false);
  private readonly current = signal<Visit>(visits[0]);
  /** Stays after closing, so that the panel doesn't empty while it slides out. */
  protected readonly visit = this.current.asReadonly();
  protected readonly ahead = computed(() => this.visit().start > referenceDate);
  protected readonly about = computed((): ListItem[] => {
    const visit = this.visit();
    const person = personByName(visit.person);
    const project = projectOf(visit.project);
    return [
      {
        id: 'time', label: this.lang.days(visit.start, visit.end), icon: 'clock', iconAccent: 0,
        subtitle: visit.allDay ? this.kit().calendar.allDay : this.lang.span(visit.start, visit.end),
      },
      { id: 'person', label: person.name, subtitle: this.lang.text(person.role), avatar: person.initials, avatarColor: person.color },
      { id: 'project', label: this.lang.text(project.name), subtitle: this.lang.text(customerById(project.customer).name), icon: project.icon, iconAccent: project.accent },
    ];
  });
  protected readonly siblings = computed((): ListItem[] =>
    this.entries()
      .filter((visit) => visit.project === this.visit().project && visit.id !== this.visit().id)
      .map((visit) => ({ id: visit.id, label: this.lang.text(visit.title), subtitle: `${this.lang.when(visit)} · ${firstName(visit.person)}` })),
  );

  protected show(id: string): void {
    const visit = this.entries().find((entry) => entry.id === id);
    if (!visit) return;
    this.current.set(visit);
    this.open.set(true);
  }

  protected remove(): void {
    const visit = this.visit();
    const before = this.entries();
    this.open.set(false);
    this.entries.set(before.filter((entry) => entry !== visit));
    this.toasts.show({
      message: this.t().cancelled.replace('{name}', this.lang.text(visit.title)),
      duration: 6000,
      action: { label: this.t().undo, onClick: () => this.entries.set(before) },
    });
  }

  // ── A new visit ──
  protected readonly dialog = signal(false);
  protected readonly name = signal('');
  protected readonly inProject = signal(projects[0].slug);
  protected readonly person = signal(people[0].name);
  protected readonly startsAt = signal<Date | null>(null);
  protected readonly minutes = signal('60');
  private readonly tried = signal(false);
  protected readonly nameError = computed(() => (this.tried() && !this.name().trim() ? this.t().nameMissing : ''));
  protected readonly startError = computed(() => (this.tried() && !this.startsAt() ? this.t().startMissing : ''));
  protected readonly projectOptions = computed((): SelectOption[] => projects.map((p) => ({ value: p.slug, label: this.lang.text(p.name) })));
  protected readonly personOptions = computed((): SelectOption[] => people.map(({ name }) => ({ value: name, label: name })));
  protected readonly durations = computed((): SelectOption[] => {
    const t = this.t();
    return [
      { value: '30', label: t.halfHour },
      { value: '60', label: t.oneHour },
      { value: '120', label: t.twoHours },
      { value: '240', label: t.halfDay },
    ];
  });

  /** Starts on the day that the calendar shows, at nine. */
  protected start(): void {
    const day = this.view() === 'day' ? (this.date() ?? referenceDate) : new Date(2026, 10, 19);
    this.name.set('');
    this.tried.set(false);
    this.inProject.set(this.chosen()[0] ?? projects[0].slug);
    this.startsAt.set(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 9));
    this.dialog.set(true);
  }

  protected create(): void {
    this.tried.set(true);
    const name = this.name().trim();
    const start = this.startsAt();
    if (!name || !start) return;
    const visit: Visit = {
      id: `new-${this.entries().length}-${start.getTime()}`, title: { en: name, de: name }, project: this.inProject(), person: this.person(),
      start, end: new Date(start.getTime() + Number(this.minutes()) * 60_000),
    };
    this.entries.update((entries) => [...entries, visit].sort((a, b) => a.start.getTime() - b.start.getTime()));
    this.chosen.set([]);
    this.date.set(start);
    this.dialog.set(false);
    this.toasts.show({ message: this.t().created.replace('{name}', name), tone: 'success', duration: 4000 });
  }
}
