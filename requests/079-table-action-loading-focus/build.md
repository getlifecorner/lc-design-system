# Build 079: lc-table row action loading state and focus method

- **Branch:** `feat/3.58-table-action-loading-focus`
- **Commit:** see `git log -1` on the branch (`feat(table): request 079 — …`, amended per round)

## Files changed

| File | Change |
|---|---|
| `lib/table/table.component.ts` | `TableAction.loading` (JSDoc, `@default false`); `isActionLoading()`; public `focusAction(rowId, actionKey)` (`afterNextRender`, replaces a pending call); K-1 in `onRowKeydown`; class JSDoc feature line |
| `lib/table/table.component.html` | `[loading]` on the action's `lc-button`; content via `#actionContent` template, wrapped in `.lc-table__action-content` only while loading |
| `lib/table/table.component.scss` | the 3 rules of design §3, appended at the file end (see D-1 below) |
| `lib/table/table.action-loading.spec.ts` | new, 29 tests (AC-1…4, 6…8, 12, 14, K-1, §3 rules, axe) |
| `lib/table/table.stories.ts` | *Row Action Loading* (demo component with `busy` signal, `role="status"`), *Row Action Loading Icon Only* |
| `tools/compat/template/src/app/probe-358.ts`, `home.{ts,html}`, `check-angular-majors.mjs` | AC-15 probe + one `EXPECT_IN_HTML` row |

## Acceptance criteria

| AC | Covered by |
|---|---|
| AC-1 | spec *AC-1* (function on one row/one action; `true` on all; `(row, rowIndex)`; JSDoc `@default false`) |
| AC-2, AC-12 | spec *AC-2, AC-12* (aria-disabled/aria-busy true, no `disabled`, `tabIndex` 0, spinner, name = row `ariaLabel`, no live region, jsdom axe 0); story axe 0 violations at 360/1024/1280 L/D (12 shots) |
| AC-3 | spec *AC-3*: Enter, Space, click on a loading action → no `actionClick`, no `rowClick` (flat, flat `clickable`, tree); K-1: tree Enter/Space on an enabled action not `defaultPrevented`, `actionClick` only, no selection toggle; chevron Enter is the chevron's, row Enter still emits, ArrowDown from a button still moves. The 3 K-1-dependent tests fail with K-1 disabled (`tmp/079/spec-k1off.log`) |
| AC-4 | spec *AC-4*: same `<button>` node focused through loading on → off; label back, no spinner/wrapper; browser: `tmp/079/focus.log` |
| AC-5 | measure `tmp/079/new.log` (`tmp/079/measure/m.mjs`), 360/1024/1280 L/D: Plan 109.31 × 30 = Ist = Prognose; label-only „Upload“ 59.94 × 25 = Actuals; icon-only 20 × 20 = Actuals; spinner 12 px, centre offset 0 / 0 |
| AC-6 | spec *AC-6*: `disabled` + `loading` → `button.disabled`, `aria-busy="true"`, `focus()` and `focusAction` no-op |
| AC-7 | browser: the story's focus button → Plan's loading action focused (`tmp/079/focus.log`); spec *AC-7*: after next render; hidden action before it in another row; call before first render; numeric ids as text; second call wins; loading target; page 2; tree child |
| AC-8 | spec *AC-8* (8 cases: no `idKey`, empty/unknown row, unknown key, hidden in row, other page, filtered out, collapsed group) + destroyed before render |
| AC-9 | `npm run test:tools` 23/23. The manifest extracts inputs/outputs, not methods: `focusAction` reaches the MCP through the class JSDoc feature line (as `lc-list.focusItem`) |
| AC-10 | 12 shots `tmp/story-shots/079/new/`; spinner ink = button `color` (rgb(75,85,99) L, rgb(196,210,217) D), opacity 0.5 = lc-button loading; no new colours |
| AC-11 | page `scrollWidth` = `clientWidth` (360/1024/1280); table wrapper 328 = 328 at 360 (DE and EN) |
| AC-13 | no table CSS for it; spinner animation `spin` stopped by the global reduced-motion rule (shots static); forced colours: spinner GrayText (`tmp/079/forced.log`) |
| AC-14 | default DOM old vs new template, comments dropped: 7 tables identical (`tmp/079/old-new.txt`, `tmp/079/zz-079-default-dom.spec.ts.txt`); permanent pin in spec *AC-14*; all existing table specs unchanged and green; baseline compare (Gates) |
| AC-15 | compat row „table: a loading row action is busy before JS …“ (probe-358) |
| AC-16 | compat `--only=22` (Gates); Angular 21 runs in CI |

