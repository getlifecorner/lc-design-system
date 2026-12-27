# Design 092 b2: hero, header, side navigation, right to left, lists, avatar

- **Status:** ready for the build, frozen since the handoff in [log.md](log.md)
- **Spec:** [spec.md](spec.md) — AC-22, 23, 25, 26, 27, 38 … 44, each with AC-1 … 9. Builds on Part A of [design.md](design.md) (AC-20, 21, 24, 33) and contradicts none of it.
- **Change notes:** 2026-12-26 23:25, after the review of the package "rows" (R2-1 and R2-2 in [review-b2-rows.md](review-b2-rows.md)): in the SCSS block of AC-40…42 the action's place in a wrapped row and the leader beside an action, a person or a chevron, marked "corrected"; new values under *Measured*. 2026-12-27, after the review of the package "frame" (R-F4 in [review-frame.md](review-frame.md)): a limit of AC-22 under *Backlog* in §8, no rule. Nothing else changed since the handoff.
- **Measured on:** the static Storybook of 4.0.0 in Chromium. The SCSS blocks below were compiled inside their sheets and put into its stories (`tmp/092/b2/`, shots in `tmp/story-shots/092/b2/`). Rules are named by selector, because the lines move on the branch. "1280@200" is a 1280 px window with 200 % text (root 32 px).

## 1. Approach

| AC | Decision |
|---|---|
| 22 | With enlarged text (from 125 %) the hero goes by its own room in `rem`: two columns from 54rem of content, which is what browser zoom shows. At 100 % text and below 1024 px nothing changes |
| 23 | `lc-header`: input `showLogoOnDesktop`, CSS only |
| 25 | `groupLinks` on `lc-sidenav` and `lc-sidenav-placeholder`. Opt-in, because 4.0 ignores the `route` of a group and existing items carry one |
| 26 | `reserveIcon` on both, named like `reserveChevron` of `lc-list` |
| 27 | Holds in 4.0.0: corrected JSDoc, a story and a check, no CSS |
| 38 | App shell and bottom bar change sides. The table's phone rows are right already; its dead stack block goes |
| 39 | Input `flush` on `lc-list`; the hook alone reaches the edge only in a `padding="none"` card |
| 40 | Flat fields on the item as on `ListItem`, output `actionClick` |
| 41 | `separator`, once set, also draws in `stacked`; left out, nothing changes |
| 42 | `showChevron` as on `lc-list` |
| 43 | Both hooks in every size class, plus one rule that lets the host follow the box |
| 44 | `xs-sm` (28 px) and `lg-xl` (56 px) |

**Readings of the spec.** AC-23: `navPlacement` is an input of `lc-app-shell`; the option stands on the header, which draws the logo. AC-38: the "stacked rows" people see are `.lc-table--phone-list`, logical since 3.51 (360 px, RTL: rows 17…343, texts start at 326). `.lc-table-wrapper--stack` and `data-label` are set by no template, story or spec of the table, so Part A's AC-35 has nothing to change there.

## 2. Public API

