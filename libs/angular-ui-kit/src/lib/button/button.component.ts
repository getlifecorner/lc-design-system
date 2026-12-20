import {
  Component,
  input,
  output,
  computed,
  ViewChild,
  ElementRef,
  ChangeDetectionStrategy,
  ViewEncapsulation,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'link'
  | 'danger'
  | 'warning'
  | 'info'
  | 'inverse'
  | 'inverse-outline'
  | 'inverse-ghost';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';
export type ButtonType = 'button' | 'submit' | 'reset';

/**
 * Width of a button (since 3.60): `true` stretches it to its container, `false`
 * keeps its natural width, `'mobile'` stretches it below 481 px viewport width
 * only (the mail rule).
 */
export type ButtonFullWidth = boolean | 'mobile';

/**
 * Colour tone of `variant="outline"` (since 3.15). `primary`: text and border
 * in the primary colour. Other variants ignore it.
 */
export type ButtonTone = 'neutral' | 'primary';

/** Value of `aria-pressed` for a toggle button (since 3.42). */
export type ButtonAriaPressed = boolean | 'mixed';

/** Value of `aria-haspopup` for a popup trigger (since 3.42). */
export type ButtonAriaHasPopup = boolean | 'menu' | 'listbox' | 'tree' | 'grid' | 'dialog';

/**
 * Shape of the button (since 3.44). `pill`: as before. `row`: a bare row body
 * (no fill, border or hover fill, small radius, inset focus ring).
 */
export type ButtonShape = 'pill' | 'row';

/**
 * Hit area of a button (since 3.64): `'visual'` is the button itself, `'touch'`
 * at least 44 × 44 px below 1024 px viewport width.
 */
export type ButtonHitArea = 'visual' | 'touch';

@Component({
  selector: 'lc-button',
  standalone: true,
  imports: [NgClass, NgTemplateOutlet],
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
  encapsulation: ViewEncapsulation.None, // Required for dynamic variant class styling
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Since 3.55: `title` is an input, so a static `title="…"` stayed on the host
    // as a second tooltip over the whole component; the inner `<button>` keeps it
    // (`effectiveTitle()`).
    '[attr.title]': 'null',
  },
})
/**
 * Button component for user actions and form submissions.
 *
 * Features:
 * - Multiple variants (primary, secondary, outline, ghost, link, danger,
 *   warning, info, inverse, inverse-outline, inverse-ghost)
 * - Size options (xs, sm, md, lg)
 * - A shorter visible label below 768 px (`shortLabel`, since 3.56)
 * - Loading state with spinner
 * - Icon-only mode
 * - Full-width layout option
 * - Keyboard and focus handling
 * - Accessible with ARIA attributes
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
 * CSS hook `--lc-button-outline-bg` (since 3.44, default
 * `var(--color-primary-wash)`, 6 % of the light primary in both themes): the
 * ground of `variant="outline"`, both tones; the pressed tone is this ground
 * under the `brightness(.92)` filter. The wash follows a customer theme and a
 * scoped accent that re-points the semantic tokens.
 *
 * @example
 * ```html
 * <lc-button variant="primary" size="md">Save</lc-button>
 * ```
 */
export class ButtonComponent {
  /**
   * Visual variant. `inverse` is a white pill with dark ink and a white focus
   * ring for dark, coloured or image backgrounds that don't follow the theme,
   * such as the default `lc-hero` bands (primary, neutral, info, accent-purple,
   * accent-violet). It looks the same in both themes. Not for light backgrounds
   * or `variant="light"` heroes. CSS hook `--lc-button-inverse-fg` (default
   * `#0d353d`) sets its ink; keep 4.5:1 on white. `inverse-outline`
   * (since 3.36) is the quieter action beside it on the same bands: white text
   * and keyline on a dark translucent fill, the same sizes, height, icon slots
   * and states. `inverse-ghost` (since 3.56) is the text link on the same bands
   * and on a dark header (`theme="dark"`): white label and icons, no fill or
   * border at rest; hover and active add a 24 % / 36 % #111827 tint and an
   * underline; the inverse focus ring. Same sizes and heights (lg 48.5 px). Not
   * for light bands.
   * @default 'primary'
   */
  readonly variant = input<ButtonVariant>('primary');

  /**
   * Colour tone of `variant="outline"`: `'primary'` sets text and border to
   * the primary colour (`--color-primary-700` / `-600`; hover
   * `--color-surface-selected`, active `--color-primary-200`). Other variants
   * ignore it.
   * @default 'neutral'
   */
  readonly tone = input<ButtonTone>('neutral');
  readonly size = input<ButtonSize>('md');

  /**
   * Natively disabled: the button leaves the focus order and ignores clicks.
   * For a temporary busy state that keeps focus, use `loading`.
   * @default false
   */
  readonly disabled = input(false);

