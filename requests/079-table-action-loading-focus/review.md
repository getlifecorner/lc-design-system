# Review 079: lc-table row action loading state and focus method

## Round 1 — 2026-12-08, commit be9a538 (libs/tools = bdc6e9d, gates per build.md)

Storybook build current (story-shots ran without a stale warning). Developer shots `tmp/story-shots/079/{new,focus,forced}` (measures `tmp/079/new.log`, `focus.log`, `forced.log`); mine `tmp/story-shots/079/r1/` (2 new stories + *Footer Row* for K-1, 360/1280 L/D, log `tmp/story-shots/079/r1.log`). Opened 5 shots: *Row Action Loading* 360 L / 1280 D, *Icon Only* 360 L, focus 360 L, forced *Icon Only* 360 D.

| AC | Result | Evidence |
|---|---|---|
| AC-1 | pass | `TableAction.loading?: boolean \| ((row, rowIndex) => boolean)`, JSDoc = design §2 with `@default false`; spec *AC-1* |
| AC-2 | pass | r1: busy button `aria-disabled="true"`, `aria-busy="true"`, `disabled` false, `tabIndex` 0, `.loading-spinner` present, cursor `not-allowed`; axe 0 violations in 12 shots (`new.log`) |
| AC-3 | pass | spec *AC-3* (flat, clickable, tree); r1 *Footer Row* (tree): Enter on „Herkunft von Demo Netz“ `defaultPrevented` **false** (3.57: true), Space false, focus stays, ArrowDown still prevented and moves to the row (`TR`) |
| AC-4 | pass | `focus.log`: same `<button>` node focused through start → end → start, 109.31 px each, status text follows |
| AC-5 | pass | r1 360/1280 L/D: Plan 109.31 × 30 = Ist = Prognose; label-only 59.94 × 25 = Actuals; icon-only 20 × 20; spinner 12 px, centre offset 0 / 0; hidden content box 91.31 × 20 = button − padding 2 × 8 |
| AC-6 | pass | spec *AC-6* |
| AC-7 | pass | `focus.log` `afterFocusAction`: Plan's loading button focused, `:focus-visible`; spec *AC-7* (pre-render call, page 2, tree child, second call wins) |
| AC-8 | pass | spec *AC-8* (8 misses + destroy); code: `button.disabled` skip, `idKey`/`rowId` guards |
| AC-9 | pass | method JSDoc = §2 incl. `@param`s; class feature line; `test:tools` 23/23 (build.md) |
| AC-10 | pass | spinner ink = button `color` (75,85,99 L / 196,210,217 D) at opacity 0.5 → 2.34 / 3.75 (= `lc-button` loading, §5); ring 2 px solid text-primary at 50 % → **3.38** L / **4.86** D (8-bit composite; design 3.39 / 4.85) |
| AC-11 | pass | page `scrollWidth` = width at 360/1280; wrapper 328 = 328 at 360 (DE and EN); shots: no clipping |
| AC-12 | pass | name `Hochladen: Plan` / `Refresh: Plan` / `Upload` (aria-label fallback to `label`, so the hidden content never names the button); 0 `aria-live`/`role=status` inside `lc-table` |
| AC-13 | pass | no table FC/motion CSS; `forced.log`: spinner = button ink = emulated GrayText (96,0,0 L / 63,242,63 D); shot: loading button GrayText vs CanvasText at rest |
| AC-14 | pass | default DOM 7 configs identical (`tmp/079/old-new.txt`); compare 204/216, the 12 others are the known random-`salary` stories ≥ 1024 (design §9) |
| AC-15, AC-16 | pass | compat 22 PASS, 163 checks incl. the probe-358 row; Angular 21 in CI |

### Deviations

| # | Decision | Reason |
|---|---|---|
| D-1 (rules at the file end) | **accepted** | same selectors and weights as §3; nothing after them in the sheet; keeps the `sortable-head` sheet-hash pin unchanged. Values verified above (AC-5) |
| D-2 (`currentTarget` null guard in K-1) | **accepted** | real events always carry `currentTarget` (= the row `tr`), so K-1 behaves as §6 in the browser (r1 *Footer Row*); the guard only keeps the existing fake-event tree specs as they are |

### Findings

None. Checked and not a finding (pre-existing, `lc-button`, outside 079): xs label-only actions are 25 high, icon-only 20 × 20, icon + label 30 (heights differ within a row; `size: 'lg'` is the documented touch option, 3.37); under forced colours the spinner arc is drawn as a full GrayText ring (rotation not visible), the state stays distinguishable by its GrayText border.

Changelog draft in build.md is correct as written (values match r1).

**Verdict:** approved
