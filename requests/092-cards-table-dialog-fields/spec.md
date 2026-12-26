# Spec 092: Gaps found while moving to 4.0, and everything still open from 3.65

- **Status:** ready
- **Type:** extension of about 40 components, bug fixes, token and docs work. No new component.
- **Affected:** next-step-card, card, alert, button, provider-button · header, hero, container, footer, page-header, sidenav, sidenav-placeholder, app-shell, bottom-nav · modal, drawer, confirm-dialog, toast · table, list, description-list, avatar, avatar-group · radio-group, file-upload, spinner, accordion, assignment, date-range-picker, datepicker, combobox, search-input, tag-input, color-picker, slider, rating, switch, rich-text-editor · progress-bar, bar-chart, gantt-chart, 11 charts · icon, menu · Storybook tooling, spec type check, internal helpers; viewers and trees for touch targets
- **Semver impact:** minor (4.1.0, owner decision: one version). New optional inputs, hooks and sizes; no removed or renamed API. Default renderings change only where AC-6 lists them; each is a correction toward the 4.0 look, not a new look. Major was not needed anywhere; if the designer finds a point that needs one, it goes back here and to the owner.

Longer than the 150-line guide: ten items and about 100 points, one AC row each. The 23 backlog rows are folded in and deleted from `requests/BACKLOG.md`: 089-n1 → AC-65 · 089-n5 → AC-23 · 090-n1 → AC-62 · 090-n2 → AC-63 · 090-n3 → AC-65 · 090-n4 → AC-27, 58, 64 · 090-n5 → AC-73 · 091-n1 → AC-22 · n2 → AC-15 · n3 → AC-66 · n4 → AC-68 · n5 → AC-55 · n6 → AC-38 · n7 → AC-69 · n8 → AC-70 · n9 → AC-71 · n10 → AC-72 · n11 → AC-56 · n12 → AC-57.

## Need

| Who | Page and symptom (from the request, not re-measured here) |
|---|---|
| life-os, app conversion to 4.0 (K4-1…8) | Measured in the browser: stacked actions of the next-step card differ in width (138 and 226 px); footer buttons of 48 px look like pills; the sign-in button is a pill beside 12 px buttons; Safari wraps a no-wrap file name at its hyphens; the logo, the text and the footer of a website stand on three edges; no centred hero body; two sidenav item sizes; a table in a wrapper component does not line up with the card's head |
| life-os, contract candidates (CC-4…16, G-CC-icons) and bank accounts (G-BA) | Dialog from a sticky column lies below its neighbour; progress track invisible on a card (1.01:1); account rows need a 32 px avatar at 200 % text; description list without action, avatar, chevron; sidenav parent not a link |
| life-os, desktop pages (DP-1…22) | Table by keyboard and row header; radio group keeps a reverted option marked; file upload cannot be reset; next-step card as a row without reserved height and without a visible reason for a disabled button |
| finance-intelligence (quellen rows 3, 4; desktop rows 6…17) | `lc-assignment` look and cut values on the phone; rows 6…17 were meant for 4.0 |
| owner | 090-s1 forced-colours focus; 23 backlog rows |

## What the kit has today

