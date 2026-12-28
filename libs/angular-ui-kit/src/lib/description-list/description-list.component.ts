import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  computed,
} from '@angular/core';
import { AvatarComponent, type AvatarColor } from '@lifecorner/angular-ui-kit/avatar';
import { BadgeComponent, type BadgeTone } from '@lifecorner/angular-ui-kit/badge';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_CHEVRON_RIGHT, ICON_EXTERNAL_LINK } from '@lifecorner/angular-ui-kit/icons';
import { StatusDotComponent, type StatusDotTone } from '@lifecorner/angular-ui-kit/status-dot';

/**
 * Emphasis treatment applied to a row's value.
 * - `mono` renders the value in the monospace font (paths, URLs, hashes).
 */
export type DescriptionListEmphasis =
  | 'default'
  | 'strong'
  | 'muted'
  | 'primary'
  | 'mono';

export interface DescriptionListItem {
  /** Label shown on the term side of the row. */
  term: string;
  /**
   * Muted lines under the term, inside the term (since 3.60), e.g. the role of
   * a source under its name. The value stays on the term's first line; a line
   * wraps inside the term's share. Read after the term, before the value. Empty
   * or missing: as before.
   * @default undefined
   */
  termLines?: readonly string[];
  /** Value shown on the description side of the row. */
  value: string;
  /**
   * Optional qualifying suffix appended after the value on the same line and
   * rendered muted (e.g. a rating grade or "last checked" hint). Wraps if the
   * combined value + suffix exceed the available width.
   */
  valueSuffix?: string;
  /** Optional link — renders the value as an anchor. 44 px high to touch (since 4.2). */
  href?: string;
  /**
   * Opens `href` in a new tab (since 3.49): `target="_blank"`, `rel="noopener
   * noreferrer"`, a decorative `external-link` icon 4 px after the value's last
   * word (1em, the link's colour, registered by the kit, never alone on a line)
   * and the list's `externalLinkHint` read after the value.
   * Ignored without `href`. In a `clickable` row the row button's name (term
   * and value) includes the hint too.
   * @default false
   */
  external?: boolean;
  /**
   * Machine-readable date or time of the value (ISO 8601, e.g.
   * `2026-10-12T18:05:00+02:00`): renders the value inside
   * `<time datetime>`, so assistive tech and parsers get the exact moment
   * behind „heute 18:05“. Ignored together with `href`.
   */
  datetime?: string;
  /** Optional visual emphasis for the value. @default 'default' */
  emphasis?: DescriptionListEmphasis;
  /**
   * Shows the value as an `lc-badge` (since 3.36): rounded, `sm` in an md list,
   * `xs` in an sm list. A `value` that is empty or the same word (trimmed, any
   * case) is not shown; another value stays as text before the badge („1“
   * [Freigegeben]), and `href` or `datetime` wrap that text only. Term and
   * value stay one `dt`/`dd` pair, read as „term, badge“.
   */
  badge?: string;
  /** Tone of the `badge`, as `lc-badge`. @default 'neutral' */
  badgeTone?: BadgeTone;
  /**
   * Kit icon name (`lc-icon`'s `name`), drawn before the `badge`'s word as
   * `lc-badge`'s `icon` (since 3.54): 1em square in the badge's ink, with
   * `--lc-badge-gap` (0.4em) before the word, in every layout and size.
   * Decorative, so the word must name the state (read „Herkunft, Freigegeben“).
   * Ignored without `badge`. Register it as for any `lc-icon`.
   * @default undefined
   */
  badgeIcon?: string;
  /**
   * Kit icon name (`lc-icon`'s `name`), drawn before the value on its first
   * line, in the value's colour and at the size of its text (1em) (since 3.46).
   * Always decorative (`aria-hidden`), so the value's text must say what the
   * icon shows („6,7 % über Budget“ with `arrow-up`). It is not part of a link
   * and comes before a badge. Register it as for any `lc-icon`. Since 3.62:
   * `iconLabel` names it instead.
   * @default undefined
   */
  icon?: string;
  /**
   * Accessible name of `icon` (since 3.62), e.g. „von der KI berechnet“: the
   * icon is then announced before the value (`role="img"` with this
   * `aria-label` on the `lc-icon`, in the prerendered HTML) and in a clickable
   * row's name. Unset, empty or whitespace: decorative as before. Ignored
   * without `icon`, with `statusTone` (which replaces the icon) and on a
   * `total` with `values`. The look doesn't change.
   * @default undefined
   */
  iconLabel?: string;
  /**
   * The sum item (since 3.36): the look of the `footerRow` of `lc-table`, a 2 px
   * line above and the selected ground, term and value semibold with tabular
   * figures; its `emphasis` is ignored. In a card its ground runs to the side
   * edges (see `flush`), and at the end of the card to the lower edge (see
   * `flushEnd`). `totalAriaLabel` is read before its term. Usually the last item.
   * @default false
   */
  total?: boolean;
  /**
   * Lines of a `total` item, one per sum (Plan, Ist), each its own small term
   * and value, end-aligned (since 3.53). They replace `value` on screen (with
   * its `valueSuffix`, `badge`, `icon`, `href`); a line breaks only between its
   * term and its value. Read as „Plan 395.000,00 € Ist 302.500,00 €“, after
   * `totalAriaLabel` and the term. Ignored without `total`; empty: as a plain
   * total.
   * @default undefined
   */
  values?: readonly DescriptionListValueLine[];
  /**
   * An 8 px decorative status dot before the value's first line, with the value
   * in the tone's ink at 600, with the tones of `lc-status-dot`,
   * each 4.5:1 or more in both themes. The value stays the read text, so it must name the state („In
   * Prüfung“). `badge` wins over it, and so does `total`. It replaces `icon`
   * when both are set. A link keeps its ink, a `valueSuffix` its muted look.
   * With `statusEmphasis="dot"` on the list only the dot has the tone.
   * @default undefined
   */
  statusTone?: StatusDotTone;
  /**
   * Label of an action at the row's end, e.g. "Change" (since 4.1): a button, or
   * a link with `actionHref`. Emits `actionClick`. When the value and the action
   * don't fit side by side, the action moves under the value. Ignored on a `total`.
   * @default undefined
   */
  action?: string;
  /**
   * Kit icon name (`lc-icon`'s `name`), drawn before the label of `action`
   * (since 4.1). Decorative. Register it as for any `lc-icon`.
   * @default undefined
   */
  actionIcon?: string;
  /** Address that makes `action` a link instead of a button (since 4.1). @default undefined */
  actionHref?: string;
  /**
   * Accessible name of `action` (since 4.1). It has to contain the visible label.
   * Unset: the label and the term, "Change: Project lead".
   * @default undefined
   */
  actionAriaLabel?: string;
  /**
   * Picture (starts with `http`, `/` or `data:`) or initials before the term
   * (since 4.1); an empty string draws the person. Decorative: the value names the
   * person. The term starts after it, so give it to every row or to none. 32 px, in
   * a small list 24 px, or `--lc-avatar-size` on the list. Ignored on a `total`.
   * @default undefined
   */
  avatar?: string;
  /** Colour of the initials in `avatar`, as `color` of `lc-avatar` (since 4.1). @default 'default' */
  avatarColor?: AvatarColor;
  /** Optional opaque payload echoed back in `itemClick` and `actionClick`. */
  id?: string;
}

