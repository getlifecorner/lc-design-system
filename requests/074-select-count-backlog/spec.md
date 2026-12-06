# Spec 074: lc-select multiple count label and all backlog rows

- **Status:** ready
- **Type:** bundle: extensions of `lc-select`, `lc-combobox`, `lc-chat`, `lc-modal`, `lc-confirm-dialog`, `lc-header`, `lc-description-list`, `lc-money`/`formatMoney`, `lc-progress-bar`/`-ring`, `lc-table`, `lc-card`, the line/donut/stacked-bar charts; bug fixes in `lc-menu`, `lc-sidenav`, `lc-stat-trend`, `lc-number-input`; story fixes (sidenav, tooltip); docs only (menu `position`, stat-trend slot); manual check (modal, confirm-dialog)
- **Affected:** `lib/select`, `lib/combobox`, `lib/menu`, `lib/sidenav`, `lib/stat-trend`, `lib/number-input`, `lib/tooltip` (stories), `lib/modal`, `lib/confirm-dialog`, `lib/chat`, `lib/header`, `lib/app-shell` (check), `lib/description-list`, `lib/money`, `lib/progress-bar`, `lib/progress-ring`, `lib/table`, `lib/card`, `lib/line-chart`, `lib/donut-chart`, `lib/stacked-bar-chart`, `CHANGELOG.md`, `requests/BACKLOG.md`, MCP manifest
- **Semver impact:** minor: many new optional inputs, every default renders as before; the rest are fixes. No API break (the look rows of item 8 are opt-ins, see Assumptions).

All items (1–8) ship as one version (owner decisions 2026-11-24 14:33 and 2026-12-06 11:12: the about-8-items limit does not apply, nothing is returned to the inbox or moved to the backlog). The 10 backlog rows are folded in below and deleted from `requests/BACKLOG.md` (054-n2 only when AC-13 passes). Items 3–8 come from finance-intelligence (gap files under `docs/ux/gaps/`, named per row below); item 7 is the same as 073-n3 and is covered by AC-11.

## Need

- **073-F1 (owner, from 073 review F-1):** `lc-select multiple` with 2 or more values shows a hard-coded English "2 selected" (`select.component.ts:311`). A German page cannot translate it. Every other built-in text of the kit can be changed (`clearAriaLabel`, `noOptionsLabel`, …).
- **Backlog (owner):** the ten open nits and known limits from requests 054, 072 and 073 are closed together with it.

## What the kit has today

- `lc-select` has text inputs for clear, search and "no options", but none for the multiple-count text.
- `lc-select` has `required` + `requiredIndicator` (3.52); `lc-combobox` has `label` but neither of them (073-n3).
- `lc-stat-trend` JSDoc (line 81) already tells consumers to start the `[stat-trend-end]` text with `&ngsp;` (073-n4).
- Checked in the source on 2026-12-06 (none of these exist yet): `lc-chat` has only `disabled`, no `maxLength`, `focusInput()` or `sendDisabled`; `lc-modal` traps focus with `cdkTrapFocus` + `cdkTrapFocusAutoCapture` and has no `initialFocus` (`lc-confirm-dialog` neither, nor `ConfirmOptions`); `lc-header` renders the logo with `[alt]="logoAlt() || title() || 'Logo'"` (`header.component.html:230`); `ProgressBarColor`/`ProgressRingColor` have no `neutral`; `lc-money` has no `precision`; the table head is uppercase (`table/_sortable-head.scss:11`); the rail tooltips are `::ng-deep .lc-sidenav__rail-item[data-tooltip]:hover::after` (`sidenav.component.scss:1130`).

## Scope

In: one section per item. Not in: a new locale service, a change to the single-value or the 1-selected display, new components.

### 073-F1: select count label

Add an optional text input on `lc-select` for the multiple-count text; English default renders exactly "N selected" as before.

### Backlog rows (as acceptance criteria, source in brackets)