State of 4.0.0 in the code (read, not measured; the dispatcher's table in `request.md` was re-read and corrected where noted).

- **Already answered in 4.0.0**, to confirm in the browser and close (see *Resolution*, AC-74): 090-s1, quellen 4, desktop 6…17, G-CC-icons, CC-4, CC-16, DP-1, DP-2, DP-12, DP-14, DP-15, DP-5, DP-21, CC-12 (button part).
- **Corrections to the dispatcher's table:** DP-11 says "no 32 px": `sm` is 2rem = 32 px, but it grows with the root font size, which is G-BA's real point (hooks), so DP-11 and G-BA are one fix with the 28 and 56 px sizes. CC-12 "no 44 px outline button": heights are compact 24/32/36/**44**, roomy 28/38/**44**/52, below 1024 px and on touch 44/44/**44**/48 (`_measures.scss`), so `size="lg"` on desktop and `md` on phones are 44 px. Desktop 9 is done too: `docked.item` has `position: relative` (`_sidenav-docked.scss` l. 333).
- **Done in part:** quellen 3 (`poolShows` and `group` exist; a filled slot is a face over an `lc-select`; an invalid empty slot is a tinted select with an alert line) · CC-5 (`--lc-track` is 13 % of the brand; the specs check the fill on the track, not the track on the card) · CC-7 (the toast is light by the 4.0 decision; its action is `--lc-mark`; the message wraps with `overflow-wrap`) · DP-3 (row layout `min-block-size: 5rem`, no hook, other layouts none) · DP-6 (`showRestrictions`, `acceptedLabel`, `maxSizeLabel`, `open()` exist) · DP-18 (`focusRow` only focuses a link, a clickable row or a tree row).
- **Open, premise read in the code:** K4-1 (`card.component.scss` l. 414 `min(--lc-radius-full, --lc-radius-card)`), K4-2 (`shape` defaults to `'pill'`, `border-radius: --lc-radius-full`), K4-3 (the stacked rule sets `inline-size: 100%` on the `lc-button` host, `.btn` has no width), K4-4 (`.lc-accordion__body` `hyphens: auto`, inherited by projected text), K4-7 (`--lc-header-padding-inline` is declared on `.lc-header`, so a host value never wins; below 768 px it is `--lc-page-padding`, container and footer use `--lc-card-padding`), K4-8 (`on-surface` matches only a direct child of `.card__body`), CC-6 (`.lc-modal` and its backdrop are `position: fixed; z-index` 1000 and 999, drawer 1100; menu, select and datepicker use the CDK overlay container), CC-11 (a group renders as a button; `optionalIcon` drops the icon column), DP-17 (`[checked]="checked()"` is a local signal that `handleChange` sets; the cause is read from the code, not run: the group's effect should not re-run when the value returns to its old one in the same turn, and Angular does not rewrite an unchanged `false`; AC-45's failing spec confirms it), DP-22 (the `::details-content` transition has no switch), DP-9 (`separator` is documented for `rows` only).
- **Not read in the code, to measure first:** K4-6 (the 14 px / 15 px and 6 px / 0 pairs are the report's; the code has `.lc-sidenav__nav-item` at `--lc-text`, `--child` at `--lc-text-sm`, section items with `gap: --lc-gap-xs`), K4-5, CC-8, CC-9, DP-7, DP-13, DP-16, DP-20.
- **Not in the kit any more:** DP-5, DP-21 (the horizon is in the LifeCorner repository since 4.0).

## Scope

Work packages, so that design, build and review go package by package. The order of work follows the owner: the K4 points first, then CC-6, DP-18 and DP-17, then the rest.

| Package | Components | AC | Order |
|---|---|---|---|
| WP1 Actions and cards | next-step-card, card, alert, button, provider-button | AC-10…19 | K4-3, K4-1, K4-2 first |
| WP2 Website frame and navigation | header, hero, container, footer, sidenav | AC-20…27 | K4-5, K4-6, K4-7 first |
| WP3 Dialog layer | modal, drawer, confirm-dialog, toast, overlays | AC-28…32 | CC-6 second round |
| WP4 Table, lists, records | table, list, description-list, avatar | AC-33…44 | K4-8, then DP-18 |
| WP5 Fields and forms | radio-group, file-upload, spinner, accordion, assignment, field family | AC-45…58 | K4-4, then DP-17 |
| WP6 Colour and contrast | progress, tones, buttons, strip | AC-59…61 | |
| WP7 Charts and gantt | bar-chart, 11 charts, gantt-chart | AC-62…67 | |
| WP8 Housekeeping | Storybook, internals, spec type check, touch targets, confirmations | AC-68…75 | last |

Round 1 (the app's conversion runs now): AC-10, 11, 12 (K4-3, K4-1, K4-2), AC-52 (K4-4), AC-21, 24, 20 (K4-5, K4-6, K4-7), AC-33 (K4-8). Round 2: AC-28…30 (CC-6), AC-34…37 (DP-18), AC-45 (DP-17). Round 3: the rest.

- **In:** every point above; docs (stories, JSDoc, CHANGELOG 4.1.0) for each.
- **Not in:** a new component; any change to the look decided for 4.0 (hairline cards, 12 px controls and 20 px cards, icon box messages, density, system font, petrol dark theme, amber and orange accents, icon-only collapsed sidebar, load on scroll); a dark toast by default; the horizon; anything in the consumers' repositories; the docs host and the infrastructure.

## Acceptance criteria

"Verified by": **U** Jest spec (a bug gets a spec that fails on 4.0.0 first), **S** story with `story-shots.mjs` and a measured value, **C** computed contrast, **D** docs or JSDoc.

**Common** (every package, for every changed or new story)

| ID | Criterion | Verified by |
|---|---|---|
| AC-1 | 320 px (where the requester names it) and 360 px: `scrollWidth <= clientWidth` on the page and on each changed component; 1024 and 1280 px (and 1920 for page-level frames) shown | S |
| AC-2 | Light and dark, and `--forced-colors` for a new border, focus or mark: text 4.5:1, UI boundary 3:1, computed, never estimated | C, S |
| AC-3 | 200 % text (root 32 px) at 360 px: nothing cut or overlapping (WCAG 1.4.4, 1.4.10) | S |
| AC-4 | Every new built-in text is an input with an English default; a German story per package with long strings; RTL where a side is chosen | U, S |
| AC-5 | A new interactive part is reachable by keyboard, has a visible focus, a name and a 44 px target to touch (`--touch`); axe has no violation in any changed story | S, U |
| AC-6 | Unchanged defaults: a story without a new input renders as in 4.0.0 (hash against baselines the designer takes at 4.0.0), except these listed changes: K4-1, K4-2, K4-3, K4-4, K4-6, K4-7, CC-13, CC-5 if the track changes, 091-n1, 091-n2, DP-17, DP-16. Each is named in CHANGELOG *Changed* | S |
| AC-7 | Layout changes of header, hero, card and footer hold in the prerendered HTML before JavaScript (demo guard `--html`, compat prerender); no new browser-only API on the server | S |
| AC-8 | Each new input, hook, slot and size has a story, an argType row with description and default, and JSDoc with `@default`; sample content is the fictional company; the MCP manifest shows them | D |
| AC-9 | `npx nx run angular-ui-kit:test`, `lint`, the production build, `npm run test:tools`, the demo guard and the compat check are green; CHANGELOG 4.1.0 in neutral wording with measured values | gates |

**WP1 Actions and cards**

| ID | Criterion | Verified by |
|---|---|---|
| AC-10 | K4-3: `lc-next-step-card actionsLayout="stacked"` with `primaryLabel` and `secondaryLabel` of different lengths, and with projected `lc-button`s without `fullWidth`: all `.btn` boxes have equal width, and equal to the actions area (was 138 and 226 px), at 360, 1024, 1280. The same for `lc-alert actionsLayout="stacked"` (own and projected buttons) | S, U |
| AC-11 | K4-1: `lc-card footerLayout="equal-inline"` buttons have `border-radius` = `--lc-radius-control` (12 px by default; follows `--lc-radius`), also in roomy; a two-line label at 360 px and 200 % is not cut by the corner | S, U |
| AC-12 | K4-2: `lc-provider-button` without `shape` has `--lc-radius-control`; a full pill and `rectangular` stay possible (explicit `shape="pill"` keeps today's full round; the designer names the new default value, the union only grows); JSDoc no longer calls the pill "the kit's button shape" | S, U |
| AC-13 | CC-15: `footerLayout="equal-inline"`: each button's side padding is `min(8px, max(2px, (box − label) / 2))`: a German label pair ("Stimmt", "Kein Vertrag") fits one line each at 320 and 360 px with a wide system font (DejaVu Sans) and no `::ng-deep` in the consumer; padding is 8 px where the labels fit with it | S |
| AC-14 | CC-13: `truncateTitle` at root ≥ 24 px (150 % text) shows up to two lines before an ellipsis; at 100 % text it stays one line (`white-space: nowrap`, as 4.0.0); the badge beside it never shrinks | S, U |
| AC-15 | 091-n2: a 220 px search in the head at 360 px without `headerActionWrap` does not cover the title: the action drops below when the longest word of the title has no room; where it fits, the head renders as in 4.0.0; `headerActionWrap` keeps its meaning | S |
| AC-16 | DP-3: a documented hook (default unset; the row layout keeps 5rem) sets the smallest height of `lc-next-step-card` in every layout; a story whose text changes between one and three lines keeps the host height constant (0 px change measured) at 360 and 1280 | S |
| AC-17 | DP-4: a disabled button of the card (own buttons and projected ones) can show its reason as a visible line in the action area, tied to the button by `aria-describedby`, read once (the tooltip text is not repeated); no line without a disabled button; the text is the consumer's string | S, U |
| AC-18 | DP-13, DP-20: a note line for the action area (the passkey line) stands under the buttons it belongs to in `layout="row"` (top ≥ the buttons' bottom, start edge equal to the group's); at 1024 px with a narrow action area the line (and the AC-17 reason) takes its own line without a second scrollbar or a height jump beyond the line itself | S |
| AC-19 | DP-19: `lc-card` has a documented way to draw the accent border on one card (input or hook, default none): border 3:1 on page and surface, light and dark, visible in forced colours; it is not `selected` (no tint, no state announced); works on a clickable and a plain card | S, C |

**WP2 Website frame and navigation**

| ID | Criterion | Verified by |
|---|---|---|
| AC-20 | K4-7: without `contentWidth`, the logo of `lc-header`, the text of `lc-container` and the first link of `lc-footer` start at the same x at 320, 360, 767, 768, 1024, 1280 in compact and roomy (±0 px); one public hook moves all three and works when set on an ancestor ("read, never declare", as `lc-alert` since 3.43); `lc-app-shell`'s header stays as in 4.0.0 | S, U |
| AC-21 | K4-5: `lc-hero align="start | center"`, default `start`; with `center` the body (max 48rem) is centred under the title (centre x equal ±1 px at 1280), actions and media follow; RTL; prerendered | S |
| AC-22 | 091-n1: at root 32 px and a 1280 px window `lc-hero` has one column (container query in `rem`); at 100 % text the columns at 640, 1024, 1280 equal 4.0.0 | S |
| AC-23 | 089-n5: `lc-header navPlacement="full-height"` has an option that hides the logo from 1024 px (default shows it); hidden means out of the tab order and the accessibility tree | S, U |
| AC-24 | K4-6: the designer first measures the item pitch and font size in a navigation with sections and loose items; afterwards all top-level items share one size and one distance (±0 px) in compact, roomy and touch; group children keep their decided smaller steps | S |
| AC-25 | CC-11: an item with `children` may also have a `route`: a link plus its own disclosure button (two named stops, 44 px to touch, the current-page mark on the link when its route is active); without a route it stays a button as in 4.0.0 | S, U |
| AC-26 | CC-11: an option keeps the icon column for items without an icon in a section: label x equals that of items with icons, docked, collapsed rail excluded, and in drawer mode; default unchanged | S |
| AC-27 | 090-n4 (sidenav), desktop 9: with a header and few items `[sidenav-bottom]` stands at the panel's bottom edge; with a badge on the 11th of 13 items at a 600 px window `scrollHeight` of the panel equals `clientHeight` and only the list scrolls | S |

**WP3 Dialog layer**

| ID | Criterion | Verified by |
|---|---|---|
| AC-28 | CC-6: `lc-modal` (and `lc-drawer` and `lc-confirm-dialog`, the same layer family) opens in the browser's top layer: in a story that opens it from a sticky column whose neighbour has a higher `z-index`, `elementFromPoint` at the dialog's centre returns the dialog, and the backdrop covers the neighbour | S |
| AC-29 | CC-6 follow-up: panels of `lc-select`, `lc-menu`, `lc-datepicker`, `lc-popover` and tooltips opened inside a modal and inside a drawer, and a toast fired while one is open, are visible, at their anchor and clickable (`elementFromPoint`); a modal opened from a modal stacks above it; Escape closes only the topmost | S, U |
| AC-30 | CC-6: focus trap, inert page, `aria-modal`, scroll lock, return focus and the keys behave as in 4.0.0 (the specs `modal.initial-focus`, `return-focus`, `keys-top`, `scroll-stop`, `drawer.overlay-and-stop` pass unchanged); under jsdom and on the server a missing API falls back to today's `position: fixed` and `z-index`; a closed modal prerenders as in 4.0.0 | U |
| AC-31 | CC-9: `lc-modal` documents one small-dialog form with and without the dividers of head and footer (input, default on = 4.0.0); with them off no `border-block` of head or footer is drawn; title size stays `--lc-font-size-lg`, and the docs say how another is set; EN and DE | S, D |
| AC-32 | CC-7: at 200 % text and 360 px a 60-character sentence with an "Undo" action wraps and nothing is cut; the action is the accent colour, 4.5:1 on the toast. An inverse look is optional: if built it is opt-in, default light, text and action 4.5:1, both themes and forced colours; if not, `design.md` gives the reason | S, C |

**WP4 Table, lists, records**

| ID | Criterion | Verified by |
|---|---|---|
| AC-33 | K4-8: public hook `--lc-table-edge-padding` (default = today's `--_lc-table-edge` fallbacks): in a component of its own inside `lc-card padding="none"` the first and last cell's text lines up with the card head's text (±0 px) at 360 and 1280 and in RTL; a wrapped table and a direct child look as in 4.0.0; documented with its default | S, U |
| AC-34 | DP-18: `focusRow(id)` also works in a flat table without `clickable`: the row takes `tabindex="-1"` (not a tab stop), focus is visible, Tab leaves it to the next control; a table that never calls it has no new `tabindex` | U |
| AC-35 | DP-18: `rowHeaderKey` renders that column's cells as `<th scope="row">` with the look of a `td` (computed styles equal), also in the sticky column and on the phone list; axe clean; default none | U, S |
| AC-36 | DP-18: where the table scrolls (`scrollWidth > clientWidth`, e.g. 200 % text at 360 px) its wrapper is a named tab stop (`tabindex="0"`, `role="region"`, name from `caption` or a `regionLabel`) with a focus ring, arrows scroll it; where it does not scroll there is no extra stop; axe `scrollable-region-focusable` clean | U, S |
| AC-37 | DP-18: the designer states whether `size="sm"` plus AC-33 give a compact table whose cells stand at a card's edge. If yes: a story and a *Resolution* line; if no: a documented input; row height and edge padding measured | S |
| AC-38 | 091-n6: with `dir="rtl"` at 360 px the stacked phone rows of `lc-table` put the label on the right; `lc-app-shell` keeps room for a notch on the correct side in landscape (640 × 360 with a safe-area inset on each side); the badge of `lc-bottom-nav` sits in the logical end corner with logical properties, not a hand-set `left` | S |
| AC-39 | DP-10: rows of `lc-list` can stand flush with the edge of the card around them also when the list is not a direct child of `.card__body` (see K4-8): an input `flush` or the documented hook (`--lc-list-row-padding-inline`); the designer states which. Story: hover ground reaches the card's inner edge, text lines up with the heading | S |
| AC-40 | CC-10, DP-9: a `DescriptionListItem` can carry one action (button or link, label and optional icon, event) and one leading avatar; the action is a real button named with its term, 44 px to touch, the row wraps instead of cutting at 360 px and 200 %, tab order term, value, action; an item without them renders as in 4.0.0 | U, S |
| AC-41 | DP-9: `separator` (or `showDividers`) draws row lines also in `layout="stacked"`; default for stacked unchanged (none); colour `--lc-divider` | S |
| AC-42 | CC-14: a row whose value is a link or that is `clickable` can draw the chevron of `lc-list` (opt-in, default unchanged), decorative, mirrored in RTL, row target 44 px | S |
| AC-43 | G-BA-avatar-size: `--lc-avatar-size` and `--lc-avatar-font-size`, read by every size class, with today's values as the fallback (no hook: hash equal): set on the avatar or any ancestor the box is exactly that size at root 32 px (32 px with 12 px initials stays 32 × 32 px) for image, initials, person fallback, `shape="square"` (radius follows the box), member colours and ring; the status dot keeps its ratio to the box (±1 px); `lc-avatar-group` overlap follows; documented; a story at 200 % text | S, U |
| AC-44 | DP-11, CC-12: avatar sizes of 28 px and 56 px as documented members of `AvatarSize` (names by the designer; font size, dot, ring and square radius on the same scale as `xs…xl`) | S |

**WP5 Fields and forms**

| ID | Criterion | Verified by |
|---|---|---|
| AC-45 | DP-17: `lc-radio-group` whose parent sets `value` back to the old one in the same turn as the tap ends with the old option checked and the tapped one not: native `input.checked`, `aria-checked` and the model; `valueChange` fires once per real change; the same with Signal Forms (a schema that rejects the value) and with arrow keys. The spec fails on 4.0.0 (hypothesis in *What the kit has today*; confirm first) | U |
| AC-46 | DP-17: a quiet look of the legend (documented input or hook, default unchanged), `<legend>` stays, text 4.5:1 | S, C |
| AC-47 | DP-6: `lc-file-upload` has `reset()` (empties the selection, the list and the native input, so the same file can be picked again; no `filesSelect` event for the reset itself), an input that hides the list (default shown), and inputs for the shown restriction texts (default output byte-identical to "Accepted: …" and "Max: …" of 4.0.0) | U, S |
| AC-48 | DP-7: hooks for the surface, the border and the first line's weight of the drop zone, defaults equal 4.0.0 (hash); with the hooks alone the zone is white with a teal line and a bold first line, hint 4.5:1, line 3:1 on page and card, light and dark | S, C |
| AC-49 | DP-8: `lc-spinner` can be decorative: no `role="status"`, no `aria-live`, `aria-hidden`; default as 4.0.0; a page with one live region and a decorative spinner announces once | U |
| AC-50 | DP-16: the designer reproduces the page that grows from one long unbreakable line in an `lc-accordion variant="plain"` body (grid and flex parents, 360 px); the fix (`min-width: 0`, `overflow-wrap`) makes `scrollWidth <= clientWidth` for every variant where it reproduces | S, U |
| AC-51 | DP-22: `lc-accordion` and `lc-accordion-group` have an input that opens and closes at once (default animated as 4.0.0); with it the computed `transition-duration` of `::details-content` and the icon is 0 s | U |
| AC-52 | K4-4: no kit container that holds projected content passes `hyphens: auto` on to it (scan accordion body, alert content, note body, card, list, menu, drawer, modal; list in `design.md`): the computed `hyphens` of a projected `<span style="white-space: nowrap; text-overflow: ellipsis">` is not `auto`, so Safari keeps "Kontoauszug_4821_2023-02_….pdf" on one line; the kit's own titles and messages keep their hyphenation; docs say how prose in a body hyphenates. WebKit is not in the gate: the requester checks in Safari | U, D |
| AC-53 | quellen 3: the designer compares the 4.0 `lc-assignment` with boards 217–219 for rows (b) and (d) and records each difference; a change stays close to the 4.0 look the owner accepted. Observable at least: (b) a filled slot opens a menu of free pool items by keyboard and tap, the non-drag path remains (WCAG 2.5.7); (d) an invalid empty required slot shows a short text through `labels` | S, U |
| AC-54 | quellen 4: at 360 px, 100 % and 200 % text, `size="md"`, no text of a slot (label, sample, error) is cut: no `text-overflow: ellipsis` computed and `scrollWidth <= clientWidth` on each; pool items may cut the sample (decided look; the full text stays in the name) | S |
| AC-55 | 091-n5: `lc-date-range-picker`, `lc-tag-input`, `lc-slider`, `lc-rating`, `lc-color-picker`, `lc-switch`, `lc-rich-text-editor` have `error` (text, with `[invalid]` and the Signal Forms `errors` and `touched` like the other fields) and the first five have `helperText`, in the look of `lc-input`'s lines, tied by `aria-describedby`; an error replaces the helper text | U, S |
| AC-56 | 091-n11: in `lang="en"` `10.11.2026`, `10/11/2026` and `10-11-2026` give the same date in `lc-datepicker`, in the field's own order (October 11); in `de` all three give 10 November 2026; an impossible date stays invalid | U |
| AC-57 | 091-n12: `lc-combobox`, `lc-search-input`, `lc-tag-input`, `lc-color-picker` in a grid column of plain `1fr` at 360 px and 200 % text are not wider than the column (host width ≤ column) and the page does not overflow; the `<input>` no longer asks for 20 characters | S |
| AC-58 | 090-n4 (picker): `lc-date-range-picker` panel in RTL at 320 px starts at x ≥ 8 | S |

**WP6 Colour and contrast**

| ID | Criterion | Verified by |
|---|---|---|
| AC-59 | CC-5: the empty track of `lc-progress-bar` and `lc-progress-ring` on page, card and each `lc-next-step-card` tone, light and dark, reaches 3:1 at its edge (a thin line or a darker track), or `design.md` shows the value for each ground and why 1.4.11 does not apply where a number stands beside it; the fill on the track keeps 3:1; forced colours; the calm look is kept where the edge suffices | C, S |
| AC-60 | CC-8: the designer measures the success text, outlined badge and success alert tones (OKLCH hue, chroma, contrast) against the brand palette and the board; either they are recorded as correct (answer in the changelog) or corrected; every text stays 4.5:1 in both themes (`role-contrast`, `component-pairs`) | C, S |
| AC-61 | CC-4 (outline button line ≥ 3:1 on page and card), CC-16 (hover text 4.5:1, neutral and `tone="primary"`, also active and focus, axe on the hovered button), DP-14 (warning text on the dark page and card ≥ 4.5:1), DP-2 (the neutral row is `--lc-surface` with a hairline), DP-12 (state strip colours against the board): all light and dark, values recorded; one that fails becomes a fix here | C, S |

**WP7 Charts and gantt**

| ID | Criterion | Verified by |
|---|---|---|
| AC-62 | 090-n1: `lc-bar-chart labelLayout="thin"` reads the text size again when it changes: root 16 → 24 px on the open page at 360 px keeps ≥ 6 px between month labels without a reload; the observer is released on destroy | U, S |
| AC-63 | 090-n2: at 200 % text and 320 and 360 px the last label of `'thin'` and `'axis'` ends inside the chart's box (and the first inside it in RTL) | S |
| AC-64 | 090-n4 (chart): SVG value labels of `lc-bar-chart` at 200 % text and 360 px do not overlap (bounding boxes disjoint); every value stays readable in the accessible name | S |
| AC-65 | 090-n3, 089-n1: every built-in word in the generated names of `lc-area-chart`, `lc-donut-chart`, `lc-funnel-chart`, `lc-gauge`, `lc-heatmap`, `lc-line-chart`, `lc-radar-chart`, `lc-scatter-plot`, `lc-sparkline`, `lc-stacked-bar-chart`, `lc-waterfall-chart` (gauge: "of") is an input, one common set as on `lc-bar-chart`; a German story reads wholly German; the English default name is byte-identical to 4.0.0 (a snapshot per chart) | U, S |
| AC-66 | 091-n3: `lc-gantt-chart` has an optional input for where the first view starts (start, today, first unfinished task; names by the designer), default as 4.0.0; with the unfinished task option a phone at 360 px shows its bar on load (measured `scrollLeft` and bar box inside the window) | S, U |
| AC-67 | Desktop 7, 10…14 confirmed in the browser: `WaterfallItem.color`, pipeline "August" to "November" and "Freigegeben" whole at 360 px `size="sm"`, `bar.footer`, `showTargetLabel` (centred at the mark, never cut at 160 px), quiet primary bars 3:1 against row, hover and selected row, `group` and legend. A value that fails becomes a fix here | S, C |

**WP8 Housekeeping**

| ID | Criterion | Verified by |
|---|---|---|
| AC-68 | 091-n4: an `argTypesEnhancer` fills every story's table from the manifest: for every input with a description in code the Docs table has that row with description and default; a story's own `argTypes` win; a tool test compares the manifest with the built `index.json`; the Storybook build time does not grow noticeably (record it) | U (tools) |
| AC-69 | 091-n7: one internal zoom-control part serves `lc-dependency-viewer`, `lc-document-viewer` and `lc-gallery` with their steps and texts as inputs; their public inputs, ARIA and DOM stay equal; their specs pass unchanged; the sizes of the three entries do not grow | U |
| AC-70 | 091-n8: one internal helper reads `YYYY-MM-DD` and counts days for `lc-calendar`, `lc-datepicker`, `lc-gantt-chart` and `internal/chart` (grep finds no second copy); the specs pass unchanged; a spec covers the DST days of Europe/Berlin and a leap day | U |
| AC-71 | 091-n9: a type check of the spec files runs as a gate with a config of its own. Read on 2026-12-26: `tsc -p tsconfig.spec.json --noEmit` prints 1,020 configuration errors (module resolution, regex flag target); with `--moduleResolution bundler --module esnext --target es2022` 65 real ones (20 TS2445 protected access, 11 TS2741, 9 TS4111, 8 TS2322, …). It ends clean, in the existing CI test job as a step (no new job, per the owner's rule on Actions minutes) and in the local gate; the developer adds the command to the commands table of `CLAUDE.md` | U (gate) |
| AC-72 | 091-n10: `lc-icon` has a flag that mirrors the glyph under `dir="rtl"` (default off) and `lc-menu` items can set it; with `dir="rtl"` `arrow-right` set by the page points left when flagged and not otherwise; the kit's own arrows are unchanged; documented | U, S |
| AC-73 | 090-n5: at 360 px with `--touch`, for the tool buttons of `lc-log-viewer` and `lc-dependency-viewer`, the chevron of `lc-tree-view`, the action of a `lc-sidenav` row, bars of `lc-gantt-chart` in neighbouring rows, points of `lc-scatter-plot` and the × of a wrapped `lc-tag-input` tag: the 44 px hit areas of two controls do not overlap, or the pair is listed in `design.md` with its WCAG 2.5.8 reason (24 px spacing, or the target is the data); `lc-sidenav-placeholder` draws a foldable heading | S |
| AC-74 | Every item in *Resolution* is confirmed in the browser with the value named there; one that fails is moved into its package as a fix | S |
| AC-75 | G-CC-icons: `checklist` and `stack-2` render at `sm` and `md` from `BUNDLED_ICONS` (196 glyphs) and from `ICON_CHECKLIST` and `ICON_STACK_2`; the icon story shows both | S |

## Constraints

- Peer range `^22.0.0` unchanged, no new runtime dependency, no removed or renamed API. Everything is optional; a new union member only adds.
- Top layer (AC-28…30): use the platform (`<dialog>` or the popover API), feature-detected; jsdom and the server keep the old layering. Report the size change of the entries `modal`, `table`, `sidenav` in `build.md`.
- The decided look of 4.0 stays (see *Not in*). Lists on phones must not look squeezed; tabs keep room above their content.
- New text is neutral sample content (CLAUDE.md, *Neutral examples*): requesters and IDs only in `requests/` and commit messages.

## Assumptions

- Assumption: the owner's "everything in one version" overrides the usual cut line; 8 packages stand in for it.
- Assumption: K4-1, K4-2 and K4-3 are corrections to the 4.0 look (12 px controls, equal-width stacked actions), so their default renderings change in 4.1 (AC-6). life-os sets `--lc-radius-full` on the footer and the provider button meanwhile, and removes that after the update.
- Assumption: CC-7's dark toast contradicts the decided 4.0 look and CC-5's soft track is part of it; both are met without a default change (AC-32, AC-59). The owner can ask for the dark default at the review.
- Assumption: `lc-drawer` and `lc-confirm-dialog` share CC-6's defect (drawer 1100, confirm-dialog is an `lc-modal`), so they move with it.
- Assumption: DP-18's "focusable scroll area" and the modal's 4.0 body rule use one rule: a stop only where it scrolls.
- Assumption: DP-7 is hooks only (the decided file-upload look stays); DP-19, DP-4 and DP-13 get optional inputs, slots or hooks, names by the designer.
- Assumption: where a request names no value (DP-3, G-BA), the default is "unset": the kit's own value applies.
- Assumption: K4-4 cannot be verified in WebKit here (the gate runs Chromium); a computed-style spec stands in, and the requester confirms in Safari.
- Assumption: DP-5 and DP-21 need nothing here, and the LifeCorner repository is not touched.

## Open questions

None. The two judgement calls above (corrected defaults, no dark toast) are visible in AC-6 and AC-32 for the review.

## Resolution

Already in 4.0.0. Confirm in the browser (AC-74); the designer notes the measured value in `design.md`.

| Item | Answer in 4.0.0 |
|---|---|
| 090-s1 | `date-range-picker.component.scss` l. 245: `.lc-drp__field:focus-within` gets `outline-color: Highlight` in forced colours; the base rule draws a 2 px outline |
| desktop 6 | `<lc-drawer [showBackdrop]="false" panelRole="complementary" title="Details">`: no `aria-modal`, no scroll lock; `'auto'`, `'dialog'`, `'region'`, `'complementary'` |
| desktop 7 | `WaterfallItem.color` |
| desktop 8 | `<lc-table [rowClickable]="hasTarget" (rowClick)="open($event)">` and `a[lcTableRowLink]` |
| desktop 10 | `lc-pipeline` breaks only a word wider than its step (confirm at 360 px) |
| desktop 11 | `TableColumn.bar.footer: true` draws the total's bar on the rows' scale |
| desktop 12 | `<lc-target-bar showTargetLabel>` |
| desktop 13 | lighter primary bars at 3:1 (confirm against row, hover, selected) |
| desktop 14 | `BarChartItem.group`: one legend entry per group |
| desktop 15 | `table.focusRow(id)` (AC-34 extends it to non-clickable rows) |
| desktop 16 | `<lc-page-header [titleLoading]="true">` |
| desktop 17 | modal and drawer bodies that scroll are a named tab stop |
| desktop 9 | `position: relative` on the item (`docked.item`) |
| G-CC-icons | `ICON_CHECKLIST`, `ICON_STACK_2` and `checklist`, `stack-2` in `BUNDLED_ICONS` since 4.0.0 (AC-75) |
| CC-4, CC-16 | outline border `--lc-field-line` (3:1); hover tints the ground with `--lc-hover` (AC-61) |
| DP-1 | `--lc-page-header-padding-block` (and `-inline`): `lc-page-header { --lc-page-header-padding-block: 12px; }` |
| DP-2 | the neutral row is `--lc-surface` with a hairline |
| DP-14 | `--color-warning-700` is gone; the warning text role is checked in AC-61 |
| DP-15 | `<lc-toggle-group fullWidth>` (wraps at enlarged text; confirm at 200 %) |
| CC-12 (button) | no new size: `size="lg"` is 44 px on desktop in `compact`, `size="md"` is 44 px below 1024 px, on touch and in `roomy`; a story shows the outline button at each size in both densities |
| DP-5, DP-21 | the horizon left the kit with 4.0 and lives in the LifeCorner repository (`libs/edu`); nothing to build here, no change there |