/** What `actionClick` emits (since 4.1). */
export interface DescriptionListActionEvent {
  /** The item whose action was pressed. */
  item: DescriptionListItem;
  /** The native click; `preventDefault()` keeps a link from being followed. */
  event: MouseEvent;
}

/** One line of a `total` item's `values` (since 3.53): a small term and its amount. */
export interface DescriptionListValueLine {
  /** The line's term („Plan“), small and muted before the value. */
  term: string;
  /** The line's value („395.000,00 €“), as the total's value. */
  value: string;
}

export type DescriptionListLayout = 'rows' | 'stacked';
export type DescriptionListSize = 'sm' | 'md';

/**
 * Lines between the rows.
 * - `line`    solid hairline under each row (the default in `rows`)
 * - `divider` subtle dashed line, for the dense card look
 * - `none`    no row separator (the default in `stacked`)
 *
 * Orthogonal to `showLeaders`, which draws dotted leaders *between* term and value.
 */
export type DescriptionListSeparator = 'line' | 'divider' | 'none';

/**
 * Where the `statusTone` of an item shows.
 * - `value` on the dot and on the value (its ink, at 600)
 * - `dot`   on the dot alone
 */
export type DescriptionListStatusEmphasis = 'value' | 'dot';

/** Counter for generated ids: they follow creation order, so prerendered HTML is the same in every build. */
let nextUniqueId = 0;