| Kind | Name | Type | Default | JSDoc |
|---|---|---|---|---|
| input, header | `showLogoOnDesktop` | `boolean` | `true` | `false` hides the logo from 1024 px, where a full-height side navigation shows the brand (`lc-app-shell navPlacement="full-height"`); below 1024 px it stays (since 4.1). Hidden means `display: none`: no tab stop, not read out. The title stays. Without effect when `showLogo` is off. |
| input, sidenav and placeholder | `groupLinks` | `boolean` | `false` | An item with `children` and a `route` is a link to its own page, beside a button that unfolds the children (since 4.1). With an empty `route` it stays a button. Off, the route of a group is ignored. With `railGroupMenu` the group's page is the first entry of its menu. |
| input, sidenav | `groupToggleAriaLabel` | `string` | `'Subpages of {label}'` | Name of the button that unfolds a linked group (`groupLinks`, since 4.1). `{label}` is the group's label; `aria-expanded` says whether it is open. |
| input, sidenav and placeholder | `reserveIcon` | `boolean` | `false` | Items of a section without an `icon` keep the icon column, so all labels start on one line (since 4.1). Inside a group the column is kept when another item of the group has an icon. Not on the collapsed rail. |
| input, list | `flush` | `boolean` | `false` | The rows run to the side edges of the card, drawer, modal or popover around the list, their texts stay in line with its heading (since 4.1). Works at any depth, also in a component of your own. Without effect outside such a surface, with `framed` and with `variant="card"`. |
| item field, description-list | `action?` | `string` | — | Label of an action at the row's end, e.g. "Change" (since 4.1): a button, or a link with `actionHref`. Emits `actionClick`. Ignored on a `total`. |
| | `actionIcon?`, `actionHref?` | `string` | — | Icon before the label (decorative) · address that makes the action a link. |
| | `actionAriaLabel?` | `string` | `"<action>: <term>"` | Accessible name of the action; it has to contain the visible label. |
| | `avatar?` | `string` | — | Picture (starts with `http`, `/` or `data:`) or initials before the term (since 4.1); an empty string draws the person. Decorative: the value names the person. The term starts after it, so give it to every row or to none. Ignored on a `total`. |
| | `avatarColor?` | `AvatarColor` | — | Colour of the initials, as `color` of `lc-avatar`. |
| output, description-list | `actionClick` | `DescriptionListActionEvent` = `{ item: DescriptionListItem; event: MouseEvent }`, exported | — | The action of a row was pressed (since 4.1); `itemClick` isn't emitted for it. Has the shape of `linkClick` of `lc-list`, because an action can be a link: in a router app call `event.preventDefault()` and navigate. |
| input, description-list | `separator` | `DescriptionListSeparator \| undefined` | `undefined` | Lines between the rows: `line`, `divider` (dashed) or `none`. Left out: `line` in `rows`, `none` in `stacked`. Since 4.1 a value also draws in `stacked`. |
| input, description-list | `showChevron` | `boolean` | `false` | Draws a chevron at the end of a row that leads somewhere: a link value, or every row when `clickable` (since 4.1). A link row then takes the press on its whole area. An `external` link keeps its own icon instead. |
| type | `AvatarSize` | adds `'xs-sm'`, `'lg-xl'` | — | 28 and 56 px (1.75, 3.5 rem), between the sizes in their names (since 4.1). |
| CSS hooks, avatar | `--lc-avatar-size`, `--lc-avatar-font-size` | length | value of `size` | A box and text size of your own, e.g. `32px` and `12px` that don't grow with the text (since 4.1). Set both, on the avatar or on its row, not on the page: they are inherited. Dot, corner, person, group overlap and counter follow; `size` then only sets their proportions. |

**Default rendering unchanged:** each new class, box and attribute appears only with its input or field. Exceptions in §8.

## 3. Rules per AC

### AC-22 `hero.component.scss`

Inside `@media (min-width: 1024px)`, directly after the media grid; the picture is the one below 1024 px.

```scss
@include mix.enlarged-text {
  .hero { container: lc-hero / inline-size; }

  @container lc-hero (max-width: 53.98rem) {
    :where(.hero:not(.hero--align-center)) .hero__inner:has(> .hero__media:not(:empty)) {
      display: block;

      > .hero__media { max-width: var(--lc-hero-media-width, 23rem); margin-top: var(--_media-top, 2.5rem); padding-top: var(--_media-pad, 1.5rem); border-top: 1px solid var(--lc-hairline); }
    }
  }
}
```

`.hero--slim` sets `--_media-top: 1rem; --_media-pad: 0.75rem`.

| Window@text (content) | 4.0.0: title, hero height | 4.1 |
|---|---|---|
| 640, 1024, 1280@100 · 360@200 | | the same |
| 1280@125, 1536@150, 2048@200 (55rem) | two columns | the same |
| 1024@200 (23rem) | 168 px, 11 lines, 1863 | 736 px, 2 lines, 859 |
| 1280@200 (31rem) | 265 px, 6 lines, 1197 | 992 px, 2 lines, 802 |
| 1920@200 (51rem) | 784 px, 2 lines, 630 | 1632 px, 1 line, 703 |
| 1280@200 `slim` | 277 px, 3 lines, 466 | 1024 px, 1 line, 426 |
| 1920@200 `contentWidth="lg"` (30rem) | 253 px, 6 lines, 1197 | 960 px, 2 lines, 802 |

JSDoc of `[hero-media]`: "… beside it from 1024 px; with enlarged text only while the hero has 54rem for both (since 4.1)."

### AC-23 `header.component.*`

Class `lc-header--no-desktop-logo` on `.lc-header` for `false`:

```scss
@media (min-width: 1024px) {
  .lc-header--no-desktop-logo {
    .lc-header__logo,
    .lc-header__brand:has(> .lc-header__logo:only-child) { display: none; }
  }
}
```

Measured: the title starts at the header's padding, 44 px earlier (logo 32, gap 12); 1023 and 360 px equal 4.0.0. The JSDoc of `navPlacement` and the docs table in `app-shell.stories.ts` name this input instead of `showLogo` off.

