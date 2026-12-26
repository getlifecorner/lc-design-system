import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

/** What a badge means: every tone of the kit. */
export type BadgeTone = Tone;
export type BadgeSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * Badge component for displaying status, notifications, or counts.
 *
 * Use for a read-only status word or count. A tag the reader removes or clicks is `lc-chip`; a state without words is `lc-status-dot`.
 *
 * Features:
 * - `tone` says what it means (neutral, primary, success, warning, danger, info, pending)
 * - Multiple size options (xs, sm, md, lg)
 * - Pill-shaped rounded mode
 * - Optional wrapping for long, sentence-like labels (`wrap`)
 * - Content projection for labels or count values: 3.49 puts it in one
 *   inline label (`.lc-badge__label`), so mixed content keeps its spaces
 *   („Aufnahme läuft in <strong>FH-1209</strong>“); a projected `lc-icon`
 *   sits before the label, outside it (prefer `icon`)
 * - Since 3.49: `maxWidth` cuts a long label with an ellipsis and a `title`
 * - Since 3.50: with `maxWidth`, a projected element with the class
 *   `lc-badge__cut` is the only run that is cut; the rest stays visible
 *
 * @example
 * ```html
 * <lc-badge tone="primary" size="md">New</lc-badge>
 * <lc-badge tone="danger" size="sm" [rounded]="true">5</lc-badge>
 * ```
 */
@Component({
  selector: 'lc-badge',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None, // Required for dynamic tone class styling
})
export class BadgeComponent {
  /**
   * What the badge means. The tone colours the ground, the border and the label.
   * @default 'neutral'
   */
  tone = input<BadgeTone>('neutral');

  /**
   * Height of the badge: `xs` 18 px, `sm` 20 px, `md` 22 px or `lg` 28 px. The
   * text grows with it: 11, 12, 13 and 14 px. `md` suits a table or list row,
   * `sm` a count in a menu or a tab.
   * @default 'md'
   */
  size = input<BadgeSize>('md');

  /**
   * Whether the badge has fully rounded corners (pill shape).
   * @default false
   */
  rounded = input<boolean>(false);

  /**
   * Render a small leading status dot, filled in the label's `currentColor`,
   * before the label (the "● label" pattern). Purely additive.
   * @default false
   */
  dot = input<boolean>(false);

  /**
   * Let a long label wrap onto centred lines instead of staying on one line:
   * the fixed height becomes a minimum height, lines are 1.25 high, and the
   * badge is never wider than its container (a word wider than the container
   * breaks). With `rounded`, the corners keep the one-line pill radius, so a
   * two-line badge isn't clipped by half-circle ends. A label that fits looks
   * as before. Use it for sentence-like status labels, not for counts.
   * @default false
   */
  wrap = input<boolean>(false);

  /**
   * Leading decorative icon (since 3.44): an `lc-icon` name, drawn 1em square
   * in the label ink after the dot and before the label, with a gap of
   * `--lc-badge-gap` (default `0.4em` with an icon, `0` without; set it on the
   * badge or any ancestor, as `--lc-chip-gap`). The app registers the icon
   * (`provideLcIcons`). With `wrap` it stays on the first line.
   * @default undefined
   */
  icon = input<string | undefined>(undefined);

  /**
   * Caps the badge's width (since 3.49): any CSS length (`16rem`, `22ch`). The
   * label is cut on one line with an ellipsis, the dot and the icon stay
   * visible, and the badge's `title` is the label's whole text (not when the
   * `lc-badge` host has its own `title`); the text stays in the DOM for
   * assistive tech. Ignored with `wrap` (`wrap` wins: no ellipsis). A
   * percentage needs a container of definite width. 3.50: give one projected
   * element the class `lc-badge__cut` and only that run is cut (at least 2em
   * stay); the text before and after it (an end, a count) stays whole, e.g.
   * `Recording in <span class="lc-badge__cut">{{ name }}</span> · 3 objects`.
   * Without `maxWidth` the class has no effect. Empty: no cap.
   * @default ''
   */
  readonly maxWidth = input<string>('');

  /** Since 3.49: `maxWidth` applies (set, and no `wrap`). */
  protected readonly truncate = computed(() => !!this.maxWidth().trim() && !this.wrap());

  /** Since 3.49: the label's whole text as the `title` of a cut badge; null otherwise. */
  protected readonly autoTitle = signal<string | null>(null);

  private readonly label = viewChild<ElementRef<HTMLElement>>('label');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    // Since 3.49: the label's text, whitespace collapsed, read after render and
    // on every change of the projected content while the badge is cut. Not on
    // the server: prerendered HTML gets no `title`.
    afterRenderEffect((onCleanup) => {
      const label = this.label()?.nativeElement;
      if (!this.truncate() || !label || this.host.nativeElement.hasAttribute('title')) {
        this.autoTitle.set(null);
        return;
      }
      const read = () => this.autoTitle.set((label.textContent ?? '').replace(/\s+/g, ' ').trim() || null);
      read();
      if (typeof MutationObserver === 'undefined') return;
      const observer = new MutationObserver(read);
      observer.observe(label, { childList: true, characterData: true, subtree: true });
      onCleanup(() => observer.disconnect());
    });
  }

  /**
   * Computed CSS classes for the badge
   */
  badgeClasses = computed(() => {
    const classes = ['lc-badge'];

    classes.push(`lc-badge--${this.tone()}`);
    classes.push(`lc-badge--${this.size()}`);

    if (this.rounded()) {
      classes.push('lc-badge--rounded');
    }

    if (this.dot()) {
      classes.push('lc-badge--has-dot');
    }

    if (this.wrap()) {
      classes.push('lc-badge--wrap');
    }

    if (this.icon()) {
      classes.push('lc-badge--has-icon');
    }

    if (this.truncate()) {
      classes.push('lc-badge--truncate');
    }

    return classes.join(' ');
  });
}