/**
 * Description list for key/value metadata (a styled `<dl>`).
 *
 * Use for the fields of one record as term and value; a collection of items is `lc-list`.
 *
 * Features:
 * - `rows` layout: term on the left, value on the right, with an optional
 *   dotted leader line connecting them.
 * - `rows`: a row that is too narrow is shared — term and value each keep their
 *   width up to half of the free width (row − 16 px, with drawn leaders
 *   row − 32 px); the longer one wraps in the rest: the term at spaces, the
 *   value at spaces or inside an unbroken string (since 3.26).
 * - `rows` (since 3.39): when term and value can't each keep `min(100%, 6em)`
 *   (or their whole text) side by side, the value moves onto its own line,
 *   right-aligned, so an amount like „214.300,00 €“ doesn't break inside. Terms
 *   hyphenate compounds of 12 letters or more (set `lang`).
 * - `stacked` layout: term above value, for narrow columns.
 * - Per-row value emphasis and optional links.
 * - Semantic markup (`<dl>`/`<dt>`/`<dd>`) for accessibility; `clickable`
 *   rows hold a native button (named by term and value) that the keyboard
 *   reaches, and the `dl` keeps its term and value pairs.
 * - Since 3.36: an item's value as a badge (`badge`, `badgeTone`), and a sum
 *   item (`total`) with the look of the table's `footerRow`, announced with
 *   `totalAriaLabel`.
 * - Since 3.46: a decorative kit icon before an item's value (`icon`), in the
 *   value's colour and size.
 * - Since 3.49: links that open in a new tab (`external`), with an icon and the
 *   hidden `externalLinkHint`.
 * - Since 3.53: value lines on a sum item (`values`: Plan and Ist under each
 *   other) and a status dot with the value in the tone's ink (`statusTone`);
 *   with `statusEmphasis="dot"` only the dot has the tone.
 * - Since 3.54: a decorative icon in an item's badge (`badgeIcon`).
 * - Since 3.62: an item's icon can be announced (`iconLabel`, `role="img"`).
 * - Since 4.1: an action at a row's end (`action`: a button or a link, 44 px to
 *   touch), an avatar before the term (`avatar`), a chevron on rows that lead
 *   somewhere (`showChevron`), lines in the `stacked` layout too (`separator`), and
 *   a `total` whose ground runs to the side edges of the card (`flush`).
 * - Since 4.2: values that stay on one line (`valueNowrap`), and a `total` that
 *   closes the corners of its card from a component of your own (`flushEnd`).
 *
 * @example
 * ```html
 * <lc-description-list
 *   [items]="[
 *     { term: 'Repository', value: 'example/project', href: '#', emphasis: 'primary' },
 *     { term: 'Access', value: 'Token stored · read only' },
 *     { term: 'Status', value: 'Maintained', emphasis: 'strong' }
 *   ]"
 *   [showLeaders]="true" />
 * ```
 */
