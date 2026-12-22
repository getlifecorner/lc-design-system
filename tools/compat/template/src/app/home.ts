import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  AccordionComponent, AlertComponent, AreaChartComponent, AvatarComponent, AvatarGroupComponent,
  BadgeComponent, BarChartComponent, BreadcrumbsComponent, ButtonComponent, CalloutComponent,
  CardComponent, CheckboxComponent, ChipComponent, ChoicePromptComponent, CodeBlockComponent,
  ContainerComponent, DescriptionListComponent, DiffViewerComponent, DividerComponent,
  DonutChartComponent, DrawerComponent, EmptyStateComponent, FooterComponent, FunnelChartComponent,
  GanttChartComponent, GaugeComponent, HeaderComponent, HeatmapComponent, HeroComponent,
  IconComponent, InputComponent, KanbanBoardComponent, LineChartComponent, ListComponent,
  LogoComponent, MarkdownComponent, MenuComponent, ModalComponent, NextStepCardComponent,
  NotificationCenterComponent, NumberInputComponent, PageHeaderComponent, PaginationComponent,
  PieChartComponent, PipelineComponent, ProgressBarComponent, ProgressRingComponent,
  RadarChartComponent, RatingComponent, ScatterPlotComponent, SectionComponent, SelectComponent,
  SkeletonComponent, SliderComponent, SparklineComponent, SpinnerComponent, StackComponent,
  StackedBarChartComponent, StageListComponent, StatTrendComponent, StatusDotComponent,
  StepperComponent, SwitchComponent, TabComponent, TabsComponent, TableComponent,
  TagInputComponent, TextareaComponent, TimelineComponent, ToggleGroupComponent,
  ToolbarComponent, TooltipDirective, TreeViewComponent, TypographyComponent,
  WaterfallChartComponent, ToastComponent,
  type BreadcrumbItem, type Toast, type ChoicePromptOption, type DescriptionListItem, type FooterSection,
  type GanttTask, type KanbanColumn, type ListItem, type Notification, type PipelineStep,
  type SelectOption, type StageItem, type StepperStep, type TableColumn, type TimelineItem,
  type ToggleOption, type TreeNode,
} from '@lifecorner/angular-ui-kit';
import { ButtonLinkComponent, type HeaderNavItem } from '@lifecorner/angular-ui-kit';
import {
  AppPageComponent, AppShellComponent, BottomNavComponent, CopyFieldComponent, ProviderButtonComponent,
  RadioComponent, RadioGroupComponent, type BottomNavItem,
} from '@lifecorner/angular-ui-kit';
import { CheckboxGroupComponent } from '@lifecorner/angular-ui-kit';
import { Probe36 } from './probe-36';
import { Probe38 } from './probe-38';
import { Probe39 } from './probe-39';
import { Probe310 } from './probe-310';
import { Probe311 } from './probe-311';
import { Probe3112 } from './probe-3112';
import { Probe312 } from './probe-312';
import { Probe313 } from './probe-313';
import { Probe314 } from './probe-314';
import { Probe315 } from './probe-315';
import { Probe316 } from './probe-316';
import { Probe321 } from './probe-321';
import { Probe322 } from './probe-322';
import { Probe3252 } from './probe-3252';
import { Probe3272 } from './probe-3272';
import { Probe328 } from './probe-328';
import { Probe329 } from './probe-329';
import { Probe330 } from './probe-330';
import { Probe333 } from './probe-333';
import { Probe336 } from './probe-336';
import { Probe339 } from './probe-339';
import { Probe340 } from './probe-340';
import { Probe342 } from './probe-342';
import { Probe343 } from './probe-343';
import { Probe344 } from './probe-344';
import { Probe345 } from './probe-345';
import { Probe346 } from './probe-346';
import { Probe347 } from './probe-347';
import { Probe348 } from './probe-348';
import { Probe350 } from './probe-350';
import { Probe351 } from './probe-351';
import { Probe354 } from './probe-354';
import { Probe355 } from './probe-355';
import { Probe356 } from './probe-356';
import { Probe357 } from './probe-357';
import { Probe358 } from './probe-358';
import { Probe359 } from './probe-359';
import { Probe360 } from './probe-360';
import { Probe361 } from './probe-361';
import { Probe362 } from './probe-362';
import { Probe363 } from './probe-363';
import { Probe364 } from './probe-364';
import { Probe365 } from './probe-365';

