import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import type { ButtonFullWidth, ButtonHitArea, ButtonSize, ButtonTone, ButtonVariant } from './button.component';

/**
 * `lc-button` styling on a native link: `<a lcButton href="…">`.
 *
 * Use it for navigation that looks like a button — calls to action, "read more"
 * links, a language switch. The host *is* the anchor, so every native link
 * attribute (`href`, `hreflang`, `lang`, `rel`, `target`, `download`, `title`,
 * `aria-*`) passes through untouched, and the component adds no event
 * listeners: after server-side rendering or prerendering the markup is a plain
 * `<a class="btn btn-primary btn-md" href="…">` that works without JavaScript.
 * `routerLink` can sit on the same anchor for in-app navigation.
 *
 * Same forms, tones, sizes and modifiers as `lc-button` (it shares its stylesheet). A
 * link can't be disabled or busy: render plain text or an `lc-button` for that. An
 * `iconOnly` link needs an `aria-label`.
 * Labels wrap instead of overflowing. `--lc-button-overflow-wrap: anywhere` on a wrapping
 * row of links also breaks a single word that is wider than its line.
 *
 * @example
 * ```html
 * <a lcButton variant="primary" size="lg" href="/de/neuigkeiten">Schau uns beim Bauen zu</a>
 * <a lcButton variant="ghost" href="/en/security" hreflang="en" lang="en">English</a>
 * <a lcButton variant="outline" href="https://www.linkedin.com/in/…" rel="me">
 *   <lc-icon slot="icon-before" name="external-link" size="sm" [decorative]="true" />
 *   LinkedIn
 * </a>
 * ```
 */
@Component({
  // An attribute selector on purpose: the anchor must stay the element in the
  // DOM so native link behaviour and attributes are untouched.
  selector: 'a[lcButton]',
  imports: [NgTemplateOutlet],
  template: `
    <ng-content select="[slot='icon-before']" />
    @if (hasShortLabel()) {
      <span class="btn__label"><ng-container [ngTemplateOutlet]="label" /></span>
      <span class="btn__label-short" aria-hidden="true">{{ shortLabel() }}</span>
    } @else {
      <ng-container [ngTemplateOutlet]="label" />
    }
    <ng-content select="[slot='icon-after']" />
    <ng-template #label><ng-content /></ng-template>
  `,
  // The same stylesheet as lc-button: identical style text is registered once,
  // whichever of the two renders first.
  styleUrl: './button.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
  },
})
export class ButtonLinkComponent {
  /**
   * The form: `primary` is filled in the brand colour, `secondary` is a tint of it,
   * `outline` has a line, `ghost` neither, `link` looks like a link. On a band
   * (`lc-hero`, `lc-summary-band`, an own area with the class `lc-band`) the same
   * forms are white. On a selected or a hovered row of the kit `secondary`
   * stands on the plain surface; a row an app tints itself sets
   * `--lc-button-secondary-bg: var(--lc-surface)`.
   * @default 'primary'
   */
  readonly variant = input<ButtonVariant>('primary');
  /**
   * The meaning, on every form: it colours the fill of `primary`, the tint of `secondary`
   * and the text and the line of the others. Unset: the form's own look.
   * @default undefined
   */
  readonly tone = input<ButtonTone | undefined>(undefined);
  /**
   * Height and text size, as on `lc-button`.
   * @default 'md'
   */
  readonly size = input<ButtonSize>('md');
  /**
   * As wide as the container. `'mobile'`: only below 481 px viewport width (a media
   * query, so prerendered HTML is right). `iconOnly` and `inline` keep their size.
   * @default false
   */
  readonly fullWidth = input<ButtonFullWidth>(false);
  /**
   * Square link with an icon as its content; set `aria-label` on the anchor.
   * @default false
   */
  readonly iconOnly = input(false);
  /**
   * Text that flows with the copy around it. Pair with `variant="link"`.
   * @default false
   */
  readonly inline = input(false);
  /**
   * A `variant="link"` button that starts at the content's edge: no padding at the sides,
   * the target stays at least 44 × 44 px. `--lc-button-flush-align: end` for the end edge of
   * a row; `--lc-button-flush-min-height` lowers the height (never below 24 px); the height of a bordered button is `var(--lc-control-height-sm)` (sm), `var(--lc-control-height)` (md) and `var(--lc-control-height-lg)` (lg). Ignored on
   * other variants and with `iconOnly`.
   * @default false
   */
  readonly flush = input(false);
  /**
   * Shorter visible label below 768 px, e.g. "Early access" for "Ask for early access".
   * The accessible name stays the full label, so use a word of it; for an abbreviation
   * set an accessible name that contains both ("Open this page in English, EN", WCAG
   * 2.5.3). CSS only. Ignored with `iconOnly`.
   * @default ''
   */
  readonly shortLabel = input('');

  /**
   * Area that takes taps below 1024 px viewport width. `'touch'`: at least 44 × 44 px,
   * without changing the look or the layout, for a link that is under 44 px high. Buttons closer
   * than 44 px share the overlap; the later one takes it. An ancestor with `overflow: hidden` clips the extension. Ignored with `inline` and on a flush link.
   * @default 'visual'
   */
  readonly hitArea = input<ButtonHitArea>('visual');

  /** A non-blank `shortLabel` on a link that is not icon-only (since 3.56). */
  protected readonly hasShortLabel = computed(() => this.shortLabel().trim() !== '' && !this.iconOnly());

  /** Classes on the anchor; merged with the consumer's own `class`. */
  protected readonly hostClasses = computed(() => {
    const tone = this.tone();
    const classes = ['btn', `btn-${this.variant()}`, `btn-${this.size()}`];
    if (tone) classes.push(`btn-tone-${tone}`);
    if (this.iconOnly()) classes.push('btn-icon-only');
    if (this.fullWidth() === true) classes.push('btn-full-width');
    if (this.fullWidth() === 'mobile') classes.push('btn-full-width-mobile');
    if (this.inline()) classes.push('btn-inline');
    if (this.flush()) classes.push('btn-flush');
    // `inline` and a flush link keep their own target.
    if (
      this.hitArea() === 'touch' &&
      !this.inline() &&
      !(this.flush() && this.variant() === 'link' && !this.iconOnly())
    ) {
      classes.push('btn-hit-touch');
    }
    return classes.join(' ');
  });
}