@Component({
  selector: 'lc-description-list',
  standalone: true,
  imports: [AvatarComponent, BadgeComponent, ButtonComponent, ButtonLinkComponent, IconComponent, StatusDotComponent],
  // Since 3.49: the external link's glyph renders without the app registering it. Since 4.1: the chevron too.
  viewProviders: [ɵprovideKitIcons([ICON_CHEVRON_RIGHT, ICON_EXTERNAL_LINK])],
  templateUrl: './description-list.component.html',
  styleUrls: ['./description-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // How far the ground of a total runs on a card (the sheet's rules of the total item).
  host: {
    '[class.lc-dl-host--sum]': 'endsWithTotal()',
    '[class.lc-dl-host--flush]': 'flush() || flushEnd()',
    // The card and the popover look for this class: the element around the list then closes their corners.
    '[class.lc-ends-card]': 'endsWithTotal() && flushEnd()',
  },
})
export class DescriptionListComponent {
  /** Rows to render. */
  readonly items = input.required<readonly DescriptionListItem[]>();

  /**
   * Row layout.
   * - rows: term left / value right (default)
   * - stacked: term above value
   * @default 'rows'
   */
  readonly layout = input<DescriptionListLayout>('rows');

  /**
   * Draw a dotted leader line between term and value. Only applies to the
   * `rows` layout.
   * @default false
   */
  readonly showLeaders = input<boolean>(false);

  /** Text size and row padding: `sm` 12 px text with 4 px rows, `md` the text size of the page (14 px; 15 px below 1024 px, on touch and in `roomy`, since 4.2) with 8 px rows. @default 'md' */
  readonly size = input<DescriptionListSize>('md');

  /**
   * Lines between the rows: `line`, `divider` (dashed) or `none`. Left out: `line`
   * in `rows`, `none` in `stacked`. Since 4.1 a value also draws in `stacked`.
   * Orthogonal to `showLeaders`.
   * @default undefined
   */
  readonly separator = input<DescriptionListSeparator | undefined>(undefined);

  /**
   * Where the `statusTone` of an item shows: `value` on the dot and on the value (its
   * ink, at 600), `dot` on the dot alone, so the value looks like the other values of
   * the list, its `emphasis` included (since 4.1). Take `dot` where states also stand
   * in a table or a list beside it as a dot and a word.
   * @default 'value'
   */
  readonly statusEmphasis = input<DescriptionListStatusEmphasis>('value');

  /**
   * Draws a chevron at the end of a row that leads somewhere: a link value, or
   * every row when `clickable` (since 4.1). A link row then takes the press on
   * its whole area, at least 44 px high. Without `clickable`, an `external` link
   * keeps its own icon instead.
   * @default false
   */
  readonly showChevron = input<boolean>(false);

  /**
   * Whether rows are interactive. When set, each row holds a native button,
   * named by its term and value, that Tab reaches; Enter, Space and a click
   * anywhere on the row emit `itemClick`. The `dl` keeps its term and value
   * pairs. Set this whenever you handle `itemClick`.
   * @default false
   */
  readonly clickable = input<boolean>(false);

  /**
   * Read before the term of a `total` item and not shown (since 3.36): „Summe“
   * makes a screen reader read „Summe, Gesamtkosten Ist, 522.530,00 €“. Empty
   * adds nothing.
   * @default ''
   */
  readonly totalAriaLabel = input<string>('');

  /**
   * Visually hidden text read after the value of an `external` link
   * (since 3.49, as `lc-footer`): „Rahmenvertrag 2026 (öffnet in neuem Tab)“.
   * German: „(öffnet in neuem Tab)“. Empty adds none.
   * @default '(opens in a new tab)'
   */
  readonly externalLinkHint = input<string>('(opens in a new tab)');

  /**
   * The ground of a `total` runs to the side edges of the card, drawer, modal or
   * popover around the list; its texts stay in line with the other rows (since 4.1).
   * Directly in such a body it does so by itself; set it for a list in a component
   * of your own. Without effect outside such a surface and without a `total`.
   * @default false
   */
  readonly flush = input<boolean>(false);