### AC-25 sidenav: a group that is a link

```
row 42 (tree 36, touch 44)
| 13 [icon 20] 12 [label ………………]  [action 28] [v 28] |
                       px from the end: 43…87   −1…43   two 44 px layers that touch, no overlap
```

- **DOM and tab order:** `a.lc-sidenav__nav-item.lc-sidenav__nav-item--parent` (bindings of a leaf link plus those of the group button: tooltip, hint, context menu, muted, busy, disabled), the row action, `button.lc-sidenav__action-btn.lc-sidenav__disclosure[aria-expanded][aria-label]` with `.lc-sidenav__nav-chevron` inside, the children. The class `--parent` stays on the link: the tree rule (36 px rows) reads it.
- **Rules,** directly after the block of `.lc-sidenav:not(.lc-sidenav--collapsed) .lc-sidenav__nav-item-row:has(> .lc-sidenav__action-btn)`:

```scss
.lc-sidenav:not(.lc-sidenav--collapsed) .lc-sidenav__nav-item-row:has(> .lc-sidenav__disclosure) {
  > .lc-sidenav__nav-item--parent { padding-inline-end: calc(var(--_row-end) + 26px); }
  &:has(> .lc-sidenav__disclosure:nth-child(3)) > .lc-sidenav__nav-item--parent { padding-inline-end: calc(var(--_row-end) + 66px); }

  // The link stays in each selector: Angular weighs every compound, and `--parent + action-btn` above has four.
  > .lc-sidenav__nav-item--parent ~ .lc-sidenav__disclosure {
    inset-inline-end: calc(var(--_row-end) - 6px);
    color: var(--lc-sidenav-fg, var(--_lc-sidenav-t-fg));
    opacity: 1;

    &::before { inset-inline: -8px; }
  }

  > .lc-sidenav__nav-item--parent + .lc-sidenav__action-btn:not(.lc-sidenav__disclosure) { inset-inline-end: calc(var(--_row-end) + 34px); }

  &:hover > .lc-sidenav__nav-item--parent ~ .lc-sidenav__disclosure,
  > .lc-sidenav__nav-item--has-active-child ~ .lc-sidenav__disclosure { color: var(--lc-sidenav-strong-fg, var(--_lc-sidenav-t-strong-fg)); }
  > .lc-sidenav__nav-item[aria-current='page'] ~ .lc-sidenav__disclosure { color: var(--lc-sidenav-active-fg, var(--_lc-sidenav-t-active-fg)); }
}

.lc-sidenav__disclosure[aria-expanded='true'] > .lc-sidenav__nav-chevron { transform: none; }
```

- **Measured:** arrow and row height as in 4.0.0 (42/36, touch 44, 58 at 200 %), RTL mirrored; the label keeps 175 px (4.0.0: 173 without, 189 with an action), nested with an action 89 instead of 105 px. In a group the two layers are −4…40 and 40…84 px, because its rows end 10 px from the edge. At 200 % the label has 163 px; a longer one ends in an ellipsis with its `title`, as in 4.0.0.
- **Logic** (`internal/navigation/navigation-current.ts`, shared with the placeholder): `navigationLinks(items, groupLinks = false)` puts a linked group before its children, so it wins over a child with the same route (drop such a child). `currentItemParents()` also returns the current item when it is a group: it opens once when it becomes current and can be folded again; a lazy group then emits `expandRequest`. `aria-current="page"` and the current look on the link; with a current child `--has-active-child`. Link → `handleItemClick` (closes the drawer), button → `toggleExpanded`. `disabled` and `loading` count for both. The placeholder draws no arrow; there the input only decides which groups stand open (JSDoc: "Set it as on `lc-sidenav`: the same groups then stand open (since 4.1).").
- **Rail:** without `railItems` the icon is the link (no button). With `railGroupMenu` the group's page is the menu's first entry (icon, label, badge, `current`, `dividerAfter`), the head `.lc-sidenav__rail-menu-head` isn't drawn for it, `railMenuCurrent` and `onRailMenuItem` include the group; a nested linked group is the first entry of its menu section.
- `NavigationItem.route`: "On an item with `children` it is used with `groupLinks` (since 4.1)."

### AC-26, 27 sidenav

