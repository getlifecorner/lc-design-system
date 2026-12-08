# Spec 079: lc-table row action loading state and focus method

- **Status:** ready
- **Type:** extension of `lc-table`
- **Affected:** `libs/angular-ui-kit/src/lib/table/` (`table.component.{ts,html,scss}`, new spec, stories), `libs/angular-ui-kit/CHANGELOG.md`; `lc-button` is used as is (no change expected)
- **Semver impact:** minor: one new optional field on `TableAction` and one new public method on `lc-table`; defaults render as before.

## Need

finance-intelligence, page "Quellen" (desktop overview, Angular 22, kit 3.53.0): every row of a source kind has the action "Hochladen". While a load run of that kind runs, the action must be locked, show the spinner and keep the focus. `TableAction.disabled` locks natively and removes the button from the Tab order, so when the upload dialog closes and returns focus to it, focus falls to `body` (WCAG 2.4.3). `lc-table` also has no public way to put focus on a row's action after a dialog closes. Their workaround: keep "Hochladen" enabled and show an `lc-alert` in the dialog (question 67). Gap: quellen-2026-12-08 row 1 (V9-1). A function, no new look (ADR-0009).

## What the kit has today

- `lc-button` `loading` (3.17): spinner, `aria-disabled="true"`, `aria-busy="true"`, stays focusable, ignores click/Enter/Space, `clicked` not emitted, `focus()` method. It is exactly the behaviour requested; the table only does not pass it through.
- `lc-list` `ListItem.busy` and `focusItem(id, part)` (3.34, 3.44): the pattern to mirror.
- `TableAction` has `ariaLabel` as string or `(row, rowIndex) => string` (3.36), `hidden`/`disabled` as functions of `(row, rowIndex)`. No `loading`; no focus method. Row identity is `idKey` (`rowKey()`), else the row object.
- No `requests/BACKLOG.md` rows on `lc-table` or `lc-button`: nothing to fold.

## Scope

- In: (a) `TableAction.loading?: boolean | ((row, rowIndex) => boolean)`, passed to the action's `lc-button` `loading`. (b) Public `lc-table` method `focusAction(rowId, actionKey)` that moves focus to that row's action button, like `lc-list.focusItem`. (c) Stories, tests, changelog entry.
- Not in: a `busy` alias, changes to `ActionClickEvent`, a new look for the loading state (the kit button's loading look is used), focusing parts other than actions, `lc-button` changes.

## Acceptance criteria

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-1 | `TableAction.loading` accepts a boolean or a function `(row, rowIndex)`, like `disabled`/`ariaLabel`; JSDoc with `@default false`. A row where it is truthy renders that action's `lc-button` with `loading`; other rows and other actions are unaffected. | unit test (two rows, one loading) |
| AC-2 | A loading action's `<button>` has `aria-disabled="true"` and `aria-busy="true"`, no native `disabled`, stays in the Tab order (`tabindex` not -1) and shows the kit spinner. | unit test (attributes, Tab order); axe on the story (0 violations) |
| AC-3 | Click, Enter and Space on a loading action emit no `actionClick` and no `rowClick` (also on a `clickable` table). | unit test |
| AC-4 | A focused action keeps `document.activeElement` when `loading` switches on and off, and when `loading` ends the label returns with no focus change. | unit test (focus before/after toggle) |
| AC-5 | The loading button keeps its width: the measured width of an action with label "Hochladen" is the same (±0.5 px) with and without `loading`, so the column does not jump. For an icon-only action too. | story at 360 and 1280 px with `--measure` |
| AC-6 | `loading` together with `disabled` follows `lc-button` (native `disabled` wins, no focus); documented in the JSDoc. | unit test |
| AC-7 | `focusAction(rowId, actionKey)` moves focus after the next render to the button of that action in the row whose `idKey` value equals `rowId` (string compare, as `rowKey()`); a second call before the render replaces the first. Works also on a later page when the row is on the current page, and in tree mode. | unit test (incl. call before first render and with `idKey`) |
| AC-8 | `focusAction` does nothing and does not throw for an unknown row, an unknown or hidden action key, a row on another page or filtered out, when no `idKey` is set, or after destroy. It does not focus a natively disabled button. A loading one it does focus. | unit test |
| AC-9 | Method has JSDoc (params, behaviour) so the MCP manifest shows it; manifest extractor still passes. | `npm run test:tools` |
| AC-10 | Story "Row action loading" with a German table, row "Plan" with action "Hochladen" loading (the other rows enabled), plus a button that calls `focusAction('plan', 'upload')`. Light and dark, 360, 1024, 1280 px; spinner and label contrast of the loading state is the same as `lc-button` loading (no new colours). | story-shots at the widths and themes; Read at most the new shots |
| AC-11 | German label "Hochladen" and an English "Upload" fit at 360 px in the actions column without overflow of the page (`scrollWidth` = `clientWidth` of the table's host/page). | story measure |
| AC-12 | Screen reader: the busy action is announced as busy and unavailable with its (row-specific) `ariaLabel`; a status text is not added by the table (the consumer announces the run). | unit test on attributes; documented in the story description |
| AC-13 | `forced-colors` and `prefers-reduced-motion`: loading state stays distinguishable and the spinner is static under reduced motion as in `lc-button`. | story check; no table-specific CSS for it |
| AC-14 | Unchanged defaults: tables without `loading` render identical markup; every existing `table.*.spec.ts` passes unchanged; the stories of other tables hash-compare equal to the baseline. | full suite; `story-shots --compare` |
| AC-15 | Prerendered HTML before JavaScript: a row with `loading` true on first render has `aria-busy="true"` in the prerendered output (and no layout shift on hydration). | compat prerender check (`tools/compat`, add an `EXPECT_IN_HTML` string if cheap) |
| AC-16 | Compiles under Angular 21 and 22 with strictTemplates; exports unchanged otherwise. | `check-angular-majors.mjs` |

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break.
- The loading state is `lc-button`'s own; no new tokens or CSS hooks unless the designer shows a measured need (AC-5).

## Assumptions

- Assumption: the requester's option (a) and (b) are both built; they need (b) because the focus return after the dialog goes to the row's action.
- Assumption: the field is named `loading` (matches `lc-button`); no `busy` alias.
- Assumption: `focusAction` needs `idKey` to identify a row; without it nothing is focused (AC-8). The designer may add a row-object overload only if it stays simple.
- Assumption: `focusAction` is available for rows in the current page/filter only; it does not change page or filter.
- Assumption: the table does not announce the run itself; the consumer's live region does.

## Open questions

None.