  /**
   * The list is the last part of its card or popover (since 4.2): as `flush`, and the
   * ground of the `total` also reaches the lower edge and closes the corners. Works at
   * any depth; the element of your own around the list has to be the last one in the
   * card's body and has no padding. In a card with a footer, a drawer or a modal it is
   * `flush` only. Directly in the body of a card the total does so by itself. Without
   * effect without a `total`.
   * @default false
   */
  readonly flushEnd = input<boolean>(false);

  /**
   * Keeps every value on one line in the `rows` layout, for amounts, dates and short
   * figures: in a narrow row the term wraps, not the value (since 4.2). Where both do
   * not fit beside each other, the value takes a line of its own. Only a value that is
   * wider than the whole row still breaks, so nothing is cut. In `stacked` a value has
   * the whole width already.
   * @default false
   */
  readonly valueNowrap = input<boolean>(false);

  /** Emitted when a row is clicked (or activated via keyboard when `clickable`), not for its `action`. */
  readonly itemClick = output<DescriptionListItem>();

  /**
   * The action of a row was pressed (since 4.1); `itemClick` isn't emitted for it.
   * Has the shape of `linkClick` of `lc-list`, because an action can be a link: in
   * a router app call `event.preventDefault()` and navigate. A link emits plain
   * clicks only, so a new tab (Ctrl, Cmd or the middle button) stays the browser's.
   */
  readonly actionClick = output<DescriptionListActionEvent>();

  /**
   * The visually hidden start of a total's term: „Summe,“ (since 3.36). The
   * space after it is the template's (since 3.39, one space, not two).
   */
  protected readonly totalPrefix = computed(() => {
    const label = this.totalAriaLabel().trim();
    return label ? `${label},` : '';
  });

  /**
   * A plain value's text (since 3.39): with no space at the dd's edges, and one
   * before a suffix (the space the suffix always had).
   */
  protected plainValue(item: DescriptionListItem): string {
    const value = item.value ?? '';
    return item.valueSuffix ? `${value} ` : value;
  }

  /**
   * Whether a badge item also shows its `value` as text (since 3.36): not when
   * it is empty or the badge's word.
   */
  protected badgeShowsValue(item: DescriptionListItem): boolean {
    const value = (item.value ?? '').trim();
    return value !== '' && value.toLowerCase() !== (item.badge ?? '').trim().toLowerCase();
  }

  /** Whether the list ends with a `total`, whose ground then closes the corners of a card. */
  protected readonly endsWithTotal = computed(() => {
    const items = this.items();
    return !!items[items.length - 1]?.total;
  });

  /** Since 3.62: the item's `iconLabel`, trimmed; `null` when it is unset or blank. */
  protected iconLabelOf(item: DescriptionListItem): string | null {
    return item.iconLabel?.trim() || null;
  }

  /** Since 3.53: a `total` item with at least one value line (`values`). */
  protected hasLines(item: DescriptionListItem): boolean {
    return !!item.total && !!item.values?.length;
  }

  /** Since 3.53: the item's `statusTone`, unless a `badge` or `total` wins over it. */
  protected toneOf(item: DescriptionListItem): StatusDotTone | null {
    return item.statusTone && !item.badge && !item.total ? item.statusTone : null;
  }

  /** The label of the item's `action`, trimmed; empty when it has none, and on a `total`. */
  protected actionOf(item: DescriptionListItem): string {
    return item.total ? '' : (item.action?.trim() ?? '');
  }

  /** The action's name: "Change: Project lead", so every action of the list has its own. */
  protected actionName(item: DescriptionListItem): string {
    return item.actionAriaLabel?.trim() || `${this.actionOf(item)}: ${item.term}`;
  }

