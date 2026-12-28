import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  isDevMode,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_EXTERNAL_LINK, ICON_INFORMATION_CIRCLE, ICON_X_MARK } from '@lifecorner/angular-ui-kit/icons';

export type NextStepCardTone = 'neutral' | 'primary' | 'success' | 'warning' | 'info';

/**
 * Appearance of the card.
 * - `default`: a white card with a hairline and no shadow, a 36 px icon tile in the tone
 * - `soft`: a tint of the tone, no border or shadow, a white 36 px icon tile (the content look)
 */
export type NextStepCardVariant = 'default' | 'soft';

/**
 * How several actions are laid out.
 * - `inline`: side by side at the end of the card; below 480 px card width in
 *   their own row, aligned with the text
 * - `stacked`: always in their own row, one per line, each as wide as the line, 8 px apart
 * - `below` (since 4.1): always under the body, each action at its own width, the primary
 *   first. For a card with a form, whose button follows the field it submits. Below 480 px
 *   card width only the title stands beside the icon tile; message, body, blockers, meta and
 *   actions have the full width
 */
export type NextStepCardActionsLayout = 'inline' | 'stacked' | 'below';

/**
 * Weight of the two built-in actions.
 * - `default`: a filled primary and an `outline` secondary, the primary last
 *   (stacked and below: the primary first)
 * - `equal`: two answers of the same weight (a question such as „Teilen?“):
 *   both `outline` in the primary tone at `actionSize`, the primary first
 */
export type NextStepCardActionsStyle = 'default' | 'equal';

/**
 * Arrangement of the card, since 3.65 for `variant="soft"`, since 4.0 for both.
 * - `default`: the actions at the end of the first line
 * - `row`: from a card width of 44rem (704 px), icon, text and actions stand in one row
 *   (a 5rem minimum height); narrower, the card looks like `default`. No effect with
 *   `actionsLayout="below"`
 */
export type NextStepCardLayout = 'default' | 'row';

/** Heading level of the title (`lc-next-step-card`'s `headingLevel`). */
export type NextStepCardHeadingLevel = 2 | 3 | 4 | 5 | 6;

/** Size of the built-in action buttons (`sm`, `md`, `lg`; `lg` meets the 44 px touch target). */
export type NextStepCardActionSize = 'sm' | 'md' | 'lg';

/** Counts the cards for the ids of their reason lines. */
let nextCardId = 0;

/**
 * Next-step card — the single status-and-action surface of a page: "where does
 * this stand, and what is the one next step?".
 *
 * Use for the status of a page and its one next step; a message that reports one
 * event is `lc-alert`, a region with no data yet is `lc-empty-state`.
 *
 * Features:
 * - Icon tile in the tone, role colours only; no accent rail (since 4.0)
 * - Title, message (string input or default slot for markup)
 * - Primary action (with loading / disabled + mandatory disabled reason),
 *   outline secondary action, or an external link instead of the primary button
 * - `[slot='blockers']`: rows inside the card under a subtle divider (dot
 *   prefix); each projected element with `slot="blockers"` becomes one row —
 *   blockers are rows IN the card, never additional banners
 * - `[slot='meta']`: one footer line (icon + text)
 * - `[slot='actions']`: fully replaces the built-in action buttons. A button or
 *   button link with `fullWidth` fills a line of its own at every card width,
 *   with `"mobile"` below 481 px of window width; only in a row (`layout="row"`
 *   from 44rem) it stays as wide as its label
 * - `[slot='actions-note']` (since 4.1): a line under the buttons that starts
 *   where they start, in every layout. For a hint that belongs to the action, or
 *   for the reason of a projected disabled button. Shows only with actions
 * - `[slot='body']`: content below the message without the message's text
 *   styles, so form fields, lists or a description list keep their own look.
 *   For a form set `actionsLayout="below"`, so the button follows the field
 *   (since 4.1)
 * - `role="region"` labelled by the title; optional polite live announcement
 *   of title changes via `announce`
 * - Narrow layout: below 480 px of card width (a CSS container query on the
 *   host) message, body, blockers and meta stay in the column beside the icon
 *   tile, and the actions have a line of their own under it, aligned with the
 *   text. With `actionsLayout="below"` (since 4.1) only the title stands beside
 *   the tile, everything else has the full width
 * - `variant="soft"`: the tinted card of the content look; `actionsLayout`
 *   `stacked` for several equal-width actions; `headingLevel` for a heading
 * - `actionsStyle="equal"` (since 3.16): a question with two answers of the
 *   same weight, both outline buttons in the primary tone, primary first
 * - `layout="row"` (since 3.65; since 4.0 for both variants): the card as one row,
 *   from a card width of 44rem
 * - `focusTitle()` (since 3.33): moves focus to the title (`tabindex="-1"`, out
 *   of the Tab order) after an action replaced the card's state, so focus
 *   doesn't fall back to the page (WCAG 2.4.3)
 * - CSS hook `--lc-next-step-card-min-height` (since 4.1; unset, with
 *   `layout="row"` from 44rem `5rem`): smallest height of the card in every
 *   layout, so a text that changes its length doesn't move the page. The card
 *   still grows with larger text, so an app with the density `roomy` takes the
 *   height from there: from 768 px a long text needs more than in `compact`
 *
 * The host is a size container (`container-type: inline-size`) and takes the
 * full inline size of its parent.
 *
 * Usage rule: exactly ONE next-step card per page.
 *
 * @example
 * ```html
 * <lc-next-step-card
 *   tone="warning"
 *   icon="clock"
 *   title="Wartet auf Freigabe"
 *   message="Der Entwurf ist vollständig und kann geprüft werden."
 *   primaryLabel="Freigeben"
 *   secondaryLabel="Änderungen anfordern"
 *   (primaryClick)="approve()"
 * />
 * ```
 */