  /**
   * Shows a spinner in place of the icon slots and makes the button unavailable
   * without removing it from the focus order (since 3.17). The inner `<button>`
   * gets `aria-disabled="true"` and `aria-busy="true"` instead of the native
   * `disabled`, so a focused button keeps focus. While it is loading, click,
   * Enter and Space are ignored: `clicked` is not emitted, the click event
   * stops at the button (a `(click)` on the host doesn't fire), and a
   * `type="submit"`/`"reset"` button doesn't submit or reset its form. The look
   * is unchanged: spinner, 50 % opacity, no hover. Screen readers may announce
   * the state change ("unavailable"/"dimmed"), but the button doesn't announce
   * the outcome: the page does that, for example with a polite live region
   * ("Projekt wird geladen.", then the result). `disabledReason` also applies while
   * loading. If `disabled` is set too, the native `disabled` wins.
   * @default false
   */
  readonly loading = input(false);
  readonly iconOnly = input(false);
  /**
   * Stretches the button to its container's width. `'mobile'` (since 3.60):
   * full width below 481 px viewport width, natural width from 481 px (the mail
   * rule); CSS only (a media query), so prerendered HTML is right before
   * JavaScript runs. Ignored with `shape="row"`; `iconOnly` keeps its square
   * size and `inline` its text flow, as with `true`.
   * @default false
   */
  readonly fullWidth = input<ButtonFullWidth>(false);
  readonly ariaLabel = input('');

  /**
   * Id, or space-separated ids, of elements that describe the button, set as
   * `aria-describedby` on the inner `<button>`: a screen reader reads the
   * button's name and then their text, also while `disabled` or `loading`. Use
   * it to tie a visible reason line ("Wählen Sie zuerst eine Datei.") to a
   * disabled button; `disabledReason` stays a tooltip for pointers (with both
   * set, the description comes from the ids, so the tooltip is not read twice).
   * Empty renders no attribute. The kit does not check that the ids exist.
   * Don't put `aria-describedby` on `<lc-button>` itself: it would stay on the
   * host. (since 3.26)
   * @default ''
   */
  readonly ariaDescribedBy = input('');

  /**
   * `aria-pressed` on the inner `<button>`, for a toggle (`false` renders
   * `"false"`); `null` renders none. Style the pressed look yourself
   * (`lc-button .btn[aria-pressed="true"]` or a bound `variant`). (since 3.42)
   * @default null
   */
  readonly ariaPressed = input<ButtonAriaPressed | null>(null);

  /**
   * `aria-expanded` on the inner `<button>` (a disclosure or popup trigger);
   * `null` renders none. Inside `lc-menu` leave it unset: the menu sets it.
   * (since 3.42)
   * @default null
   */
  readonly ariaExpanded = input<boolean | null>(null);

  /**
   * `aria-haspopup` on the inner `<button>`; `null` renders none. Not needed
   * inside `lc-menu`. (since 3.42)
   * @default null
   */
  readonly ariaHasPopup = input<ButtonAriaHasPopup | null>(null);

  /**
   * Id(s) for `aria-controls` on the inner `<button>`; empty renders none. (since 3.42)
   * @default ''
   */
  readonly ariaControls = input('');
  readonly type = input<ButtonType>('button');

  /**
   * Native tooltip (title attribute) on the button. Since 3.55: the host keeps
   * no `title` attribute, so a static `title="…"` shows no browser tooltip over
   * the whole component; the inner button keeps it as its native tooltip.
   * @default ''
   */
  readonly title = input('');

  /**
   * Reason shown as tooltip while the button is disabled (or loading).
   * Takes precedence over `title` in that state. The tooltip also appears
   * over the disabled button — the component guarantees the inner button
   * never gets `pointer-events: none`.
   */
  readonly disabledReason = input('');

  /**
   * Render as an inline text button that inherits font size, weight and
   * line-height from the surrounding text (for links inside copy, clickable
   * row titles, linked counters). Pair with `variant="link"`.
   * @default false
   */
  readonly inline = input(false);

  /**
   * Drop the inline padding so a `variant="link"` button sits flush with the
   * content edge: the label starts at the edge, and the button keeps its height
   * and a 44 × 44 px minimum target. At the end edge of a row, set the CSS hook
   * `--lc-btn-flush-align: end` (default `start`) on the host or an ancestor:
   * every line of the label then ends at the edge. Since 3.60: the CSS hook
   * `--lc-btn-flush-min-height` (default `var(--size-min-touch-height,
   * 2.75rem)`, 44 px) sets the minimum height; `0` makes it as high as its text
   * and block padding (sm 33.5 px, md 40), 2 px lower than a bordered button of
   * the same size; as high as that button: sm `calc(2.09375rem + 2px)` (35.5
   * px), md `calc(2.5rem + 2px)` (42), lg `calc(2.90625rem + 2px)` (48.5),
   * exact at any root font size. It never goes below 24 px (WCAG 2.5.8). It
   * inherits: set it on the link, the host or an ancestor, inside your own
   * media query for desktop-only use. Ignored on other variants and with
   * `iconOnly` (since 3.9).
   * @default false
   */
  readonly flush = input(false);