- **Icon column:** one more branch at the end of the `@if` chain in `#itemContent`: `<span class="lc-sidenav__nav-icon" aria-hidden="true"></span>`, for direct items of a section and for items of a group with an icon beside them, never on the rail. The placeholder draws the same empty box. Label x: 23 → 55 px (nested 50 → 78), docked, `sm`, drawer; 67 at 200 %; rail unchanged.
- **Bottom slot:** in `lc-app-shell` below a 64 px header the slot stands at 840…900 of a 900 px window (600: 540…600). 13 items, badge with hidden text on the 11th, 600 px: panel 536/536, only `.lc-sidenav__nav` scrolls (779/319, `sm` 672/359). JSDoc of `[sidenav-bottom]`: "The slot stands at the panel's bottom edge. The panel is as tall as its box: in `lc-app-shell` the window below the header; elsewhere give the parent a height."

### AC-38 right to left

- **Table:** delete `.lc-table-wrapper--stack` and the comment sentence "The stack mode stays physical."
- **App shell:** the LTR rules stay; the block stands before `@media (min-width: 1440px)`. `[shell-bottom-bar]` takes `left: max(16px, env(safe-area-inset-left, 0px))` and `right: max(16px, env(safe-area-inset-right, 0px))` instead of the `inset-inline` pair: a notch has a physical side.

```scss
@media (min-width: 1024px) {
  .lc-app-shell__nav:dir(rtl) { padding-left: 0; padding-right: env(safe-area-inset-right, 0px); }
  .lc-app-shell:not(:has(> .lc-app-shell__nav:empty)) .lc-app-shell__body:dir(rtl),
  .lc-app-shell--nav-full-height:not(:has(> .lc-app-shell__nav:empty)) > .lc-app-shell__header:dir(rtl) {
    padding-left: env(safe-area-inset-left, 0px); padding-right: 0;
  }
}
```

- **Bottom bar:** `.lc-bottom-nav__badge` takes `inset-inline-start: calc(50% + 6px)` instead of `left`. Last entry: `top: 2px; inset-inline-end: 0; justify-content: flex-end`, `> lc-badge { flex: none }`, `&::after { content: ''; flex: 1 }`, without `direction`: the spacer keeps a short badge at its start, a wide one grows towards the middle, and its text follows the page's direction, as in every other entry.

| Insets left 40, right 24 | 4.0.0 | 4.1 |
|---|---|---|
| RTL 640 × 360, `[shell-bottom-bar]` | 24…600 | 40…616 |
| RTL 1280, nav / header and body | L40 / R24 | R24 / L40 |
| RTL 360, "3" (icon centre 180) · "99+" (entry 9…77.4) | 186…207.7 · 40…77.4 | 152.3…174 · 9…46.4 |
| LTR, everything | — | the same |

### AC-39 `list.component.*`

`lc-list-host--flush` when `flush() && inSurface && !framed() && variant() !== 'card'`; `--bare` gets `&& !flush()`. The block stands after `:host(.lc-list-host--bare)`.

```scss
:host(.lc-list-host--flush) {
  display: block;
  margin-inline: calc(-1 * var(--_lc-surface-in, 0px));
  --_lc-list-in: var(--_lc-surface-in, var(--lc-card-padding));
  --_lc-list-divider-end: 0px;
  --_lc-list-row-radius: 0;
}
:host(.lc-list-host--flush) .lc-list { border-radius: 0; }
```

360 px, card inside 17…343: hover ground 26…334 → 17…343, text = heading = 34, divider from the text to the edge; 1280 px and RTL alike; at 200 % ground 33…327, text = heading = 50. Only the sides: for rows up to the head and the foot use `padding="none"`.

### AC-40, 41, 42 `description-list.component.*`

```
360 px, rows                                      360 px, stacked with lines
(AV) Projektleitung    Aylin Demir   Ändern       Ansprechpartner
16…48 60…152           211…286      298…344       Samuel Okoye                E-Mail
row 45.6 (plain 37), box of the action 44         row 62.6 (plain 62), with lines 71.6 (plain 71)
```

- **Markup:** row children in order: `<lc-avatar class="lc-dl__avatar" aria-hidden="true" [decorative]="true" fallback="person">`, `sm`, in a small list `xs`; `dt`, leader, value `dd`; `&ngsp;<dd class="lc-dl__item-action">` with `<lc-button variant="link" [flush]="true" [ariaLabel]>` or `<a lcButton … [attr.aria-label]>`, `sm`, in a small list `xs`; `<lc-icon class="lc-dl__chevron" aria-hidden="true" name="chevron-right" size="sm" [decorative]="true">`. `aria-hidden` stands on both hosts, as on the leader: axe `definition-list` fails for every other visible child of a row that is no `dt` or `dd`, and `decorative` hides only what is inside. New `@if`s stand between these, never inside the value `dd` (its comment anchors are pinned). `.lc-dl__action` stays the row's own button. The row's click handler returns when `(event.target as Element).closest('.lc-dl__item-action')`; keys need nothing.
- **Classes:** on the row `lc-dl__row--with-action`, `--with-avatar`; `lc-dl--chevrons` on the `dl`; a link row (`showChevron`, `href`, neither `external` nor `clickable`) gets `lc-dl__row--clickable` (44 px, hover) and `lc-dl__row--link`. The separator class comes from `separator() ?? (layout() === 'stacked' ? 'none' : 'line')`.
- **Tab order:** link in the value, the row's button, the action.
- **Place:** the block stands directly after the `.lc-dl { … }` block, before *clickable row target*: at equal weight the clickable rules win, and the specs that pin the end of the sheet hold.