@Component({
  selector: 'lc-next-step-card',
  standalone: true,
  imports: [ButtonComponent, IconComponent, NgTemplateOutlet],
  // Its default `icon` and the action glyphs.
  viewProviders: [ɵprovideKitIcons([ICON_INFORMATION_CIRCLE, ICON_EXTERNAL_LINK, ICON_X_MARK])],
  templateUrl: './next-step-card.component.html',
  styleUrls: ['./next-step-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // `title` is an input: a static `title="…"` would stay on the host as a
    // browser tooltip.
    '[attr.title]': 'null',
  },
})
export class NextStepCardComponent implements AfterViewChecked {
  /**
   * Tone of the icon tile, and of the card tint on `soft`. Colours come exclusively
   * from the semantic roles of the tone.
   * @default 'neutral'
   */
  tone = input<NextStepCardTone>('neutral');

  /**
   * Appearance: `default` (a white card with a hairline, a tile in the tone) or
   * `soft` (a tint of the tone, no border or shadow, a white tile). The fill is the
   * tone's soft ground; on `soft` the icon tile is the surface colour with the
   * tone's ink.
   * @default 'default'
   */
  variant = input<NextStepCardVariant>('default');

  /**
   * Icon name for the icon tile.
   * @default 'information-circle'
   */
  icon = input<string>('information-circle');

  /** Title (the title step; larger and bold in the soft variant). Also the card's accessible name. */
  title = input.required<string>();

  /**
   * Renders the title as `h2`–`h6` (since 4.0). Use a heading when the page has
   * sections, so heading navigation reaches the most important item. Semantics
   * only, the look stays the same. Unset, the title is a `div`.
   * @default undefined
   */
  headingLevel = input<NextStepCardHeadingLevel | undefined>(undefined);

  /**
   * Layout of several actions. `inline`: side by side at the end of the card
   * (below 480 px card width in their own row, aligned with the text). `stacked`: always
   * in their own row, one per line, each as wide as the line, 8 px apart (e.g. a
   * list of sign-in methods). `below` (since 4.1): always under the body, each action at
   * its own width, the primary first. For a card with a form, whose button follows the
   * field it submits. Below 480 px card width only the title stands beside the icon tile;
   * message, body, blockers, meta and actions have the full width.
   * @default 'inline'
   */
  actionsLayout = input<NextStepCardActionsLayout>('inline');

  /**
   * Size of the built-in action buttons and link: `sm` (the 3.2
   * default), `md` or `lg` (meets the 44 px touch target).
   * @default 'sm'
   */
  actionSize = input<NextStepCardActionSize>('sm');

  /**
   * Weight of the built-in actions. `default`: filled primary, `outline`
   * secondary, primary last (stacked and below: first). `equal`: two answers of the same
   * weight, both `outline` in the primary tone at `actionSize`, primary first
   * (`primaryClick`, `secondaryClick`, `primaryLoading`, `primaryDisabled` and
   * `announce` work as before). Use `actionSize="lg"` (the 44 px
   * target; a dev warning otherwise). No effect on `[slot='actions']`.
   * @default 'default'
   */
  actionsStyle = input<NextStepCardActionsStyle>('default');

