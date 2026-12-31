import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  computed,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_ALERT_TRIANGLE, ICON_CHECK, ICON_POINT, ICON_X } from '@lifecorner/angular-ui-kit/icons';

/**
 * Status of a single pipeline node.
 * - complete: finished (mark colour, check)
 * - current:  in progress / active (tinted node with a mark ring)
 * - pending:  not started yet (track colour, muted label)
 * - warning:  needs attention (warning tone)
 * - error:    failed (danger tone)
 */
export type PipelineStatus =
  | 'complete'
  | 'current'
  | 'pending'
  | 'warning'
  | 'error';

export interface PipelineStep {
  /** Node label. */
  label: string;
  /** Optional secondary line under the label. */
  caption?: string;
  /** Status that drives the node color and default icon. */
  status: PipelineStatus;
  /** Optional icon (Tabler name) overriding the status default. */
  icon?: string;
  /** Optional opaque payload echoed back in `stepClick`. */
  id?: string;
}

/** `auto` (since 4.3): horizontal, and upright where the line's own nodes don't fit. */
export type PipelineOrientation = 'horizontal' | 'vertical' | 'auto';
export type PipelineSize = 'sm' | 'md';

/** Words read after a step's label by assistive technology, per status (since 3.63). */
export type PipelineStatusLabels = Record<PipelineStatus, string>;

/**
 * English defaults of `statusLabels` (since 3.63). An empty word reads nothing.
 * German: erledigt · läuft · (leer) · braucht Aufmerksamkeit · fehlgeschlagen.
 */
export const DEFAULT_PIPELINE_STATUS_LABELS: PipelineStatusLabels = {
  complete: 'done',
  current: 'in progress',
  pending: '',
  warning: 'needs attention',
  error: 'failed',
};

const STATUS_ICON: Record<PipelineStatus, string> = {
  complete: 'check',
  current: 'point',
  pending: '',
  warning: 'alert-triangle',
  error: 'x',
};

/**
 * Pipeline — a status timeline of connected process nodes.
 *
 * Use it for the stages of one flow, each with its own status. Dated entries
 * of a history are `lc-timeline`.
 *
 * Unlike {@link StepperComponent} (a navigation stepper whose states derive
 * from the active index), each pipeline node carries its own explicit status,
 * so it can show completed, current, pending, warning and error nodes in the
 * same chain — with an optional caption under each label.
 *
 * Since 3.63: `activeStep` makes the chain a read-only progress line of a flow
 * the system advances (Choose · Read · Check · Done): steps before it are done
 * (check), it is current (`aria-current="step"`, semibold label), the rest
 * pending (medium labels). Nothing is focusable and nothing emits. Every step's
 * state is read after its label (`statusLabels`, „Wählen, erledigt“), also in
 * status mode.
 *
 * Below a host width of 16rem (200 % text on a phone) a horizontal line stacks
 * vertically: with `activeStep` at every text size, since 4.2 without it too from
 * a text of 125 %. Such a line asks for 16rem where its place gives it no width (a
 * flex row, `width: fit-content`), and gets narrower in a column (since 4.2). Below
 * 7rem the label of such a stacked line stands below its node, not beside it (since 4.3).
 *
 * For a place that may be too narrow for the steps (cards in columns), set
 * `orientation="auto"` (since 4.3): the line stands upright only where a step has
 * less than 2.75rem.
 *
 * @example
 * ```html
 * <lc-pipeline
 *   [steps]="[
 *     { label: 'Connect', caption: 'Token valid', status: 'complete' },
 *     { label: 'Checkout', caption: '2 hours ago', status: 'complete' },
 *     { label: 'Analyze', caption: 'Running…', status: 'current' },
 *     { label: 'Graph', caption: 'Out of date', status: 'warning' }
 *   ]" />
 * ```
 */