  /**
   * Shape (since 3.44). `'row'` makes the button the body of a row: full width,
   * start-aligned, the font and ink of its container, no fill, border or
   * hover/active fill in any variant, radius `--border-radius-sm` and an inset
   * focus ring (2 px at −2 px, not clipped by a row's `overflow: hidden`). The
   * row container paints rest, hover and selection. It overrides `size`
   * (padding and font), `inline`, `flush`, `iconOnly` and `fullWidth`;
   * `disabled` and `loading` look as before (50 %). CSS hooks:
   * `--lc-button-row-padding` (default `var(--spacing-2) var(--spacing-3)`) and
   * `--lc-button-row-min-height` (default `44px`); keep at least 24 px
   * (WCAG 2.5.8) and 4 px of padding where content touches the edge.
   * @default 'pill'
   */
  readonly shape = input<ButtonShape>('pill');

  /**
   * `accesskey` on the inner `<button>` (since 3.44), e.g. a backend-defined
   * letter. Avoid letters the browser or a screen reader takes, and pair it
   * with `ariaKeyShortcuts` so it is announced. Empty renders no attribute. On
   * `a[lcButton]` set `accesskey` on the link itself.
   * @default ''
   */
  readonly accessKey = input('');

  /**
   * `aria-keyshortcuts` on the inner `<button>` (since 3.44), e.g.
   * `'Alt+Shift+S'`. Empty renders no attribute.
   * @default ''
   */
  readonly ariaKeyShortcuts = input('');

  /**
   * Shorter visible label below 768 px (since 3.56), e.g. "Frühzugang" for
   * "Frühzugang anfragen". CSS only (viewport query), so it holds in prerendered
   * HTML. The accessible name stays the full label (or
   * `aria-label`/`ariaLabel`) at every width: the short text is `aria-hidden`,
   * and below 768 px the full label is visually hidden but still read. Use a
   * word of the full label; for an abbreviation ("EN" for "English") set an
   * `aria-label` that contains both, e.g. "Open this page in English, EN"
   * (WCAG 2.5.3; not in parentheses, which label-in-name checks such as axe
   * drop). Ignored with `iconOnly`; blank = no short label.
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

  /** The row shape drops these modifiers (it overrides them, since 3.44). */
  protected readonly isRow = computed(() => this.shape() === 'row');

  /**
   * `hitArea="touch"` on a button that keeps no target of its own: not the row
   * shape, not `inline`, not a flush link (since 3.64).
   */
  protected readonly hitTouch = computed(
    () =>
      this.hitArea() === 'touch' &&
      !this.isRow() &&
      !this.inline() &&
      !(this.flush() && this.variant() === 'link' && !this.iconOnly()),
  );

  /** A non-blank `shortLabel` on a button that is not icon-only (since 3.56). */
  protected readonly hasShortLabel = computed(
    () => this.shortLabel().trim() !== '' && !(this.iconOnly() && !this.isRow()),
  );

  readonly clicked = output<void>();
  readonly focused = output<void>();
  readonly blurred = output<void>();

  @ViewChild('buttonElement') buttonElement!: ElementRef<HTMLButtonElement>;

  readonly isDisabled = computed(() => this.disabled() || this.loading());

  /**
   * Tooltip actually applied to the button: `disabledReason` while disabled,
   * `title` otherwise.
   */
  readonly effectiveTitle = computed(() => {
    if (this.isDisabled() && this.disabledReason()) {
      return this.disabledReason();
    }
    return this.title() || null;
  });

  /** An ARIA state value as attribute text; `null`/`undefined` renders no attribute (since 3.42). */
  protected ariaState(value: boolean | string | null | undefined): string | null {
    return value === null || value === undefined ? null : String(value);
  }

  /**
   * Emits `clicked` unless the button is disabled or loading. While loading
   * (and not natively disabled) the event is cancelled and stopped, so a form
   * isn't submitted and a host `(click)` doesn't fire. The parameter is
   * optional, so callers without an argument still work.
   */
  handleClick(event?: Event): void {
    if (this.loading() && !this.disabled()) {
      event?.preventDefault();
      event?.stopImmediatePropagation();
      return;
    }
    if (!this.isDisabled()) {
      this.clicked.emit();
    }
  }

  handleFocus(): void {
    this.focused.emit();
  }

  handleBlur(): void {
    this.blurred.emit();
  }

  focus(): void {
    this.buttonElement?.nativeElement.focus();
  }

  blur(): void {
    this.buttonElement?.nativeElement.blur();
  }
}