```scss
.lc-dl__row--with-action { --_area: max(0px, calc((44px - 1lh) / 2)); } // 11.5 px; 1 px at 200 % text
.lc-dl__item-action {
  --lc-button-flush-align: end;
  --lc-button-flush-min-height: 44px;
  position: relative; z-index: 1; // over the next row, which it reaches by up to 8 px, and over the area of a link row
  flex: 0 1 auto; margin: calc(-1 * var(--_area)) 0; padding-inline-start: var(--lc-space-1); // corrected (R2-1): no `margin-inline-start: auto`, it halved the room with the value's
}
.lc-dl:has(.lc-dl__item-action) { isolation: isolate; }
.lc-dl--rows > .lc-dl__row.lc-dl__row--with-action {
  justify-content: flex-end; // corrected (R2-1): an action alone on its line stands at the row's end
  padding-block: max(var(--lc-space-2), var(--_area)); row-gap: var(--_area);
  > .lc-dl__term { margin-inline-end: auto; } // corrected (R2-1): a term alone on its line stays at the start
  > .lc-dl__value { margin-block-start: calc(-1 * var(--_area)); flex-basis: min(100%, 10em); }
}
.lc-dl--stacked > .lc-dl__row.lc-dl__row--with-action {
  flex-flow: row wrap; align-items: baseline; gap: var(--_area) var(--lc-space-3);
  > .lc-dl__term { flex: 0 0 100%; margin-block-end: calc(var(--lc-space-1) - var(--_area)); }
  > .lc-dl__value { flex: 1 1 min(100%, 10em); }
  > .lc-dl__item-action { padding-inline-start: 0; }
}
.lc-dl--stacked > .lc-dl__row > .lc-dl__term { overflow-wrap: break-word; hyphens: auto; hyphenate-limit-chars: 12 4 3; }
@include mix.enlarged-text {
  .lc-dl--stacked .lc-dl__item-action { --lc-button-flush-align: start; }
}

.lc-dl__row--with-avatar {
  --_avatar: var(--lc-avatar-size, 2rem);
  position: relative; box-sizing: border-box; align-content: center;
  min-height: calc(var(--_avatar) + 2 * var(--lc-space-1-5)); padding-inline-start: calc(var(--_avatar) + var(--lc-space-3));
}
.lc-dl--sm > .lc-dl__row--with-avatar { --_avatar: var(--lc-avatar-size, 1.5rem); }
.lc-dl__avatar, .lc-dl__chevron { position: absolute; inset-block: 0; margin-block: auto; block-size: fit-content; }
.lc-dl__avatar { display: flex; inset-inline-start: 0; }

.lc-dl--stacked:is(.lc-dl--sep-line, .lc-dl--sep-divider) > .lc-dl__row {
  --_line: 1px solid var(--lc-divider);
  padding-block: var(--lc-space-3);
  &:not(.lc-dl__row--total, :last-child) { border-bottom: var(--_line); }
  &.lc-dl__row--total { margin-block-start: -1px; } // on the last line, as in rows
  &.lc-dl__row--total.lc-dl__row--clickable { margin-block: 0 3px; }
  &.lc-dl__row--clickable:not(.lc-dl__row--total, :last-child) { // rounded corners: a straight line, as in rows
    border-bottom: 0; margin-block-end: 1px;
    &::after { content: ''; position: absolute; inset-inline: 0; bottom: -1px; border-bottom: var(--_line); pointer-events: none; }
  }
}
.lc-dl--stacked.lc-dl--sep-divider > .lc-dl__row { --_line: 1px dashed var(--lc-divider); }
.lc-dl--sm.lc-dl--stacked:is(.lc-dl--sep-line, .lc-dl--sep-divider) > .lc-dl__row { padding-block: var(--lc-space-2); }

.lc-dl--chevrons.lc-dl--rows > .lc-dl__row, // every row, so all values end on one line
.lc-dl--chevrons.lc-dl--stacked > .lc-dl__row:has(> .lc-dl__chevron) { padding-inline-end: calc(20px + var(--lc-space-2)); }
// corrected (R2-2): an action, a person or a chevron takes room from term and value, so there the invisible
// leader gives up its 16 px (at least 16 px between term and value, 32 px in a plain row as in 4.0.0)
.lc-dl--rows:not(.lc-dl--leaders) > .lc-dl__row:is(.lc-dl__row--with-action, .lc-dl__row--with-avatar) > .lc-dl__leader,
.lc-dl--chevrons.lc-dl--rows:not(.lc-dl--leaders) > .lc-dl__row > .lc-dl__leader { min-width: 0; }
.lc-dl__chevron {
  inset-inline-end: 0; color: var(--lc-ink-3); pointer-events: none;
  &:dir(rtl) { transform: scaleX(-1); }
}
.lc-dl__row--link .lc-dl__link::after { content: ''; position: absolute; inset: 0; border-radius: var(--lc-radius-badge); }
.lc-dl__row--link .lc-dl__link:focus-visible {
  outline: none;
  &::after { outline: 2px solid var(--lc-focus); outline-offset: 2px; }
}
@media (forced-colors: active) {
  .lc-dl__row--link .lc-dl__link:focus-visible::after { outline-color: Highlight; }
}
```