@Component({
  selector: 'lc-pipeline',
  standalone: true,
  imports: [IconComponent, NgTemplateOutlet],
  viewProviders: [ɵprovideKitIcons([ICON_CHECK, ICON_ALERT_TRIANGLE, ICON_X, ICON_POINT])],
  templateUrl: './pipeline.component.html',
  styleUrls: ['./pipeline.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The frame inside is a size container (the line stacks below 16rem): in progress mode since 3.63, with
  // enlarged text for every horizontal line since 4.2, with `auto` at every size (4.3).
  host: {
    '[class.lc-pipeline-host--progress]': 'progress()',
    '[class.lc-pipeline-host--horizontal]': "orientation() !== 'vertical'",
    '[class.lc-pipeline-host--auto]': 'fits()',
  },
})
export class PipelineComponent {
  /** Ordered pipeline nodes. */
  readonly steps = input.required<readonly PipelineStep[]>();

  /**
   * Layout direction. A horizontal line needs the room of its nodes and gaps: five
   * `md` steps 172 px, five `sm` steps 116 px. In a narrower place, such as two cards
   * side by side on a phone, it widens the page: put the cards below each other, or
   * use `vertical`, or `auto` (since 4.3): horizontal, and upright where a step has
   * less than 2.75rem, so five steps below 252 px (`md`) or 236 px (`sm`). Below 7rem
   * `auto` puts the labels under the nodes, which `vertical` doesn't. With `auto` a
   * line in a place that gives it no width asks for 16rem. With `activeStep` a
   * horizontal line stands upright below 16rem anyway, and `auto` does the same.
   * Compare the stories *Long Labels DE*, *Progress in columns* and *Auto in columns*.
   * @default 'horizontal'
   */
  readonly orientation = input<PipelineOrientation>('horizontal');

  /**
   * Node/connector scale.
   * - md: default nodes (1.75rem)
   * - sm: compact spine — smaller nodes, thinner connectors, tighter grid
   * @default 'md'
   */
  readonly size = input<PipelineSize>('md');

  /** Whether nodes are clickable (emits `stepClick`). Ignored with `activeStep`. @default false */
  readonly clickable = input<boolean>(false);

  /**
   * The current step of a flow the system advances (since 3.63). A number makes
   * the chain a read-only progress line: steps before it are done (check), it
   * is current (`aria-current="step"`, semibold label), the rest pending
   * (medium labels); each step's `status` and `icon` and `clickable` are
   * ignored, and no element is focusable. Below 0 every step is pending, from
   * `steps.length` every step is done; then no step is current. `null`: the
   * steps' own statuses, as before.
   * @default null
   */
  readonly activeStep = input<number | null>(null);

  /**
   * Words read after a label by assistive technology (since 3.63), merged over
   * `DEFAULT_PIPELINE_STATUS_LABELS` (`done`, `in progress`, none for pending,
   * `needs attention`, `failed`). An empty word reads nothing. With
   * `activeStep` the current step's word is not used (`aria-current` is
   * announced). German: `{ complete: 'erledigt', current: 'läuft', warning:
   * 'braucht Aufmerksamkeit', error: 'fehlgeschlagen' }`.
   * @default {}
   */
  readonly statusLabels = input<Partial<PipelineStatusLabels>>({});

  /** Emitted when a node is activated (only when `clickable`). */
  readonly stepClick = output<PipelineStep>();

  /** Progress mode (since 3.63): `activeStep` is a number. */
  protected readonly progress = computed(() => typeof this.activeStep() === 'number');

  /** The line compares its place with its own nodes (since 4.3): `auto` without `activeStep`. */
  protected readonly fits = computed(() => this.orientation() === 'auto' && !this.progress());

  protected readonly hostClass = computed(
    () =>
      `lc-pipeline lc-pipeline--${this.orientation() === 'vertical' ? 'vertical' : 'horizontal'} lc-pipeline--size-${this.size()}` +
      (this.progress() ? ' lc-pipeline--progress' : '') +
      (this.fits() ? ' lc-pipeline--auto' : ''),
  );

  /** The words over the English defaults (since 3.63). */
  private readonly words = computed<PipelineStatusLabels>(() => ({ ...DEFAULT_PIPELINE_STATUS_LABELS, ...this.statusLabels() }));

  /** A step's status: its own, or (since 3.63, `activeStep`) done / current / pending by its index. */
  protected statusAt(index: number, step: PipelineStep): PipelineStatus {
    const active = this.activeStep();
    if (typeof active !== 'number') return step.status;
    if (index < active) return 'complete';
    return index === active ? 'current' : 'pending';
  }

  /** The word read after the label (since 3.63); none for the current step of a progress line. */
  protected wordFor(status: PipelineStatus): string {
    if (status === 'current' && this.progress()) return '';
    return this.words()[status] ?? '';
  }

  protected iconFor(step: PipelineStep, status: PipelineStatus = step.status): string {
    if (this.progress()) return STATUS_ICON[status];
    return step.icon ?? STATUS_ICON[status];
  }

  protected stepClass(status: PipelineStatus): string {
    return `lc-pipeline__step lc-pipeline__step--${status}`;
  }

  /** Whether a text is one word: no space, hyphen or soft hyphen to break at (since 4.1). */
  protected oneWord(text: string): boolean {
    return !/[\s\u00AD-]/.test(text.trim());
  }

  /** Whether that word has 8 letters or more: in English it breaks into two halves when its step is narrower (since 4.2). */
  protected longWord(text: string): boolean {
    return this.oneWord(text) && text.trim().length >= 8;
  }

  protected onActivate(step: PipelineStep): void {
    if (this.clickable() && !this.progress()) {
      this.stepClick.emit(step);
    }
  }
}