  /**
   * Arrangement of the card (since 3.65; since 4.0 also with `variant="default"`).
   * `'row'`: from a card width of 44rem (704 px), icon, text and actions stand in one row;
   * narrower, the card looks like `'default'`. No effect with `actionsLayout="below"`.
   * @default 'default'
   */
  layout = input<NextStepCardLayout>('default');

  /**
   * Message below the title. For markup, use the default slot instead.
   * @default undefined
   */
  message = input<string>();

  /**
   * Label of the primary action. Omit to render no primary button.
   * `[slot='actions']` replaces all built-in actions: with projected actions
   * neither the primary, the secondary nor the link is rendered.
   * @default undefined
   */
  primaryLabel = input<string>();

  /**
   * Optional leading icon of the primary action.
   * @default undefined
   */
  primaryIcon = input<string>();

  /**
   * Shows a spinner on the primary action.
   * @default false
   */
  primaryLoading = input<boolean>(false);

  /**
   * Disables the primary action. A disabled primary REQUIRES
   * `primaryDisabledReason`; disabled without a reason logs a dev warning.
   * @default false
   */
  primaryDisabled = input<boolean>(false);

  /**
   * Why the primary action is disabled — shown as tooltip on the button. With
   * `showDisabledReason` a line under the buttons instead of the tooltip (since 4.1).
   * @default ''
   */
  primaryDisabledReason = input<string>('');

  /**
   * Label of the secondary action, an `outline` button. Inline it stands
   * before the primary; with `actionsLayout="stacked"` or `"below"` after it (since
   * 3.61 the primary is first). `[slot='actions']` replaces all built-in actions:
   * `secondaryLabel` isn't rendered beside projected actions; project the
   * secondary too.
   * @default undefined
   */
  secondaryLabel = input<string>();

  /**
   * Disables the secondary action (since 3.61), like `primaryDisabled`: no
   * `secondaryClick`, and it REQUIRES `secondaryDisabledReason` (a dev warning
   * without one).
   * @default false
   */
  secondaryDisabled = input<boolean>(false);

  /**
   * Why the secondary action is disabled (since 3.61), reachable on the button
   * as the primary's reason is (`lc-button` `disabledReason`). With
   * `showDisabledReason` a line under the buttons instead of the tooltip (since 4.1).
   * @default ''
   */
  secondaryDisabledReason = input<string>('');

  /**
   * Shows `primaryDisabledReason` and `secondaryDisabledReason` as a line under
   * the buttons while the button is disabled, instead of as its tooltip
   * (since 4.1). The line is tied to its button by `aria-describedby` and read once.
   * @default false
   */
  showDisabledReason = input<boolean>(false);

  /**
   * Label of an external link rendered instead of the primary button
   * (opens in a new tab). Requires `linkHref`. `[slot='actions']` replaces
   * all built-in actions, the link included.
   * @default undefined
   */
  linkLabel = input<string>();

  /**
   * Target URL of the external link.
   * @default undefined
   */
  linkHref = input<string>();

  /**
   * Where the link opens: `_blank` (a new tab, with `rel="noopener noreferrer"`,
   * the 3.2 behaviour) or `_self` (the same tab, no `rel`).
   * @default '_blank'
   */
  linkTarget = input<'_blank' | '_self'>('_blank');

  /**
   * Announce title changes to screen readers via `aria-live="polite"` —
   * for cards whose state advances in place.
   * @default false
   */
  announce = input<boolean>(false);

  /** Emits when the primary action is clicked. */
  primaryClick = output<void>();

  /** Emits when the secondary action is clicked. */
  secondaryClick = output<void>();

  /**
   * Shows a quiet ✕ that dismisses the card (since 4.0). The card does not remove
   * itself: the page hides it on `dismissed`.
   * @default false
   */
  dismissible = input<boolean>(false);

  /**
   * Accessible name of the ✕ (since 4.0).
   * @default 'Dismiss'
   */
  dismissAriaLabel = input<string>('Dismiss');

  /** Emits when the ✕ is pressed (since 4.0). */
  dismissed = output<void>();

  private actionsSlot = viewChild<ElementRef<HTMLElement>>('actionsSlot');

  /** The title element of whichever `headingLevel` branch is rendered. */
  private titleEl = viewChild<ElementRef<HTMLElement>>('titleEl');

  /**
   * Moves focus to the card's title (since 3.33), e.g. after an action replaced
   * the card's state, so focus doesn't fall back to the page (WCAG 2.4.3).
   * Gives the title `tabindex="-1"` first: it stays out of the Tab order. Call
   * it after the new state has rendered, e.g. `afterNextRender(() =>
   * this.card().focusTitle(), { injector })` with `card =
   * viewChild.required(NextStepCardComponent)`. Does nothing while no title is
   * rendered.
   */
  focusTitle(): void {
    const title = this.titleEl()?.nativeElement;
    if (!title) return;
    title.setAttribute('tabindex', '-1');
    title.focus();
  }

