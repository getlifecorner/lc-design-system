import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormField, email, form, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { AccordionComponent, AccordionGroupComponent } from '@lifecorner/angular-ui-kit/accordion';
import { AlertComponent } from '@lifecorner/angular-ui-kit/alert';
import { AvatarComponent } from '@lifecorner/angular-ui-kit/avatar';
import { AvatarGroupComponent, type AvatarGroupItem } from '@lifecorner/angular-ui-kit/avatar-group';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { ContainerComponent } from '@lifecorner/angular-ui-kit/container';
import { DeviceFrameComponent, DeviceFrameNotesComponent } from '@lifecorner/angular-ui-kit/device-frame';
import { DividerComponent } from '@lifecorner/angular-ui-kit/divider';
import { EmailInputComponent } from '@lifecorner/angular-ui-kit/email-input';
import { HeroComponent } from '@lifecorner/angular-ui-kit/hero';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { IconTileComponent } from '@lifecorner/angular-ui-kit/icon-tile';
import { ListComponent, type ListItem } from '@lifecorner/angular-ui-kit/list';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { NoteComponent } from '@lifecorner/angular-ui-kit/note';
import { PictureComponent } from '@lifecorner/angular-ui-kit/picture';
import { ProgressBarComponent } from '@lifecorner/angular-ui-kit/progress-bar';
import { ProviderButtonComponent } from '@lifecorner/angular-ui-kit/provider-button';
import { RatingComponent } from '@lifecorner/angular-ui-kit/rating';
import { SectionComponent } from '@lifecorner/angular-ui-kit/section';
import { SpacerComponent } from '@lifecorner/angular-ui-kit/spacer';
import { StackComponent } from '@lifecorner/angular-ui-kit/stack';
import { StepsComponent, type StepsStep } from '@lifecorner/angular-ui-kit/steps';
import { TypographyComponent } from '@lifecorner/angular-ui-kit/typography';
import { areaAndHours } from '../../data/report';
import { company, customerById, people, personByName, projectOf, projects, rating, services, tasks } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';
import { WorkspacePreview } from './workspace-preview';

/** The website of the sample company: what it does, its workspace, and how a project runs. */
@Component({
  selector: 'demo-start-page',
  imports: [
    AccordionComponent, AccordionGroupComponent, AlertComponent, AvatarComponent, AvatarGroupComponent, ButtonComponent, ButtonLinkComponent, CardComponent, ContainerComponent, DeviceFrameComponent,
    DeviceFrameNotesComponent, DividerComponent, EmailInputComponent, FormField, HeroComponent, IconComponent, IconTileComponent, ListComponent, ModalComponent, NoteComponent, PictureComponent,
    ProgressBarComponent, ProviderButtonComponent, RatingComponent, RouterLink, SectionComponent, SpacerComponent, StackComponent, StepsComponent, TypographyComponent, WorkspacePreview,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './start-page.html',
  styleUrl: './start-page.scss',
})
export class StartPage {
  protected readonly lang = inject(LangService);
  protected readonly t = computed(() => this.lang.t().start);
  protected readonly kit = this.lang.kit;
  private readonly router = inject(Router);
  protected readonly company = company;
  protected readonly people = people;
  protected readonly rating = rating;

  protected readonly crew = computed((): AvatarGroupItem[] => people.map((person) => ({ name: person.name, color: person.color })));

  protected readonly facts = computed(() => {
    const t = this.t();
    const area = areaAndHours.reduce((sum, project) => sum + project.area, 0);
    return [
      { value: `${projects.length}`, label: t.factProjects },
      { value: `${area.toLocaleString(this.lang.locale())}\u00a0m²`, label: t.factArea },
      { value: `${services.length}`, label: t.factServices },
      { value: rating.value.toLocaleString(this.lang.locale()), label: t.factRating },
    ];
  });

  protected readonly services = computed(() =>
    services.map((service, i) => ({ id: service.id, icon: service.icon, accent: ([4, 3, 5, 1, 6, 2] as const)[i], name: this.lang.text(service.name), text: this.lang.text(service.text) })),
  );

  protected readonly points = computed((): ListItem[] => {
    const t = this.t();
    return [
      { id: 'state', icon: 'chart-bar', iconAccent: 1, label: t.point1, description: t.point1Text },
      { id: 'questions', icon: 'users', iconAccent: 3, label: t.point2, description: t.point2Text },
      { id: 'money', icon: 'wallet', iconAccent: 4, label: t.point3, description: t.point3Text },
    ];
  });

  /** The phone shows one project: the one that needs somebody today. */
  protected readonly project = projectOf('halmgrund-green-roof');
  protected readonly projectTasks = computed((): ListItem[] =>
    tasks.filter((task) => task.project === this.project.slug).slice(0, 3).map((task) => ({ id: task.id, avatar: personByName(task.assignee).initials, avatarColor: personByName(task.assignee).color, label: this.lang.text(task.title), subtitle: task.assignee })),
  );

  protected readonly steps = computed((): StepsStep[] => {
    const t = this.t();
    return [
      { label: t.step1, description: t.step1Text },
      { label: t.step2, description: t.step2Text },
      { label: t.step3, description: t.step3Text },
      { label: t.step4, description: t.step4Text },
    ];
  });

  protected readonly work = computed(() =>
    ([['morgenbucht-roof-garden', 'raised-beds'], ['halmgrund-green-roof', 'grasses'], ['rotkessel-terrace', 'terrace']] as const).map(([slug, picture]) => {
      const project = projectOf(slug);
      const { area } = areaAndHours[projects.indexOf(project)];
      return { slug, src: `sample/sketch-${picture}.svg`, name: this.lang.text(project.name), icon: project.icon, accent: project.accent, text: `${this.lang.text(customerById(project.customer).name)} · ${area}\u00a0m²` };
    }),
  );

  protected readonly questions = computed(() => {
    const t = this.t();
    return [[t.q1, t.a1], [t.q2, t.a2], [t.q3, t.a3], [t.q4, t.a4], [t.q5, t.a5]];
  });

  // ── Early access ──
  private readonly request = signal({ email: '' });
  protected readonly requestForm = form(this.request, (p) => {
    required(p.email, { message: () => this.kit().email.required });
    email(p.email, { message: () => this.kit().email.invalid });
  });
  /** The address the request went out for; the answer then stands in place of the form. */
  protected readonly sentTo = signal('');

  protected send(): void {
    void submit(this.requestForm, {
      action: async () => this.sentTo.set(this.request().email),
      onInvalid: (field) => field().errorSummary()[0]?.fieldTree().focusBoundControl(),
    });
  }

  // ── Signing in ──
  protected readonly signInOpen = signal(false);

  protected signIn(): void {
    this.signInOpen.set(false);
    void this.router.navigateByUrl('/overview');
  }
}