| Row | Component | Work |
|---|---|---|
| 054-n2 | modal, confirm-dialog | Manual Safari/iOS (WebKit) check of the *Focus return (3.34)* stories |
| 072-n1 | menu | Document the 360 px side-position limit in the `position` JSDoc (no behaviour change) |
| 072-n2 | sidenav | No page overflow in `dir="rtl"` from the CDK focus-trap anchors |
| 072-n3 | menu | A single over-long word in an item label no longer clips without ellipsis |
| 072-n4 | sidenav (stories) | Rail Group Menu status line no longer claims "last selection" for a group press |
| 072-n5 | tooltip (stories) | *Tooltip Description* story really opens at the bottom at 360 and 1280 px |
| 073-n1 | stat-trend | `change` text "+12.5%" keeps its sign in front in `dir="rtl"` |
| 073-n2 | number-input | Label colour and top offset match the select/combobox label |
| 073-n3 | combobox | New `required` + `requiredIndicator` like `lc-select` and `lc-input` |
| 073-n4 | stat-trend | Decision: no kit-side `&ngsp;` (see Assumptions); docs only |

### Items 3–8 (finance-intelligence, 2026-12-06)

| Item / row | Component | Need (consumer page) | Work |
|---|---|---|---|
| 3: investitionen-prove-2026-11-28 r1 | description-list | Investitionen „Werte je Monat“ at 360 px: total row with Plan and Ist under each other; as one string it breaks mid-phrase | Optional value lines on a `total` item, each with its own small term, one rule above, one double rule below, one announced sum |
| 4: app-shell-prove-2026-11-29 r1 (defect) | sidenav + app-shell | Collapsed rail tooltips clipped by `.lc-app-shell__nav` (`overflow-y:auto`) from 1024 px; icons without visible names | Labels visible beside the rail at every height, nav still scrolls vertically; no new input |
| 4: r2 | header | `alt` falls back to `title`, so the name is read twice | Optional way to render the logo decorative (`alt=""`); default unchanged |
| 5: fragen-2026-12-04 r1 | chat | Fragen dialog: 500-character limit is only known after sending (WCAG 3.3.1, 3.3.2) | Optional `maxLength` plus counter near the limit |
| 5: r2 | chat | Cursor cannot be put into the field from outside (modal, drawer) | Public `focusInput()` |
| 5: r3 | chat | While an answer works, `disabled` locks the field so the next question cannot be typed | Optional `sendDisabled`, field stays editable |
| 6: benutzer-2026-12-04 r1 | confirm-dialog, modal | Confirmation starts on the × (on iOS nowhere); should start on „Abbrechen“ | Optional `initialFocus` on both, and in `ConfirmOptions` |
| 7: massnahmen-2026-12-04 r1 | combobox | Required „Kostenstelle“ has no mark and no `aria-required` | Same as 073-n3: AC-11 |
| 8: designsprache-2 r1 | money, `formatMoney`, `formatMoneyRange` | „522.530,00 €“ noise; „+1.237.470,00 €“ breaks at 360 px | Optional whole-unit precision, default today's behaviour |
| 8: r5 | description-list | A state is only a `badge`; the page shows a status dot with its word elsewhere | Optional `statusTone` on an item |
| 8: r6 | progress-bar, progress-ring | No neutral fill for shares that are neither good nor bad (`secondary` reads as a second brand colour) | New colour value `neutral` |
| 8: r2 (look, ADR-0047) | table | Head always uppercase, no wrap; seven columns fit at 1280 px | Opt-in head style with sentence case and wrapping |
| 8: r3 (look) | card | Subtitle is 13 px, outside the type scale (12/14/16/18), and has no hook | Documented hook for the subtitle size, default 13 px |
| 8: r4 (look) | line-, donut-, stacked-bar-chart | Legend always centred; card content starts at the left | Opt-in legend alignment to the start, default centred |

Not in: new components; a changed default of any look row; locale changes beyond the texts the new inputs need.