- **Measured** at 320, 360 px and 200 % without overflow, RTL mirrored, every corner of an action's 44 px box hits it: a long action wraps under the value (77.5 px in `rows`, 94.5 in `stacked`; at 200 % 131 to 209); avatar rows 44 (45.6 with an action), centred; `sm` 36 / 45.9; chevron rows 44, 65 on two lines; rows with lines 141 at 200 %. The ring of a link row equals that of a `clickable` row.
- **Measured with the corrections** in the built stories (`tmp/092/rb2/fix40d.log`; 320, 360, 1280, 360@200, RTL, also with dotted leaders): of 532 rows 19 get lower, none higher, no overflow. Value and action on one line under the term stand 8 px apart (16 at 200 %, before 17.7…40) at the row's end. Heights in `rows`:

| Story | Before → after |
|---|---|
| `row-actions` | 320 "Due" 77.5 → 45.63 |
| `row-actions-de` | „Ansprechpartnerin“ 360 66 → 45.63, 320 77.5 → 66; the word „Benachrichtigungen“ at 360@200 ends with the list (303) instead of 304.5 |
| `row-avatars` | 360 "Landscape architect" 59 → 44, `sm` "Site manager" 75 → 62.5; 320 `sm` 45 → 36 and 93 → 75; 1280 "Project lead" 77.5 → 45.63, `sm` "Landscape architect" 45 → 36; 360@200 `sm` 148 → 144 |
| `chevron-rows` | 1280 "Planting plan" 58 → 37; 320 `sm` "Proposal" 80 → 62, "Planting plan" 44 → 26 |
| `chevron-rows-rtl` | 360 `sm` first row 62 → 44; 360@200 `sm` 89 → 53 |

- **Same as 4.0.0:** the 23 stories that draw a list keep every box, colour and border at 360, 1024 and 360@200, except `item-icons` at 360@200: the stacked term „Abweichung zum Budget“ ran 36 px past its 120 px box and now breaks inside it.

### AC-43, 44 `avatar`, `avatar-group`

Every size: `width` and `height: var(--lc-avatar-size, <box>)`, `font-size: var(--lc-avatar-font-size, var(--lc-font-size-…))` (member rules too), dot `calc(var(--lc-avatar-size, <box>) <ratio>)`; group `--_overlap` likewise; the counter reads both hooks.

| size | box | font / member | dot, border | ring | square corner | overlap | counter font | `AVATAR_PX` |
|---|---|---|---|---|---|---|---|---|
| `xs` | 1.5rem | xs / 2xs | `/ 3`, 1 px | 2 px | 6 px | `/ 12` | xs | 24 |
| **`xs-sm`** | 1.75rem | xs / xs | `* 9 / 28`, 1.5 px | 2 px | 7 px | `* 3 / 28` | xs | 28 |
| `sm` | 2rem | sm / xs | `* 0.3125`, 1.5 px | 2 px | 8 px | `/ 8` | xs | 32 |
| `md` | 2.5rem | base / sm | `* 0.3`, 2 px | 3 px | 10 px | `* 0.15` | sm | 40 |
| `lg` | 3rem | lg / base | `* 7 / 24`, 2 px | 3 px | 12 px | `/ 6` | base | 48 |
| **`lg-xl`** | 3.5rem | xl / lg | `* 2 / 7`, 2 px | 3 px | 14 px | `* 5 / 28` | lg | 56 |
| `xl` | 4rem | xl / xl | `* 0.28125`, 2 px | 3 px | 16 px | `* 0.1875` | lg | 64 |

