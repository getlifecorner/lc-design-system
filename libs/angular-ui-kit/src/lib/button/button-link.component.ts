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
 * For a description, set `aria-describedby` on the anchor itself; unlike
 * `lc-button` there is no `ariaDescribedBy` input (since 3.26). `routerLink`
 * can sit on the same anchor for in-app navigation.
 *
 * Same variants, sizes and modifiers as `lc-button` (it shares its stylesheet).
 * Use `size="lg"` (48.5 px) where the link must meet the 44 px touch target. A link
 * cannot be disabled or busy — render plain text or an `lc-button` for those
 * states. An `iconOnly` link needs an `aria-label`.
 *
 * CSS hook `--lc-btn-overflow-wrap` (`break-word | anywhere`, default
 * `break-word`): `anywhere` lets a single word wider than the button's line
 * break inside the word, so the button stays inside its container (WCAG 1.4.10
 * at 320 px or 200 % text). Set it on the button, the `lc-button` host or an
 * ancestor that is a wrapping row or a column. In a non-wrapping row it lets a
 * one-word button shrink with its neighbours, which is why the default stays
 * `break-word`. The kit sets it in `lc-footer`'s link row, the page-header
 * actions, the next-step-card's narrow actions, the narrow alert's actions and
 * the `lc-hero` body and footer slot (since 3.56).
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
  // Since 3.56: with a short label the label is wrapped, so CSS can swap the
  // two below 768 px; the default content is projected once, through #label.
  // Whitespace-only text between the tags is dropped by the compiler.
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
   * Visual variant. `inverse` is a white pill with dark ink and a white focus
   * ring for dark, coloured or image backgrounds that don't follow the theme,
   * such as the default `lc-hero` bands (primary, neutral, info, accent-purple,
   * accent-violet). It looks the same in both themes. Not for light backgrounds
   * or `variant="light"` heroes. CSS hook `--lc-button-inverse-fg` (default
   * `#0d353d`) sets its ink; keep 4.5:1 on white. `inverse-outline`
   * (since 3.36) is the quieter link beside it on the same bands: white text
   * and keyline on a dark translucent fill, the same sizes and height.
   * `inverse-ghost` (since 3.56) is the text link on the same bands and on a
   * dark header (`theme="dark"`): white label and icons, no fill or border at
   * rest; hover and active add a 24 % / 36 % #111827 tint and an underline; the
   * inverse focus ring. Same sizes and heights (lg 48.5 px). Not for light
   * bands.
   * @default 'primary'
   */
  readonly variant = input<ButtonVariant>('primary');
  /**
   * Colour tone of `variant="outline"`, as on `lc-button`: `'primary'` sets
   * text and border to the primary colour (`--color-primary-700` / `-600`;
   * hover `--color-surface-selected`, active `--color-primary-200`). Other
   * variants ignore it.
   * @default 'neutral'
   */
  readonly tone = input<ButtonTone>('neutral');
  /** Size, as on `lc-button`. `lg` (48.5 px high) meets the 44 px touch target. */
  readonly size = input<ButtonSize>('md');
  /**
   * Stretches the link to its container's width. `'mobile'` (since 3.60): full
   * width below 481 px viewport width, natural width from 481 px (the mail
   * rule); CSS only (a media query), so prerendered HTML is right before
   * JavaScript runs. Ignored with `shape="row"`; `iconOnly` keeps its square
   * size and `inline` its text flow, as with `true`.
   * @default false
   */
  readonly fullWidth = input<ButtonFullWidth>(false);
  /** Square icon-only link. Give the anchor an `aria-label`. */
  readonly iconOnly = input(false);
  /**
   * Flow with the surrounding text instead of forming a pill (inherits font
   * size, weight and line-height). Pair with `variant="link"`.
   */
  readonly inline = input(false);
  /**
   * Drop the inline padding so a `variant="link"` link sits flush with the
   * content edge: the label starts at the edge, and the link keeps its height
   * and a 44 × 44 px minimum target. At the end edge of a row, set the CSS hook
   * `--lc-btn-flush-align: end` (default `start`) on the link or an ancestor:
   * every line of the label then ends at the edge. Since 3.60: the CSS hook
   * `--lc-btn-flush-min-height` (default `var(--size-min-touch-height,
   * 2.75rem)`, 44 px) sets the minimum height; `0` makes it as high as its text
   * and block padding (sm 33.5 px, md 40), 2 px lower than a bordered button of
   * the same size; as high as that button: sm `calc(2.09375rem + 2px)` (35.5
   * px), md `calc(2.5rem + 2px)` (42), lg `calc(2.90625rem + 2px)` (48.5),
   * exact at any root font size. It never goes below 24 px (WCAG 2.5.8). It
   * inherits: set it on the link or an ancestor, inside your own media query
   * for desktop-only use. Ignored on other variants and with `iconOnly`
   * (since 3.9).
   * @default false
   */
  readonly flush = input(false);
  /**
   * Shorter visible label below 768 px (since 3.56), e.g. "Frühzugang" for
   * "Frühzugang anfragen". CSS only (viewport query), so it holds in prerendered
   * HTML. The accessible name stays the full label (or `aria-label`) at every
   * width: the short text is `aria-hidden`, and below 768 px the full label is
   * visually hidden but still read. Use a word of the full label; for an
   * abbreviation ("EN" for "English") set an `aria-label` that contains both,
   * e.g. "Open this page in English, EN" (WCAG 2.5.3; not in parentheses, which
   * label-in-name checks such as axe drop). Ignored with `iconOnly`; blank = no
   * short label.
   * @default ''
   */
  readonly shortLabel = input('');

  /**
   * Hit area below 1024 px viewport width (since 3.64). `'touch'` extends the
   * area that takes taps and clicks to at least 44 × 44 px, centred on the
   * button, without changing its look or the layout: `sm` (35.5 px high) gains
   * 4.25 px above and below, `md` (42 px) 1 px, an icon-only `sm` (30 px) 7 px
   * on every side. From 1024 px, and where the button is 44 px or more, the
   * area is the button. Buttons closer than 44 px share the overlap
   * `44 − (size + gap)` and the later button takes it, so give every button of
   * a row the same value. An ancestor with `overflow: hidden` clips the
   * extension. Ignored with `shape="row"`, `inline` and on a flush link, which
   * keep their own target. `'visual'`: the area is the button.
   * @default 'visual'
   */
  readonly hitArea = input<ButtonHitArea>('visual');

  /** A non-blank `shortLabel` on a link that is not icon-only (since 3.56). */
  protected readonly hasShortLabel = computed(() => this.shortLabel().trim() !== '' && !this.iconOnly());

  /** Classes on the anchor; merged with the consumer's own `class`. */
  protected readonly hostClasses = computed(() => {
    const classes = ['btn', `btn-${this.variant()}`, `btn-${this.size()}`];
    if (this.iconOnly()) classes.push('btn-icon-only');
    if (this.fullWidth() === true) classes.push('btn-full-width');
    if (this.fullWidth() === 'mobile') classes.push('btn-full-width-mobile');
    if (this.inline()) classes.push('btn-inline');
    if (this.flush()) classes.push('btn-flush');
    if (this.variant() === 'outline' && this.tone() === 'primary') classes.push('btn-tone-primary');
    // Since 3.64: not on `inline` or a flush link, which keep their own target.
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