  /** Whether the row starts with an avatar: any `avatar`, also an empty one (the person). */
  protected hasAvatar(item: DescriptionListItem): boolean {
    return typeof item.avatar === 'string' && !item.total;
  }

  /** Whether `avatar` is the address of a picture, by the rule of `lc-list`; otherwise it holds initials. */
  protected isPicture(avatar: string | undefined): boolean {
    return /^(?:http|\/|data:)/.test(avatar ?? '');
  }

  /**
   * A row whose link takes the press on the whole row: with `showChevron`, unless the
   * row is `clickable` or the link opens a new tab. Not when a badge or the lines of a
   * total stand in the link's place.
   */
  protected isLinkRow(item: DescriptionListItem): boolean {
    const isDrawn = !this.hasLines(item) && (!item.badge || this.badgeShowsValue(item));
    return this.showChevron() && !!item.href && !item.external && !this.clickable() && isDrawn;
  }

  /** Whether the row ends with a chevron. */
  protected hasChevron(item: DescriptionListItem): boolean {
    return (this.showChevron() && this.clickable()) || this.isLinkRow(item);
  }

  /** Generated id prefix, taken once per instance, so later ids don't shift. */
  private readonly uid = `lc-dl-${nextUniqueId++}`;

  /** Id of row `index`'s term (only rendered when `clickable`). */
  protected termId(index: number): string {
    return `${this.uid}-t${index}`;
  }

  /** Id of row `index`'s value (only rendered when `clickable`). */
  protected valueId(index: number): string {
    return `${this.uid}-v${index}`;
  }

  protected readonly hostClasses = computed(() =>
    [
      'lc-dl',
      `lc-dl--${this.layout()}`,
      `lc-dl--${this.size()}`,
      `lc-dl--sep-${this.separator() ?? (this.layout() === 'stacked' ? 'none' : 'line')}`,
      this.showLeaders() && this.layout() === 'rows' ? 'lc-dl--leaders' : '',
      this.showChevron() ? 'lc-dl--chevrons' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected valueClass(item: DescriptionListItem): string {
    // A total is always strong (since 3.36): its `emphasis` is ignored. 3.46:
    // an icon widens the value's `rows` basis; without one the string is as
    // before. Since 3.49: so does an external link's icon. Since 3.53: a status
    // dot widens it like an icon; value lines take their widest line as the
    // basis (`lc-dl__value--lines`). Since 4.2: `valueNowrap` does that for every value.
    const base = `lc-dl__value lc-dl__value--${item.total ? 'strong' : (item.emphasis ?? 'default')}${this.hasLines(item) ? ' lc-dl__value--lines' : ''}`;
    const icon = item.icon || this.toneOf(item) ? `${base} lc-dl__value--icon` : base;
    const link = this.isExternal(item) ? `${icon} lc-dl__value--external` : icon;
    return this.valueNowrap() && this.layout() === 'rows' ? `${link} lc-dl__value--nowrap` : link;
  }

  /** Since 3.49: an `external` item with an `href` (without one, `external` is ignored). */
  protected isExternal(item: DescriptionListItem): boolean {
    return !!item.external && !!item.href;
  }

  /** A click anywhere on the row, except on its action. */
  protected onRowClick(event: Event, item: DescriptionListItem): void {
    if ((event.target as Element | null)?.closest('.lc-dl__item-action')) return;
    this.itemClick.emit(item);
  }

  /** A press on the action. A link only reports what the browser would follow in this tab. */
  protected onActionClick(event: MouseEvent, item: DescriptionListItem): void {
    if (item.actionHref && (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
    this.actionClick.emit({ item, event });
  }

  /**
   * Keydown dispatched on the row itself (a consumer's test, a script). Keys
   * from the row's button or a nested link are theirs: the button's native
   * activation clicks it, and the click bubbles to the row.
   */
  protected onRowKeydown(event: KeyboardEvent, item: DescriptionListItem): void {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.itemClick.emit(item);
    }
  }
}