```scss
// With the hook the host is as high as the avatar. Without it the value is invalid and the line height is inherited, as before.
:host { line-height: calc(var(--lc-avatar-size) * 0); }
```

Without this rule a 32 px avatar at 200 % text stands up to 8 px off the centre of its row (host 32 × 48 px); with it 0 px, for initials, picture, person and square. No hook: 13 avatar and group stories with the formulas and 11 stories (with kanban and header) with the host rule equal 4.0.0 at root 16 and 32. Hooked at root 32: every box 32 × 32, initials 12 px, dots 9 to 10.7 px, group items 36 × 36. `lc-list` draws its own avatar, so the hooks don't reach it.

## 4. Theming (computed; no new token)

| Element | Role | Light | Dark |
|---|---|---|---|
| Action text · focus ring, on the card / on hover | `--lc-mark` · `--lc-focus` | 6.31 / 5.78 | 6.88 / 6.10 |
| Action while hovered | `--lc-mark-hover` | 8.84 / 8.10 | 7.92 / 7.02 |
| Chevron, on the card / on hover | `--lc-ink-3` | 5.85 / 5.36 | 5.81 / 5.14 |
| Lines in `stacked` | `--lc-divider` | 1.21, decorative | 1.34 |
| Arrow of the disclosure | colours of the group's label (`--lc-ink-2`, `--lc-ink`, `--lc-on-selected`) | as the label in 4.0.0 | as the label |

Forced colours: lines are borders, chevron and arrow take the text colour, focus is `Highlight`.

## 5. States, accessibility, texts

- **Disclosure:** always visible, hover ground and focus ring of the row action, arrow down when open, disabled or busy with its link. Two stops: "Projects" (link, `aria-current` when active) and "Subpages of Projects" (button, expanded or collapsed).
- **Action:** hover and focus of `lc-button`; a real button (or link) named "Change: Project lead". No motion is added.
- **Texts:** `groupToggleAriaLabel` EN `Subpages of {label}`, DE `Unterseiten von {label}` (row in `internationalization.mdx` → *Label inputs*). All other words are the app's.

## 6. Stories

| ID | Shows |
|---|---|
| `layout-hero--with-media-large-text` | 22; arg `textSize`, pattern of `bottom-nav--floating-large-text` |
| `layout-app-shell--header-logo-on-phones-only` | 23 |
| `navigation-sidenav--group-links`, `--group-links-german` (`lang="de"`, `sm`, long labels), `--rail-group-links` | 25 |
| `navigation-sidenav--reserve-icon` (arg `mode`) | 26 |
| `layout-app-shell--bottom-slot-below-header` (arg: 3 or 13 items) | 27 |
| `navigation-sidenav-placeholder--group-links-and-reserved-icons` | 25, 26 beside the real one |
| `data-display-table--phone-list-rtl`, `layout-app-shell--full-height-nav-rtl`, `navigation-bottom-nav--badges-rtl` | 38 |
| `data-display-list--flush-in-a-card` | 39; the list in a component of its own, dividers, chevrons |
| `components-description-list--row-actions`, `--row-actions-de` | 40; `rows` and `stacked`, button and link, icon |
| `components-description-list--row-avatars` | 40; every row a person (roles → names): initials, picture, person; `md` and `sm` |
| `components-description-list--stacked-dividers`, `--chevron-rows`, `--chevron-rows-rtl` | 41, 42 |
| `data-display-avatar--fixed-size-large-text` (arg `textSize`, hooks on the row, with a group) | 43 |
| `data-display-avatar--in-between-sizes` | 44; a story of its own, so `all-sizes` keeps its hash |

**Demo:** (a) `shell/navigation.ts`: the group `projects` gets `route: '/projects'`, its child `all-projects` and the key `allProjects` go; both side navigations in `app-layout.html` get `[groupLinks]="true"` and `[groupToggleAriaLabel]` from i18n. (b) `project-overview.ts`: the contact row gets the action "Email" / „E-Mail“ with `actionHref: 'mailto:…'`; no avatar there, because one avatar among other facts would indent a single term. (c) Avatar of the settings profile `lg` → `lg-xl`. `Demo: none` for the header (its brand link leads to `/overview`), right to left and the hooks (stories). The coverage rows exist. Check: `story-shots.mjs --demo --routes=/projects,/projects/<slug>,/settings --widths=360,1280 --langs=en,de`.