/**
 * The broad page (route `''`): every component, imported from the PRIMARY
 * entry `@lifecorner/angular-ui-kit`, as consumers did before 3.5.
 */
@Component({
  selector: 'lc-compat-home',
  imports: [
    AccordionComponent, AlertComponent, AreaChartComponent, AvatarComponent, AvatarGroupComponent,
    BadgeComponent, BarChartComponent, BreadcrumbsComponent, ButtonComponent, CalloutComponent,
    CardComponent, CheckboxComponent, ChipComponent, ChoicePromptComponent, CodeBlockComponent,
    ContainerComponent, DescriptionListComponent, DiffViewerComponent, DividerComponent,
    DonutChartComponent, DrawerComponent, EmptyStateComponent, FooterComponent, FunnelChartComponent,
    GanttChartComponent, GaugeComponent, HeaderComponent, HeatmapComponent, HeroComponent,
    IconComponent, InputComponent, KanbanBoardComponent, LineChartComponent, ListComponent,
    LogoComponent, MarkdownComponent, MenuComponent, ModalComponent, NextStepCardComponent,
    NotificationCenterComponent, NumberInputComponent, PageHeaderComponent, PaginationComponent,
    PieChartComponent, PipelineComponent, ProgressBarComponent, ProgressRingComponent,
    RadarChartComponent, RatingComponent, ScatterPlotComponent, SectionComponent, SelectComponent,
    SkeletonComponent, SliderComponent, SparklineComponent, SpinnerComponent, StackComponent,
    StackedBarChartComponent, StageListComponent, StatTrendComponent, StatusDotComponent,
    StepperComponent, SwitchComponent, TabComponent, TabsComponent, TableComponent,
    TagInputComponent, TextareaComponent, TimelineComponent, ToggleGroupComponent,
    ToolbarComponent, TooltipDirective, TreeViewComponent, TypographyComponent,
    WaterfallChartComponent,
    ButtonLinkComponent,
    // 3.19.1 (request 025)
    ToastComponent,
    // 3.3
    AppPageComponent, AppShellComponent, BottomNavComponent, CopyFieldComponent, ProviderButtonComponent,
    RadioComponent, RadioGroupComponent,
    // 3.41 (request 061)
    CheckboxGroupComponent,
    // 3.6 (request 002)
    Probe36,
    // 3.8 (request 005)
    Probe38,
    // 3.9 (request 006)
    Probe39,
    // 3.10 (request 008)
    Probe310,
    // 3.11.1 (request 011)
    Probe311,
    // 3.11.2 (request 012)
    Probe3112,
    // 3.12 (request 016)
    Probe312,
    // 3.13 (request 017)
    Probe313,
    // 3.14 (request 019)
    Probe314,
    // 3.15 (request 020)
    Probe315,
    // 3.16 (request 022)
    Probe316,
    // 3.21 (request 028)
    Probe321,
    // 3.22 (request 030)
    Probe322,
    // 3.25.2 (request 040)
    Probe3252,
    // 3.27.2 (request 044)
    Probe3272,
    // 3.28 (request 045)
    Probe328,
    // 3.29 (request 046)
    Probe329,
    // 3.30 (request 047)
    Probe330,
    // 3.33 (request 052)
    Probe333,
    // 3.36 (request 056)
    Probe336,
    // 3.39 (request 059)
    Probe339,
    // 3.40 (request 060)
    Probe340,
    // 3.42 (request 062)
    Probe342,
    // 3.43 (request 063)
    Probe343,
    // 3.44 (request 064)
    Probe344,
    // 3.45 (request 065)
    Probe345,
    // 3.46 (request 066)
    Probe346,
    // 3.47 (request 067)
    Probe347,
    // 3.48 (request 068)
    Probe348,
    // 3.50 (request 071)
    Probe350,
    // 3.51 (request 072)
    Probe351,
    // 3.54 (request 075)
    Probe354,
    // 3.55 (request 076)
    Probe355,
    // 3.56 (request 077)
    Probe356,
    // 3.57 (request 078)
    Probe357,
    // 3.58 (request 079)
    Probe358,
    // 3.59 (request 082)
    Probe359,
    Probe360,
    Probe361,
    // 3.62 (request 086)
    Probe362,
    Probe363,
    // 3.64 (request 089)
    Probe364,
    // 3.65 (request 090)
    Probe365,
  ],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly checked = signal(true);
  protected readonly role = signal('member');
  protected readonly roles = signal<string[]>(['controlling']);
  protected readonly bottomNav: BottomNavItem[] = [
    { id: 'today', label: 'Heute', icon: 'home', route: '/' },
    { id: 'household', label: 'Haushalt', icon: 'users', route: '/household' },
  ];
  protected readonly volume = signal(40);
  protected readonly selectOptions: SelectOption[] = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
  ];
  protected readonly toggleOptions: ToggleOption[] = [
    { value: 'day', label: 'Tag' },
    { value: 'week', label: 'Woche' },
  ];
  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Name', sortable: true },
    // 3.17 (request 021): an end-aligned number column, classes in the server HTML.
    { key: 'amount', label: 'Betrag', align: 'end' },
  ];
  protected readonly rows = [
    { name: 'Strom', amount: 82 },
    { name: 'Internet', amount: 39 },
  ];
  protected readonly listItems: ListItem[] = [{ id: '1', label: 'Vertrag', subtitle: 'läuft' }];
  protected readonly dlItems: DescriptionListItem[] = [{ term: 'Status', value: 'aktiv' }];
  protected readonly tree: TreeNode[] = [{ name: 'src', children: [{ name: 'main.ts' }] }];
  protected readonly timeline: TimelineItem[] = [{ title: 'Erstellt', state: 'success' }];
  protected readonly pipeline: PipelineStep[] = [
    { label: 'Plan', status: 'complete' },
    { label: 'Bau', status: 'current' },
    { label: 'Test', status: 'pending' },
  ];
  protected readonly steps: StepperStep[] = [{ label: 'Eins' }, { label: 'Zwei' }];
  protected readonly stages: StageItem[] = [{ label: 'Offen', value: 3 }];
  protected readonly kanban: KanbanColumn[] = [
    { id: 'todo', title: 'To do', cards: [{ id: 'c1', title: 'Karte', labels: [] }] },
  ];
  protected readonly notifications: Notification[] = [
    { id: 'n1', title: 'Hinweis', timestamp: new Date('2026-10-10T10:00:00Z') },
  ];
  protected readonly choices: ChoicePromptOption[] = [
    { id: 'yes', label: 'Ja', recommended: true },
    { id: 'no', label: 'Nein' },
  ];
  protected readonly gantt: GanttTask[] = [
    { id: 't1', title: 'Phase 0', start: '2026-10-01', end: '2026-10-20' },
  ];
  protected readonly breadcrumbs: BreadcrumbItem[] = [{ label: 'Start', url: '/' }, { label: 'Seite' }];
  protected readonly footerSections: FooterSection[] = [
    { title: 'Seiten', links: [{ label: 'Sicherheit', href: '/de/sicherheit', current: true }] },
    { title: 'Mitverfolgen', links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/', rel: 'me' }] },
  ];
  protected readonly navItems: HeaderNavItem[] = [
    { label: 'Sicherheit', href: '/de/sicherheit', current: true },
    { label: 'Roadmap', href: '/de/roadmap' },
  ];
  protected readonly markdown = 'Ein [Link](https://example.org) in **Fließtext** mit Vermittlungsprämien.';
  // 3.19.1 (request 025): a toast placed directly, not through the outlet.
  protected readonly toast: Toast = {
    id: 'compat-toast',
    message: 'Benachrichtigungseinstellungen gespeichert.',
    variant: 'success',
    position: 'top-right',
    duration: 0,
    showCloseButton: true,
  };
}
