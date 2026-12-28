import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ProgressBarComponent } from '@lifecorner/angular-ui-kit/progress-bar';

/** A named value on `lc-summary-band`, for example „Open tasks“ and „12“. */
export interface SummaryBandFigure {
  /** What the value is. */
  label: string;
  /** The value as it is shown, already formatted for the language. */
  value: string;
  /**
   * Spoken text of the value (since 4.2): `€3,420` is read as "3,420 euros". The shown
   * value is then hidden from assistive technology. `formatMoney()` returns both texts.
   */
  valueAriaLabel?: string;
}

/**
 * Size of the value on `lc-summary-band`: `'md'` (24 px, 28 px from 640 px band
 * width) for a sentence such as a greeting, `'lg'` (36 px, 44 px from 640 px band
 * width) for one number.
 */
export type SummaryBandValueSize = 'md' | 'lg';

/**
 * Arrangement of `lc-summary-band`: `'stacked'` (the figures below, in one row)
 * or `'split'` (the figures beside the value). A narrow band is always stacked.
 */
export type SummaryBandLayout = 'stacked' | 'split';

/**
 * Summary band (since 4.0): the most important number or sentence of a page on
 * one area in the brand colour, with up to four more figures.
 *
 * Use it once per page, right below the page's title. For a page with more than
 * four figures use cards with `lc-stat-trend`; for a website use `lc-hero`.
 *
 * The band is the same in both themes. Everything in its slots reads the colours
 * for a dark ground, so an outline button, a link, a status dot or a progress bar
 * needs no variant. It follows its own width, not the window's.
 *
 * Slots:
 * - `[slot=status]` (since 4.1): a status beside the value, an `lc-badge`
 *   (`[wrap]="true"` for more than two words) or
 *   `<span slot="status"><lc-status-dot tone="success" /> On track</span>`. It goes
 *   under the value where both don't fit, and it isn't part of the heading.
 * - `[slot=action]`: one or two buttons.
 * - the default slot: a hint, below the figures.
 *
 * @example
 * ```html
 * <lc-summary-band label="Left in November" value="€1,236" valueSize="lg"
 *                  [progress]="64" note="64% of the budget is spent"
 *                  layout="split" [figures]="[{ label: 'Budget', value: '€3,420' }]">
 *   <lc-badge slot="status" tone="success">On track</lc-badge>
 * </lc-summary-band>
 * ```
 */
@Component({
  selector: 'lc-summary-band',
  standalone: true,
  imports: [NgTemplateOutlet, ProgressBarComponent],
  templateUrl: './summary-band.component.html',
  styleUrl: './summary-band.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'lc-summary-band lc-band' },
})
export class SummaryBandComponent {
  /**
   * Small line above the value: what the number is, or a date.
   * @default undefined
   */
  readonly label = input<string>();

  /** The number or the sentence the band is about, already formatted. */
  readonly value = input.required<string>();

  /**
   * Spoken text of the value, for an amount or a short form (since 4.1):
   * `€1,236` is read as "1,236 euros". The shown value is then hidden from
   * assistive technology. `formatMoney()` returns both texts.
   * @default ''
   */
  readonly valueAriaLabel = input<string>('');

  /**
   * Size of the value: `md` for a sentence, `lg` for one number.
   * @default 'md'
   */
  readonly valueSize = input<SummaryBandValueSize>('md');

  /**
   * Text below the value and the bar; it wraps over as many lines as it needs.
   * @default undefined
   */
  readonly note = input<string>();

  /**
   * A share from 0 to 100, drawn as a bar below the value. Say the same in
   * `note`: the bar is a visual aid.
   * @default undefined
   */
  readonly progress = input<number>();

  /**
   * Accessible name of the bar. Without it the bar is hidden from assistive
   * technology, because `note` already says the share.
   * @default undefined
   */
  readonly progressAriaLabel = input<string>();

  /**
   * Up to four figures with a name each, as a description list.
   * @default []
   */
  readonly figures = input<readonly SummaryBandFigure[]>([]);

  /**
   * `stacked` puts the figures below in one row, `split` beside the value.
   * Below 640 px of its own width the band is always stacked.
   * @default 'stacked'
   */
  readonly layout = input<SummaryBandLayout>('stacked');

  /**
   * Makes label and value one heading of this level: 1 when the band is the
   * page's title (a start page with a greeting), else 2 to 6. Leave it out when the
   * page's title already names the band.
   * @default undefined
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>();
}