## 7. Verification

| AC | How | Expected |
|---|---|---|
| 22 | S new story at 1024 and 1280; `--with-media` at 640, 1024, 1280 | one column, title on 2 lines, no overflow; hash equal |
| 23 | U; S at 360, 1023, 1024, 1280 | class only for `false`; from 1024 px no logo box and no tab stop, title at the header's padding; below equal |
| 25 | U; S at 360 (touch), 1280 | two named stops in order, `aria-current` on the link, `route: ''` a button, first entry of the rail menu; layers −1…43 and 43…87 px, 44 px high; rows 42 / 36, touch 44 |
| 26 | S docked, drawer, rail | label x 55 for all (nested 78); rail as without |
| 27 | S 1280 × 900 and × 600 | slot bottom = panel bottom; 13 items: panel `scrollHeight` = `clientHeight`, only the list scrolls |
| 38 | S, insets by CDP `Emulation.setSafeAreaInsetsOverride` | table in §3; LTR equal |
| 39 | S at 360, 1280, RTL, 360@200 | ground 17…343, text x = heading x |
| 40 | U; S at 320, 360, 1280, 360@200 | action box ≥ 44 px, no overflow, value and action that wrap together 8 px apart (16 at 200 %) at the row's end, heights of the table in §3, `actionClick` once and no `itemClick`, axe clean; items without the fields hash equal |
| 41 | S; `--stacked` | rows 71, last 70; hash equal |
| 42 | U; S | link rows 44 px, chevron 324…344 (RTL 16…36), ring round the row, none on `external` |
| 43 | U hooks read, never declared; S at root 32 | 32 × 32 px, 12 px, dot ±1 px of its ratio, 0 px off centre, group items 36 × 36; other avatar stories hash equal |
| 44 | U; S | 28 px, 12 px, dot 9 px · 56 px, 20 px, dot 16 px |

## 8. Assertions, exceptions to AC-6, backlog

- **Assertions that change:** `app-shell.bottom-bar.spec` (inset pair → `left`, `right`), `bottom-nav.badge-edge.spec` (three regexes), `avatar.image.spec` and `avatar.status-dot.spec` (values read the hook), `styles/density.large-text.spec` (the readers of the switch gain `description-list` and `hero`), `styles/focus-indicators.spec` (`NO_RING`: `.lc-dl__row--link .lc-dl__link:focus-visible` → its `::after`; one more stand-in), `styles/only-roles.spec` (`PASSED_ON`: `'--lc-avatar-size': 'unset, the host keeps the line height of its text'`).
- **Exceptions beyond 091-n1,** each for *Changed* or *Fixed*: AC-38 in RTL only; a long word in a stacked term breaks instead of overflowing (no story changes at 100 % text); an app that already sets `separator` with `stacked`, without effect until now, gets the lines.
- **Backlog:** a picture avatar adds 6 px to its text line (`avatar-group--with-images` 58 instead of 52 px), as in 4.0.0. With `showLeaders`, avatar and action at 360@200 the leader can stand on a line of its own (21 px of air, nothing cut). AC-22: with enlarged text a hero with media needs a place with a width; in a box that shrinks to its content it ends 224 px wide (1280@200, 4.0.0: 1,216), because a size container has no width of its own (R-F4: a sentence in the JSDoc).

## 9. Files

- **Package "rows"** (AC-39 … 44): `list` · `avatar`, `avatar-group`, then `description-list`, which uses the avatar.
- **Package "frame"** (AC-22 … 27, 38): `hero` · `header` · `app-shell`, `bottom-nav` · `table` (SCSS, one story) · `sidenav`, then `sidenav-placeholder`, together with b4 and b5.
- **Shared code:** `internal/navigation/navigation-current.ts` (and spec), `models/navigation-item.interface.ts` (JSDoc).
- **Also touched by others:** hero (A AC-21, b5 AC-86 … 88), header (A AC-20, b5 AC-91), sidenav (A AC-24, b4 AC-73), placeholder (b4 `collapsedSections`, b5 AC-76, 77), table (A AC-33 … 37, b4), the three specs in `styles/` named in §8 (b4: `density.large-text`), `docs/internationalization.mdx` (b4), `CHANGELOG.md`.
- **Demo:** `shell/navigation.ts`, `shell/app-layout.html`, `i18n/en.ts`, `i18n/de.ts`, `pages/project-detail/project-overview.ts`, `pages/settings/settings-page.html`.
- No new token, folder, stub, tool or schematic.