  /**
   * Whether content was projected into `[slot='actions']` — projected actions
   * fully replace the built-in buttons.
   */
  protected hasProjectedActions = signal(false);

  protected cardClasses = computed(() =>
    [
      'lc-next-step-card',
      `lc-next-step-card--${this.tone()}`,
      this.variant() === 'soft' ? 'lc-next-step-card--soft' : null,
      this.actionsLayout() === 'stacked' ? 'lc-next-step-card--actions-stacked' : null,
      this.actionsLayout() === 'below' ? 'lc-next-step-card--actions-below' : null,
      this.dismissible() ? 'lc-next-step-card--dismissible' : null,
      // One row would put the buttons beside the body again, so `below` wins at every width.
      this.layout() === 'row' && this.actionsLayout() !== 'below' ? 'lc-next-step-card--row' : null,
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** `rel` of the external link: only a new tab needs `noopener noreferrer`. */
  protected linkRel = computed(() => (this.linkTarget() === '_blank' ? 'noopener noreferrer' : null));

  protected showLink = computed(() => !!(this.linkLabel() && this.linkHref()));

  /**
   * Whether the card renders any action: hides the empty actions box, so the
   * narrow layout gets no empty row.
   */
  protected hasActions = computed(
    () =>
      this.hasProjectedActions() ||
      !!this.secondaryLabel() ||
      this.showLink() ||
      !!this.primaryLabel(),
  );

  private readonly uid = `lc-next-step-card-${nextCardId++}`;

  /** Projected actions bring their reason themselves, in `[slot='actions-note']`. */
  private showsReasons = computed(() => this.showDisabledReason() && !this.hasProjectedActions());

  /** The primary's reason while it stands as a line (since 4.1): only for a button that is there and disabled. */
  private primaryReason = computed(() =>
    this.showsReasons() && this.primaryLabel() && !this.showLink() && this.primaryDisabled() ? this.primaryDisabledReason() : '',
  );

  /** The secondary's reason while it stands as a line (since 4.1). */
  private secondaryReason = computed(() =>
    this.showsReasons() && this.secondaryLabel() && this.secondaryDisabled() ? this.secondaryDisabledReason() : '',
  );

  /** Id of the line that describes the primary; empty without one. */
  protected primaryReasonId = computed(() => (this.primaryReason() ? `${this.uid}-primary-reason` : ''));

  /** Id of the line that describes the secondary: the primary's, when both have the same text. */
  protected secondaryReasonId = computed(() => {
    if (!this.secondaryReason()) return '';
    return this.secondaryReason() === this.primaryReason() ? this.primaryReasonId() : `${this.uid}-secondary-reason`;
  });

  /** The lines under the buttons: the primary's first, the same text once (since 4.1). */
  protected reasons = computed(() =>
    [
      { id: this.primaryReasonId(), text: this.primaryReason() },
      { id: this.secondaryReasonId(), text: this.secondaryReason() },
    ].filter((line, index, lines) => line.id && lines.findIndex(({ id }) => id === line.id) === index),
  );

  constructor() {
    effect(() => {
      if (isDevMode() && this.primaryDisabled() && !this.primaryDisabledReason()) {
        console.warn(
          '[lc-next-step-card] `primaryDisabled` is set without a `primaryDisabledReason`. ' +
            'A disabled primary action must explain why (shown as tooltip).',
        );
      }
    });
    effect(() => {
      if (isDevMode() && this.secondaryDisabled() && !this.secondaryDisabledReason()) {
        console.warn(
          '[lc-next-step-card] `secondaryDisabled` is set without a `secondaryDisabledReason`. ' +
            'A disabled secondary action must explain why (shown as tooltip).',
        );
      }
    });
    effect(() => {
      if (isDevMode() && this.actionsStyle() === 'equal' && this.actionSize() !== 'lg') {
        console.warn('[lc-next-step-card] actionsStyle="equal" needs actionSize="lg" (44 px)');
      }
    });
  }

  ngAfterViewChecked(): void {
    // Projected [slot='actions'] content replaces the built-in buttons. The
    // signal write is equality-guarded, so unchanged checks are no-ops.
    const el = this.actionsSlot()?.nativeElement;
    this.hasProjectedActions.set(!!el && el.childElementCount > 0);
  }
}
