import {
  Component,
  ChangeDetectionStrategy,
  input,
  model,
  computed,
} from '@angular/core';

export interface StepperStep {
  readonly label: string;
  /**
   * A second line under the label. In the compact form (below 36rem of the stepper's width) the
   * description of the current step stands under its label (since 4.2).
   */
  readonly description?: string;
  readonly optional?: boolean;
}

export type StepState = 'pending' | 'current' | 'complete';

let nextStepperId = 0;

/**
 * Stepper component for multi-step wizard workflows.
 *
 * Use for steps the reader moves between with an active step; nodes that each
 * carry a status and are only read are `lc-pipeline`.
 *
 * Features:
 * - Horizontal and vertical orientations
 * - Current, complete, and pending step states
 * - Numbered step indicators with checkmark on completion
 * - Optional step descriptions and "optional" labels
 * - Linear mode restricting navigation to sequential steps
 * - Two-way active step binding
 * - Content projection for step body
 * - Accessible: steps are real buttons in an ordered list, the active step
 *   carries `aria-current="step"`, non-navigable steps are disabled
 *
 * @example
 * ```html
 * <lc-stepper [steps]="steps" [(activeStep)]="currentStep">
 *   <div>Step content here</div>
 * </lc-stepper>
 * ```
 */
@Component({
  selector: 'lc-stepper',
  standalone: true,
  imports: [],
  templateUrl: './stepper.component.html',
  styleUrl: './stepper.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperComponent {
  /** Step definitions */
  readonly steps = input.required<readonly StepperStep[]>();

  /**
   * Index of the active step (two-way bindable). `activeStepChange` fires once
   * for each real change, from a click, `next()` or `previous()`.
   * @default 0
   */
  readonly activeStep = model<number>(0);

  /**
   * Whether the user can reach only the completed steps and the current one.
   * With `false`, every step can be clicked, including later ones.
   * @default true
   */
  readonly linear = input<boolean>(true);

  /**
   * Layout of the steps.
   * @default 'horizontal'
   */
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');

  /**
   * Text shown under optional steps; it also ends the step's accessible name.
   * @default 'Optional'
   */
  readonly optionalLabel = input('Optional');

  /**
   * The compact line on phones (below 36rem of the stepper's width), with the
   * current label after it and its description below. Placeholders: `{n}` (1-based current step), `{m}`
   * (step count). Since 4.0.
   * @default 'Step {n} of {m}'
   */
  readonly progressLabel = input('Step {n} of {m}');

  /**
   * Accessible name template for each step button. Placeholders: `{n}`
   * (1-based step number), `{m}` (step count), `{label}`. The step's visible
   * description and `optionalLabel` follow the filled template,
   * comma-separated (`Step 2 of 3: Profile, Set up your profile`). Keep
   * `{label}` last, so that the name contains the visible text (WCAG 2.5.3).
   * @default 'Step {n} of {m}: {label}'
   */
  readonly stepAriaLabel = input('Step {n} of {m}: {label}');

  /** Per-instance id prefix so description ids stay unique across steppers */
  private readonly instanceId = `lc-stepper-${++nextStepperId}`;

  /** Computed total step count */
  readonly totalSteps = computed(() => this.steps().length);

  /** The compact line on phones: `progressLabel` with the current step filled in. */
  readonly progressText = computed(() =>
    this.progressLabel()
      .replace('{n}', String(Math.min(this.activeStep() + 1, this.totalSteps())))
      .replace('{m}', String(this.totalSteps())),
  );

  /** Whether we're on the first step */
  readonly isFirstStep = computed(() => this.activeStep() === 0);

  /** Whether we're on the last step */
  readonly isLastStep = computed(() => this.activeStep() === this.totalSteps() - 1);

  /** Get the state of a step */
  getStepState(index: number): StepState {
    const current = this.activeStep();
    if (index < current) return 'complete';
    if (index === current) return 'current';
    return 'pending';
  }

  /**
   * Whether the step at `index` can be activated by the user. In linear mode
   * only complete steps (and the current one) are reachable.
   */
  isStepNavigable(index: number): boolean {
    return !this.linear() || index <= this.activeStep();
  }

  /**
   * Accessible name for the step button at `index` (WCAG 2.5.3 Label in Name):
   * the filled `stepAriaLabel`, then the visible description and
   * `optionalLabel`, comma-separated, so the name contains the visible text. A
   * template that doesn't end with `{label}` gets the label after it.
   */
  getStepAriaLabel(index: number): string {
    const step = this.steps()[index];
    if (!step) return '';
    const template = this.stepAriaLabel();
    const name = template
      .replace('{n}', String(index + 1))
      .replace('{m}', String(this.totalSteps()))
      .replace('{label}', () => step.label);
    const label = template.trimEnd().endsWith('{label}') ? '' : step.label;
    return [name, label, step.description ?? '', step.optional ? this.optionalLabel() : '']
      .filter(Boolean)
      .join(', ');
  }

  /** Id of the description element (or null); the description is part of the step's name. */
  getDescriptionId(index: number): string | null {
    return this.steps()[index]?.description ? `${this.instanceId}-desc-${index}` : null;
  }

  /** Navigate to a specific step (only if navigable, see `isStepNavigable`) */
  goToStep(index: number): void {
    if (index === this.activeStep() || !this.isStepNavigable(index)) {
      return;
    }
    this.activeStep.set(index);
  }

  /** Go to next step */
  next(): void {
    const current = this.activeStep();
    if (current < this.totalSteps() - 1) {
      this.activeStep.set(current + 1);
    }
  }

  /** Go to previous step */
  previous(): void {
    const current = this.activeStep();
    if (current > 0) {
      this.activeStep.set(current - 1);
    }
  }

  /** Get CSS classes for step indicator */
  getStepClasses(index: number): string {
    const state = this.getStepState(index);
    const classes = ['lc-stepper__step'];
    classes.push(`lc-stepper__step--${state}`);
    if (!this.linear() || state === 'complete') {
      classes.push('lc-stepper__step--clickable');
    }
    return classes.join(' ');
  }

  /** Get CSS classes for connector line */
  getConnectorClasses(index: number): string {
    const classes = ['lc-stepper__connector'];
    if (index < this.activeStep()) {
      classes.push('lc-stepper__connector--complete');
    }
    return classes.join(' ');
  }
}
