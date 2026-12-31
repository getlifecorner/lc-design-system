import {
  ChangeDetectionStrategy,
  Component,
  input,
  computed,
} from '@angular/core';
import { injectLang, percentText } from '@lifecorner/angular-ui-kit/internal/a11y';
import { chartNameStart, ChartValueFormatter, fillLabel, toFinite } from '@lifecorner/angular-ui-kit/internal/chart';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';
import { placeGaugeValue } from './gauge-value';

/** Tone of the value arc. */
export type GaugeTone = Exclude<Tone, 'pending'>;
export type GaugeSize = 'sm' | 'md' | 'lg';

/**
 * Gauge component for displaying a value on a semicircular scale.
 *
 * Use for a reading on a scale from zero to a maximum, such as a load, with its ends shown; a share of work done is `lc-progress-ring`.
 *
 * Features:
 * - Semicircle arc with value and track segments
 * - A tone for the value (`tone`)
 * - Size presets (sm, md, lg)
 * - Configurable max value and suffix
 * - Optional numeric value display
 * - Responsive SVG rendering
 *
 * @example
 * ```html
 * <lc-gauge [value]="75" [max]="100" tone="primary" label="CPU" suffix="%" />
 * ```
 */
@Component({
  selector: 'lc-gauge',
  standalone: true,
  templateUrl: './gauge.component.html',
  styleUrls: ['./gauge.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GaugeComponent {
  /**
   * Value between 0 and max.
   * @default 0
   */
  value = input<number>(0);

  /**
   * Maximum value.
   * @default 100
   */
  max = input<number>(100);

  /**
   * Tone of the value arc.
   * @default 'primary'
   */
  tone = input<GaugeTone>('primary');

  /**
   * Size preset: the arc's diameter is 100, 160 or 220 px at most; the gauge takes
   * less than its cell, never more. With enlarged text it grows as a whole, as far as
   * its cell is wide (since 4.1). `sm` has room for a scale up to four figures; for
   * more use `formatValue` or turn `showScale` off.
   * @default 'md'
   */
  size = input<GaugeSize>('md');

  /**
   * Show the scale's ends, 0 and the maximum, under the two ends of the arc (4.0).
   * @default true
   */
  showScale = input<boolean>(true);

  /**
   * Label text below the value.
   * @default ''
   */
  label = input<string>('');

  /**
   * Unit after the value, such as '%' or '°C'. A percentage reads as the
   * language of the page writes it (since 4.0): "75%", in German "75 %".
   * @default '%'
   */
  suffix = input<string>('%');

  /**
   * Show the value in the center. One that would run into the ends of the scale or into the
   * arc gets smaller, in steps, and with many figures stands higher in the arc (since 4.3);
   * `formatValue` with a short form ("1.2 M") keeps a large number large.
   * @default true
   */
  showValue = input<boolean>(true);

  /**
   * Formats the displayed value. When set it replaces the default
   * `Math.round(value) + suffix` entirely (the suffix is not appended).
   * @default null
   */
  formatValue = input<ChartValueFormatter | null>(null);

  /**
   * Accessible name of the gauge. Defaults to a generated summary such as
   * "CPU: 72% of 100%", so assistive technology hears the value.
   * @default ''
   */
  ariaLabel = input<string>('');

  /**
   * The words the generated name starts with (since 4.1); German „Anzeige“. An empty string
   * leaves them and the colon out. Not used with `ariaLabel`, nor with `label`.
   * @default 'Gauge'
   */
  readonly chartLabel = input('Gauge');

  /**
   * The value and its maximum in the generated name (since 4.1); German „{value} von {max}“.
   * @default '{value} of {max}'
   */
  readonly valueOfLabel = input('{value} of {max}');

  private readonly SIZE_MAP: Record<GaugeSize, number> = { sm: 100, md: 160, lg: 220 };

  /** The value's font in px, and how much smaller each step for a wide value is. */
  private readonly VALUE_FONT: Record<GaugeSize, { font: number; step: number }> = {
    sm: { font: 20, step: 2 },
    md: { font: 32, step: 4 },
    lg: { font: 44, step: 4 },
  };

  protected readonly svgSize = computed(() => this.SIZE_MAP[this.size()]);
  protected readonly svgHeight = computed(() => {
    const s = this.svgSize();
    const sw = this.strokeW();
    const r = (s - sw * 2) / 2;
    // height = stroke padding + radius (arc) + text area
    return sw + r + 36;
  });
  protected readonly viewBox = computed(() => {
    const s = this.svgSize();
    return `0 0 ${s} ${this.svgHeight()}`;
  });

  protected readonly cx = computed(() => this.svgSize() / 2);
  protected readonly cy = computed(() => {
    const sw = this.strokeW();
    const r = (this.svgSize() - sw * 2) / 2;
    return sw + r;
  });
  protected readonly radius = computed(() => (this.svgSize() - this.strokeW() * 2) / 2);
  protected readonly strokeW = computed(() => {
    // A slim arc (4.0): the number is the hero, not the arc.
    const map: Record<GaugeSize, number> = { sm: 6, md: 8, lg: 12 };
    return map[this.size()];
  });

  protected readonly fraction = computed(() => {
    const m = toFinite(this.max()) || 1;
    return Math.min(Math.max(toFinite(this.value()) / m, 0), 1);
  });

  protected readonly trackD = computed(() => {
    const r = this.radius();
    const cxv = this.cx();
    const cyv = this.cy();
    return `M${cxv - r},${cyv} A${r},${r} 0 0 1 ${cxv + r},${cyv}`;
  });

  /** Where the value ends on the arc. */
  private readonly valueEnd = computed(() => {
    const r = this.radius();
    const angle = Math.PI * this.fraction();
    return `${this.cx() - r * Math.cos(angle)},${this.cy() - r * Math.sin(angle)}`;
  });

  protected readonly valueD = computed(() => {
    const r = this.radius();
    if (this.fraction() <= 0) return '';
    return `M${this.cx() - r},${this.cy()} A${r},${r} 0 0 1 ${this.valueEnd()}`;
  });

  /** The empty part, from the end of the value to the end of the scale (since 4.2): it has the edge of a field, so none shows beside the value. */
  protected readonly restD = computed(() => {
    const r = this.radius();
    if (this.fraction() >= 1) return '';
    return `M${this.valueEnd()} A${r},${r} 0 0 1 ${this.cx() + r},${this.cy()}`;
  });

  /** The baseline of the scale's ends (since 4.2): in `sm` clear of the figures of a wide value in the middle. */
  protected readonly scaleY = computed(() => this.cy() + (this.size() === 'sm' ? 15.5 : 14));

  private readonly lang = injectLang();

  protected formatted(value: number): string {
    const fmt = this.formatValue();
    if (fmt) return fmt(value);
    const suffix = this.suffix();
    return suffix === '%' ? percentText(toFinite(value), this.lang()) : `${Math.round(toFinite(value))}${suffix}`;
  }

  protected readonly displayValue = computed(() => this.formatted(this.value()));

  protected readonly effectiveAriaLabel = computed(() => {
    const explicit = this.ariaLabel();
    if (explicit) return explicit;
    const summary = fillLabel(this.valueOfLabel(), { value: this.displayValue(), max: this.formatted(this.max()) });
    return `${chartNameStart(this.label() || this.chartLabel())}${summary}`;
  });

  /** The value's font and baseline: a value that has no room beside the ends of the scale gives way (since 4.3). */
  private readonly valuePlace = computed(() => {
    const { font, step } = this.VALUE_FONT[this.size()];
    // In `sm` the ends stand clear below the figures, so only the arc is in the way.
    const besideEnds = this.showScale() && this.size() !== 'sm';
    return placeGaugeValue(this.displayValue(), {
      fontPx: font,
      baseline: 8,
      step,
      least: 10,
      middle: this.cx(),
      inner: this.radius() - this.strokeW() / 2,
      scaleBaseline: this.scaleY() - this.cy(),
      ends: besideEnds ? [this.formatted(0), this.formatted(this.max())] : [],
    });
  });

  protected readonly valueY = computed(() => this.cy() + this.valuePlace().baseline);

  // In units of the drawing: it grows with the text as a whole, so its texts stop at their size at 100 % (4.1).
  protected readonly valueFontSize = computed(() => {
    const px = this.valuePlace().fontPx;
    return `min(${px / 16}rem, ${px}px)`;
  });

  protected readonly labelFontSize = computed(() => {
    const map: Record<GaugeSize, string> = { sm: 'min(0.75rem, 12px)', md: 'min(0.8125rem, 13px)', lg: 'min(0.9375rem, 15px)' };
    return map[this.size()];
  });
}