## Acceptance criteria

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-1 | (073-F1) `lc-select multiple` with 2+ values shows the new label's text with the count; the count position is controlled by the consumer's string (a `{count}` placeholder, designer fixes the exact form). Default output is still exactly "2 selected", "3 selected"; 1 value still shows its label; 0 shows the placeholder | unit test |
| AC-2 | (073-F1) German string (e.g. "{count} ausgewählt") renders, and the trigger keeps one line with an ellipsis at 360 px in a 100 % width select and in a 160 px select, light and dark | story *Multiple (DE)* at 360/1280, measured `scrollWidth <= clientWidth` of the value text |
| AC-3 | (073-F1) The count text is part of the trigger's accessible text (no `aria-hidden`), JSDoc has `@default`, argType has `description` and `table.defaultValue`, the MCP manifest lists the input | unit test, story, `npm run test:tools` |
| AC-4 | (072-n1) The `position` JSDoc of `lc-menu` names the limit: side positions at 360 px need 16 px of room beside the anchor (two 8 px viewport margins), else the panel is pushed to gap ~0 and may overlap a centred anchor. No CSS or behaviour change | JSDoc diff, manifest shows the text |
| AC-5 | (072-n2) In `dir="rtl"` with every sidenav variant, `document.documentElement.scrollWidth` equals the viewport width at 360, 1024 and 1280 px (was +1). Focus trap still works (Tab cycles, Escape closes). `dir="ltr"` unchanged | story *RTL* at 3 widths with `--measure`, existing sidenav specs green |
| AC-6 | (072-n3) A 44-letter single word in a `lc-menu` item label (panel 320 px, label room 286 px) wraps inside the label or ends in an ellipsis; no glyph is cut at the panel edge. Normal labels (short, multi-word, DE) render pixel-identical to before | story at 360/1280 with `--measure` plus `--compare` hash on the existing menu stories |
| AC-7 | (072-n4) In *Rail Group Menu* stories the status line is either "Letztes Ereignis" (all events) or shows only entries without children; after pressing a group it does not show the group name as a selection. The `itemClicked` contract (3.50) is unchanged | story play + screenshot, sidenav specs green |
| AC-8 | (072-n5) In *Tooltip Description* with `tooltipPosition="bottom"` the panel's top is below the button's bottom at 360 and 1280 px (no flip) | story at both widths with `--measure` |
| AC-9 | (073-n1) In `dir="rtl"` the `change` text renders "+12.5%" with the sign first (visual order as in LTR); in `dir="ltr"` and for negative values nothing changes. Screen reader text unchanged | story RTL screenshot at 360 px, DOM text unchanged in unit test |
| AC-10 | (073-n2) `lc-number-input` label has the same colour token and the same top offset as the select/combobox label in *Labels in a Form (DE)* (all three tops equal in px, 360 and 1280 px); the label contrast is computed >= 4.5:1 in both themes. Number-input without label unchanged | story with `--measure`, contrast computed, number-input specs green |
| AC-11 | (073-n3, item 7 massnahmen r1: same row) `lc-combobox` gets optional `required` (default `false`) and `requiredIndicator` (default `true`): with `label` and `required` the label shows `*` (`aria-hidden`) and the input has `aria-required="true"`; without `required`, or without `label` no `*`. With both unset the DOM is identical to 3.52. The `*` uses the same token and spacing as `lc-select__required` | unit tests (DOM equal by snapshot of default), story *Labels in a Form (DE)* shows `*` on select and combobox |
| AC-12 | (073-n4) `[stat-trend-end]` JSDoc and story keep the `&ngsp;` instruction; the default header DOM has no new text node | stat-trend specs unchanged and green |
| AC-13 | (054-n2) The *Focus return (3.34)* stories of modal and confirm-dialog are run in WebKit (Safari or iOS): `document.activeElement` is the trigger `<button>` after close. Result is written to `build.md`. If WebKit is not available here, the row stays in `BACKLOG.md` with a dated note, and the bundle is not blocked | build.md entry, or BACKLOG.md row kept |
| AC-16 | (item 3) A `total` item can carry several value lines, each with its own term, right-aligned, under one rule above and one double rule below; at 360 px "Plan 395.000,00 €" and "Ist 302.500,00 €" are two lines, none breaks inside a phrase. The sum is announced once (`totalAriaLabel` or equivalent, designer fixes it). A `total` item with only `value` is DOM and pixel identical to 3.52 | unit test (DOM of default), story DE at 360/1280 with `--measure` of line count and rule widths, `--compare` hash |
| AC-17 | (item 4 r1) In `lc-app-shell` with `lc-sidenav [collapsed]="true"` at 1024, 1280 and 1440 px, hover and `:focus-visible` on every rail item and on the brand toggle show the whole label inside the viewport, beside the item, above page content; the rail still scrolls vertically when items exceed the height (also at a viewport height of 400 px); standalone sidenav and the expanded state unchanged; labels are not the only accessible name (`aria-label` stays) | story (German labels) with `--measure` of the label rect vs viewport, `--compare`, sidenav specs green, axe |
| AC-18 | (item 4 r2) `lc-header` can mark the logo decorative (`alt=""`) when the title is shown; the name is read once (DOM check: one text, one empty `alt`). Without the new input the `alt` expression is unchanged (`logoAlt \|\| title \|\| 'Logo'`). If the title is hidden, the logo keeps an accessible name (decorative must not leave the header without a name) | unit tests, story DE, axe |
| AC-19 | (item 5 r1) `lc-chat` optional `maxLength` (default none): the field takes at most n characters, pasting is cut visibly; a counter ("n von 500", text through the chat's locale/label input, English default) shows near the limit, has an accessible name and a polite live region that does not announce per keystroke; sending stays possible up to the limit; without the input DOM is identical to 3.52 | unit tests (typing, paste, counter, live region), story DE with 500, axe, 360/1280 |
| AC-20 | (item 5 r2) Public `focusInput()` places `document.activeElement` on the message field, also inside `lc-modal` and `lc-drawer` after they render; nothing focuses by itself without the call; the call has no effect when `disabled` | unit tests, story that opens a modal and calls it |
| AC-21 | (item 5 r3) Optional `sendDisabled` (default `false`): the field stays editable, the send button is `disabled` and announced so, with the reason available to assistive technology (e.g. `aria-describedby` text via a label input, English default, German verified); Enter does not send; switching it off sends nothing by itself; `disabled` still locks everything | unit tests, story (working answer, field typed in), axe |
| AC-22 | (item 6) `lc-modal` `initialFocus` (element or selector inside the dialog, default `null`) and `lc-confirm-dialog` `initialFocus: 'first' \| 'cancel' \| 'confirm'` (default `'first'`) plus `ConfirmOptions.initialFocus`. With `'cancel'`, `document.activeElement` is the cancel button after opening, at `center` and as the sheet below 640 px, and with `requireText` the text field may stay first; `returnFocusTo` still works. Defaults behave as 3.52. WebKit/iOS: checked together with AC-13, else noted in `build.md` | unit tests, stories, Chromium/Firefox run; WebKit result in `build.md` |
| AC-23 | (item 8 r1) `lc-money` input and `formatMoney`/`formatMoneyRange` option `precision: 'minor' \| 'whole'` (default `'minor'`). `'whole'`: 52253040 EUR cents gives "522.530 €" (DE), spoken "522.530 Euro"; 123747050 gives "1.237.471 €"; -50 gives "−1 €" ("minus 1 Euro"); a value that rounds to zero gives "0 €" without sign; JPY (0 minor units) and 3-decimal currencies behave per their own units; range, `signDisplay`, `showCurrency` unchanged; `formatMoney` returns `text` and `spoken` alike | unit tests with these cases, story DE, default snapshot unchanged, `npm run test:tools` |
| AC-24 | (item 8 r5) `DescriptionListItem.statusTone` (`done`, `wait`, `blocked`, `open`, `run`): an 8 px decorative `lc-status-dot` before the value's first line (never alone on a line), value in the tone colour at weight 600; contrast of each tone text on the surface computed >= 4.5:1 light and dark; the read text is the value only; `badge` wins when both are set; ignored on `total`; `clickable`, `href`, `emphasis`, wrap unchanged; without it identical to 3.52 | unit tests, story DE at 360/1280, contrast computed, `--compare`, axe |
| AC-25 | (item 8 r6) `color="neutral"` on `lc-progress-bar` and `lc-progress-ring` from a neutral graphic token with >= 3:1 against the track and against the surface in light and dark (computed, `theme-contrast.spec.ts` if a token is added); track, label, value text and `forced-colors` unchanged; shown in both *Colors* stories; `'primary'` stays the default | contrast spec, stories, unit tests |
| AC-26 | (item 8 r2) `lc-table` opt-in head style `'caps'` (default) / `'sentence'`: `'sentence'` has normal case and letter spacing and lets a label wrap to two lines instead of widening the column; sort arrow, `align: 'end'`, tabular figures unchanged; label contrast >= 4.5:1 both themes; default pixel identical (`sortable-head.component.spec.ts` assertion unchanged); ten columns fit in a 976 px card at 1280 px | story DE with `--measure` (no horizontal scroll, two-line head), `--compare` on existing table stories |
| AC-27 | (item 8 r3) `lc-card` subtitle size gets a documented hook (`--lc-card-subtitle-size`, default `.8125rem`); without it 13 px as before (measured), with `var(--typography-font-size-xs)` 12 px; one story shows both. The scale token is not made the default here | story with `--measure` font-size, `--compare` on card stories, JSDoc/MDX names the hook |
| AC-28 | (item 8 r4) `legendAlign: 'center' \| 'start'` (default `'center'`) on `lc-line-chart`, `lc-donut-chart`, `lc-stacked-bar-chart`: with `'start'` the first item starts at the left edge of the plot area at 360 and 1280 px and a wrapped second line starts there too (in RTL at the start edge); order, colours, markers and keyboard behaviour unchanged; default pixel identical | story DE with `--measure` of the legend's left offset, `--compare`, chart specs green |
| AC-14 | Across all items (AC-1 to AC-13 and AC-16 to AC-28): 360 px and 1024/1280 px, light and dark, `forced-colors`, English and German; keyboard and screen reader unaffected; prerendered HTML of every touched component unchanged for default inputs (`EXPECT_IN_HTML` green; the app-shell and header case of AC-17/18 is in the compat consumer); every new input has JSDoc with `@default`, an argType with `description` and `table.defaultValue`, a story, and an MCP manifest entry; no existing assertion changed except where AC-5 to AC-10 state it | full Jest run, lint, build, compat check, story-shots `--compare` |
| AC-15 | `CHANGELOG.md` has one entry per item (gap or backlog ID, page, measured values, "no API break"), including the finance-intelligence rows of AC-16 to AC-28 with their gap-file names; the backlog rows 072-n1..n5, 073-n1..n4 (and 054-n2 if AC-13 passes) are deleted from `requests/BACKLOG.md` | diff |

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break.
- New inputs are optional; their default renders exactly as before.
- RTL fixes must not change LTR rendering (AC-5, AC-9).

## Assumptions

- Assumption: the select text is one string input with a `{count}` placeholder, English default `'{count} selected'` (the form needs the count anywhere in German/other word orders). The designer names it, in line with `noOptionsLabel` / `clearAriaLabel`.
- Assumption: 072-n3 is fixed with `overflow-wrap: anywhere` on `.lc-menu__item-label` (as the row proposes), unless the designer finds a variant that keeps normal words identical.
- Assumption: 072-n4 is done by renaming the status line to "Letztes Ereignis" (least code; the row offers it).
- Assumption: 073-n2 aligns number-input to the combobox label tokens; 073-n1 uses `unicode-bidi: isolate` with an LTR run on the change text.
- Assumption: 073-n4 is closed as "no kit-side `&ngsp;`": it would add a text node to every default header (changes the default DOM); the JSDoc already instructs consumers. The row is deleted with this reason in the changelog or build notes.
- Assumption: 072-n1 and 072-n5 need no component change (JSDoc and story padding such as `72px 64px`).
- Assumption: 054-n2 may stay open (owner decision); WebKit availability decides. Item 6's WebKit case follows the same rule.
- Assumption: the look rows of item 8 (table head, card subtitle, chart legend) are opt-ins with today's default (as the requester proposes and CLAUDE.md compatibility requires); a changed default would be a visual break and goes to the owner, not into this bundle. ADR-0047 is a finance-intelligence ADR, not binding for the kit.
- Assumption: item 4 r1 is a defect fix inside `lc-sidenav`/`lc-app-shell` without a new input; the designer chooses between an overlay-rendered tooltip and a nav column that does not clip horizontally.
- Assumption: item 4 r2 and the chat texts (counter, send-disabled reason) get API names from the designer, in line with the kit's `locale`/label inputs; English defaults, German verified.
- Assumption: item 8 r5 follows the requester's proposal: `statusTone` uses the existing `StatusDotTone`; the designer may fix tone-to-token mapping if a tone fails 4.5:1 as text.
- Assumption: all new inputs stay optional; semver stays minor. Any need for a default change or a removal goes back to me.

## Open questions

None.