## Gates

All gates ran on commit `bdc6e9d72fcba5f181b653f1aaef00095bda8853` (later agents skip a gate while `git diff --quiet bdc6e9d72fcba5f181b653f1aaef00095bda8853 -- libs tools` holds).

| Gate | Result |
|---|---|
| `npx nx run angular-ui-kit:test` | 431 suites, 8106 passed, 8 skipped (was 430 / 8077; +1 suite, +29 tests), no SIGSEGV |
| `npx nx run angular-ui-kit:lint` | 0 errors, 159 warnings (= baseline) |
| `npx nx run angular-ui-kit:build` | 130 `Built` lines |
| `npm run test:tools` | 23 / 23 |
| `npx nx run angular-ui-kit:build-storybook` | ok, no `Failed to build the preview` |
| Story screenshots | new: `tmp/story-shots/079/new/` (12, axe 0 violations); focus `tmp/story-shots/079/focus/` (4: start, end, restart, `focusAction` → same node focused, 109.31 px, ring rgb(17,24,39) L / rgb(241,246,248) D); forced colours `tmp/story-shots/079/forced/` (4: spinner = button ink = GrayText); compare vs `tmp/story-shots/079/baseline`: 204 / 216 identical, the 12 others are *Full Featured*, *With Filtering*, *With Pagination* at 1024/1280 (random `salary` column, x 1039–1086 at 1280; known-unstable per design §9) |
| `node tools/compat/check-angular-majors.mjs --only=22` | PASS Angular 22.3.2, 163 prerender checks (was 162), new row ok; Angular 21 runs in CI |

## Deviations from the design

| # | What | Why |
|---|---|---|
| D-1 | The 3 SCSS rules are appended at the end of `table.component.scss`, not beside `.lc-table__actions` | `sortable-head.component.spec` hashes the compiled sheet up to `.lc-table__sr-only`; same rules, same weights, nothing later overrides them |
| D-2 | K-1 checks `event.currentTarget && event.target !== event.currentTarget` | the null guard keeps existing tree specs that call `triggerEventHandler` with a fake event (no `currentTarget`) unchanged; identical for real events |

## Changelog draft

```
## [3.58.0] - 2026-12-08

A busy state for `lc-table` row actions that keeps the focus, and a public way to focus a row's action. Gap ID: finance-intelligence quellen-2026-12-08 row 1 (page „Quellen“, V9-1). No API breaks.

### Added

- **`TableAction.loading`** (quellen row 1): `true` or a function of the row, like `disabled`. That row's action shows the kit spinner in place of its icon and label and keeps its size (xs „Hochladen“ 109.31 × 30 px loading and at rest; `lc-button`'s own loading would have grown it to 129.31; icon-only stays 20 × 20 with the spinner centred), so the column doesn't jump. It stays in the Tab order with `aria-disabled="true"` and `aria-busy="true"`, keeps the focus when the run starts and ends (also when a dialog returns it), and ignores click, Enter and Space: no `actionClick`, no `rowClick`. Name, colours (spinner = the button's ink at 50 %), focus ring, forced colours and reduced motion are `lc-button`'s. The table announces nothing: announce the run in your own live region. With `disabled` the native `disabled` wins; `hidden` wins over both. Busy in prerendered HTML before JavaScript.
- **`lc-table.focusAction(rowId, actionKey)`** (quellen row 1, WCAG 2.4.3): moves the focus to that action of the row whose `idKey` value is `rowId`, after the next render, e.g. when the upload dialog closes. Flat and tree mode, rows rendered now (current page, filters, expanded groups); never changes page, filter or expansion. A loading action is focused; nothing happens (no error) without `idKey`, for an unknown or not rendered row, an unknown, hidden or natively disabled action, or after destroy. A second call before the render replaces the first.

### Fixed

- **`lc-table` tree mode** (`idKey` + `parentKey`): Enter or Space on a button inside a row (a row action, the group chevron) emitted `rowClick` (Space: toggled the selection) and cancelled the button's own click. They are now the button's: Enter on an action emits `actionClick`, on the chevron toggles the group. Enter and Space on the row itself and the arrow keys are unchanged.

### Compatibility

- No API breaks: one optional field and one method; tables without `loading` render identical markup (7 table configurations compared); 204 of 216 table shots identical to 3.57, the other 12 are stories with a random column. Fix in tree mode: Enter or Space on a button inside a row no longer emits `rowClick`; on the row itself as before.
```
