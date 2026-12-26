import { computed, signal } from '@angular/core';
import { injectLang, percentText } from '@lifecorner/angular-ui-kit/internal/a11y';

/** The limits and the step of a `ZoomControl`, in percent. */
export interface ZoomOptions {
  /** The buttons and the wheel stop here on the way down. */
  min?: number;
  /** The buttons and the wheel stop here on the way up. */
  max?: number;
  /** What one press of a button changes. */
  step?: number;
}

/**
 * The zoom of a viewer: its level, the factor that draws it and the text between its buttons.
 * The buttons stay in the viewer, because the toolbars differ in order, glyphs and styles.
 * Create it in the injection context of the component.
 */
export class ZoomControl {
  private readonly min: number;
  private readonly max: number;
  private readonly step: number;
  private readonly lang = injectLang();

  /** The level in percent. Not limited: a view fitted into its frame may be any size. */
  readonly level = signal(100);

  /** The level as a factor (1 = 100 %). */
  readonly factor = computed(() => this.level() / 100);

  /** The level as the page's language writes it, rounded: a fitted level is any fraction. */
  readonly text = computed(() => percentText(this.level(), this.lang()));

  constructor({ min = 25, max = 500, step = 25 }: ZoomOptions = {}) {
    this.min = min;
    this.max = max;
    this.step = step;
  }

  in(): void {
    this.by(this.step);
  }

  out(): void {
    this.by(-this.step);
  }

  /** Adds `change` percent, up to the limit in its direction. */
  by(change: number): void {
    this.level.update((level) =>
      change > 0 ? Math.min(level + change, this.max) : Math.max(level + change, this.min),
    );
  }

  reset(): void {
    this.level.set(100);
  }
}
