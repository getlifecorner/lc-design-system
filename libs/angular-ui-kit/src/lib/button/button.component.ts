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
import { NgTemplateOutlet } from '@angular/common';
import type { Tone } from '@lifecorner/angular-ui-kit/tone';

/** Form of a button. What it means is its `tone`. */
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'link';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';
export type ButtonType = 'button' | 'submit' | 'reset';

/** Width of a button: its own, its container's (`true`), or the container's below 481 px (`'mobile'`). */
export type ButtonFullWidth = boolean | 'mobile';

/** Meaning of a button, on every form. */
export type ButtonTone = Exclude<Tone, 'pending'>;

/** Value of `aria-pressed` for a toggle button (since 3.42). */
export type ButtonAriaPressed = boolean | 'mixed';

/** Value of `aria-haspopup` for a popup trigger (since 3.42). */
export type ButtonAriaHasPopup = boolean | 'menu' | 'listbox' | 'tree' | 'grid' | 'dialog';

/** `pill`: a button. `row`: the body of a row that paints its own states. */
export type ButtonShape = 'pill' | 'row';

/** Area that takes taps: the button itself (`visual`) or at least 44 × 44 px below 1024 px (`touch`). */
export type ButtonHitArea = 'visual' | 'touch';

/**
 * Button for an action. `variant` is its form, `tone` its meaning.
 *
 * Use for an action; navigation that looks like a button is `a[lcButton]`, one
 * action with alternatives is `lc-split-button`, Google sign-in is
 * `lc-provider-button`.
 *
 * - Heights follow the density and equal the fields beside it: 36 px compact, 44 px roomy
 *   and on touch (`md`).
 * - Icons go into `[slot='icon-before']` and `[slot='icon-after']`; `iconOnly` needs an
 *   `ariaLabel`.
 * - Labels wrap instead of overflowing. `--lc-button-overflow-wrap: anywhere` on a wrapping
 *   row of buttons also breaks a single word that is wider than its line.
 * - CSS hooks: `--lc-button-radius` (`9999px` for a pill), `--lc-button-secondary-bg` (since
 *   4.2; default: 10 % of the label's colour), `--lc-button-outline-bg`,
 *   `--lc-button-ghost-bg`, `-fg`, `-hover-bg`, `-hover-fg`, `-active-bg`,
 *   `--lc-button-link-fg`, `-hover-fg`, `-active-fg`.
 *
 * @example
 * ```html
 * <lc-button>Save</lc-button>
 * <lc-button variant="outline">Cancel</lc-button>
 * <lc-button tone="danger">Delete the project</lc-button>
 * ```
 */
@Component({
  selector: 'lc-button',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
  encapsulation: ViewEncapsulation.None, // Required for dynamic variant class styling
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // `title` is an input: as an attribute of the host it would be a second tooltip.
    '[attr.title]': 'null',
  },
})
export class ButtonComponent {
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
   * Height and text size.
   * @default 'md'
   */
  readonly size = input<ButtonSize>('md');

  /**
   * Natively disabled: the button leaves the focus order and ignores clicks.
   * For a temporary busy state that keeps focus, use `loading`.
   * @default false
   */
  readonly disabled = input(false);

  /**
   * Busy: a spinner takes the place of the icons, and the button ignores click, Enter and
   * Space, but keeps the focus (`aria-disabled` and `aria-busy` instead of the native
   * `disabled`). A submit button doesn't submit meanwhile. The page announces the
   * outcome, e.g. in a polite live region.
   * @default false
   */
  readonly loading = input(false);

  /**
   * Square button with an icon as its content; set `ariaLabel`.
   * @default false
   */
  readonly iconOnly = input(false);

  /**
   * As wide as the container. `'mobile'`: only below 481 px viewport width (a media
   * query, so prerendered HTML is right). `iconOnly` and `inline` keep their size.
   * @default false
   */
  readonly fullWidth = input<ButtonFullWidth>(false);

  /**
   * Accessible name, when the content has no text.
   * @default ''
   */
  readonly ariaLabel = input('');

  /**
   * Ids of elements that describe the button (`aria-describedby` on the inner
   * `<button>`), e.g. the visible reason beside a disabled button. Don't put
   * `aria-describedby` on `<lc-button>` itself.
   * @default ''
   */
  readonly ariaDescribedBy = input('');

  /**
   * `aria-pressed` on the inner `<button>`, for a toggle; outline and ghost buttons then
   * draw the pressed look. `null`: not a toggle.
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
  /**
   * `type` of the inner `<button>`.
   * @default 'button'
   */
  readonly type = input<ButtonType>('button');

  /**
   * The `form` attribute of the inner `<button>`: a `submit` or `reset` button outside
   * its `<form>` (e.g. in a dialog footer) acts on the form with this id. Empty renders none.
   * @default ''
   */
  readonly form = input('');

  /**
   * Native tooltip of the button.
   * @default ''
   */
  readonly title = input('');

  /**
   * Tooltip while the button is disabled or loading, instead of `title`.
   * @default ''
   */
  readonly disabledReason = input('');

  /**
   * Text that flows with the copy around it: it takes the font, weight and line height
   * from there. Pair with `variant="link"`.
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
   * `'row'`: the button is the body of a row, as wide as the row, without fill, line or
   * hover of its own; the row paints its states. It overrides `size`, `inline`, `flush`,
   * `iconOnly` and `fullWidth`. CSS hooks: `--lc-button-row-padding` (8px 12px),
   * `--lc-button-row-min-height` (44px).
   * @default 'pill'
   */
  readonly shape = input<ButtonShape>('pill');

  /**
   * `accesskey` on the inner `<button>`. Avoid letters the browser or a screen reader
   * takes, and set `ariaKeyShortcuts` too, so it is announced.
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
   * Shorter visible label below 768 px, e.g. "Early access" for "Ask for early access".
   * The accessible name stays the full label, so use a word of it; for an abbreviation
   * set an accessible name that contains both ("Open this page in English, EN", WCAG
   * 2.5.3). CSS only. Ignored with `iconOnly`.
   * @default ''
   */
  readonly shortLabel = input('');

  /**
   * Area that takes taps below 1024 px viewport width. `'touch'`: at least 44 × 44 px,
   * without changing the look or the layout, for a button that is under 44 px high. Buttons closer
   * than 44 px share the overlap; the later one takes it. An ancestor with `overflow: hidden` clips the extension. Ignored with `shape="row"`,
   * `inline` and on a flush link.
   * @default 'visual'
   */
  readonly hitArea = input<ButtonHitArea>('visual');

  /** The row shape drops the other modifiers. */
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

  /** The classes of the inner button. */
  protected readonly classes = computed(() => {
    const tone = this.tone();
    const classes = ['btn', `btn-${this.variant()}`, `btn-${this.size()}`];
    if (tone) classes.push(`btn-tone-${tone}`);
    if (this.loading()) classes.push('btn-loading');
    if (this.hitTouch()) classes.push('btn-hit-touch');
    if (this.isRow()) {
      classes.push('btn-row');
      return classes.join(' ');
    }
    if (this.iconOnly()) classes.push('btn-icon-only');
    if (this.fullWidth() === true) classes.push('btn-full-width');
    if (this.fullWidth() === 'mobile') classes.push('btn-full-width-mobile');
    if (this.inline()) classes.push('btn-inline');
    if (this.flush()) classes.push('btn-flush');
    return classes.join(' ');
  });

  /** The button was activated; not while it is disabled or loading. */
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
