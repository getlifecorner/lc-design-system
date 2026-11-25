# Spec 074: lc-select multiple count label and all backlog rows

- **Status:** ready
- **Type:** bundle: extension of `lc-select`, `lc-combobox`; bug fixes in `lc-menu`, `lc-sidenav`, `lc-stat-trend`, `lc-number-input`; story fixes (sidenav, tooltip); docs only (menu `position`, stat-trend slot); manual check (modal, confirm-dialog)
- **Affected:** `lib/select`, `lib/combobox`, `lib/menu`, `lib/sidenav`, `lib/stat-trend`, `lib/number-input`, `lib/tooltip` (stories), `lib/modal` + `lib/confirm-dialog` (check only), `CHANGELOG.md`, `requests/BACKLOG.md`
- **Semver impact:** minor: two new optional inputs (select count label, combobox `required` / `requiredIndicator`); everything else is a fix with unchanged defaults. No API break.

All 11 items ship as one version (owner decision 2026-11-24 14:33: the about-8-items limit does not apply). The 10 backlog rows are folded in below and deleted from `requests/BACKLOG.md` (054-n2 only when AC-13 passes).

## Need

- **073-F1 (owner, from 073 review F-1):** `lc-select multiple` with 2 or more values shows a hard-coded English "2 selected" (`select.component.ts:311`). A German page cannot translate it. Every other built-in text of the kit can be changed (`clearAriaLabel`, `noOptionsLabel`, …).
- **Backlog (owner):** the ten open nits and known limits from requests 054, 072 and 073 are closed together with it.

## What the kit has today

- `lc-select` has text inputs for clear, search and "no options", but none for the multiple-count text.
- `lc-select` has `required` + `requiredIndicator` (3.52); `lc-combobox` has `label` but neither of them (073-n3).
- `lc-stat-trend` JSDoc (line 81) already tells consumers to start the `[stat-trend-end]` text with `&ngsp;` (073-n4).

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
| AC-11 | (073-n3) `lc-combobox` gets optional `required` (default `false`) and `requiredIndicator` (default `true`): with `label` and `required` the label shows `*` (`aria-hidden`) and the input has `aria-required="true"`; without `required`, or without `label` no `*`. With both unset the DOM is identical to 3.52. The `*` uses the same token and spacing as `lc-select__required` | unit tests (DOM equal by snapshot of default), story *Labels in a Form (DE)* shows `*` on select and combobox |
| AC-12 | (073-n4) `[stat-trend-end]` JSDoc and story keep the `&ngsp;` instruction; the default header DOM has no new text node | stat-trend specs unchanged and green |
| AC-13 | (054-n2) The *Focus return (3.34)* stories of modal and confirm-dialog are run in WebKit (Safari or iOS): `document.activeElement` is the trigger `<button>` after close. Result is written to `build.md`. If WebKit is not available here, the row stays in `BACKLOG.md` with a dated note, and the bundle is not blocked | build.md entry, or BACKLOG.md row kept |
| AC-14 | Across all items: 360 px and 1024/1280 px, light and dark, `forced-colors`, English and German; keyboard and screen reader unaffected; prerendered HTML of select, combobox, stat-trend and number-input unchanged for default inputs (`EXPECT_IN_HTML` green); no existing assertion changed except where AC-5 to AC-10 state it | full Jest run, lint, build, compat check, story-shots `--compare` |
| AC-15 | `CHANGELOG.md` has one entry per item (gap or backlog ID, page, measured values, "no API break"); the backlog rows 072-n1..n5, 073-n1..n4 (and 054-n2 if AC-13 passes) are deleted from `requests/BACKLOG.md` | diff |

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
- Assumption: 054-n2 may stay open (owner decision); WebKit availability decides.

## Open questions

None.
