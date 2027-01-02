# Spec 095: Long names in the bar chart, the closed combobox, long field labels, and the whole backlog of 4.3

- **Status:** ready
- **Type:** bug fixes (one of them in the docs only, one a comment only)
- **Affected:** `lc-bar-chart`, `lc-combobox`, `mix.field-label` (`styles/_mixins.scss`), `lc-sidenav` + `lc-sidenav-placeholder` (`_sidenav-docked.scss`), `lc-pipeline`, `.storybook/` (docs pages)
- **Semver impact:** patch (**4.3.1**): only faults are fixed; no new input, class, hook or text, no API break. What renders differently was overlapping, outside its box or unusable before

## Need

Long names and long labels run into each other, the closed combobox can take a row nobody saw and can open with a wrong or empty list, and small faults of 4.3.0 remain. The owner wants all of it in one version (`request.md`, `log.md`).

## What the kit has today

- `lc-stacked-bar-chart` (4.3) shortens or thins names only when a pair touches (`crowded` computed, `layoutColumns`). `lc-bar-chart` calls the same `layoutColumns` with `crowded: 'keep'` at 100 % text, so names lie over each other; `labelLayout="thin"` or `"wrap"` avoid it, but the default `"axis"` does not. Values are already stepped at every size.
- Combobox: **ArrowDown on a closed list already opens it** (`onKeydown`); only ArrowUp moves the highlight of a closed list, and Enter takes a highlight also while the list is closed. `settleText` puts the label back but keeps `asyncOptions`.
- `mix.field-label` has no break rule. The collapse button is `var(--lc-touch)` (grows with text) in the mixin `collapse-row`, shared with the placeholder.

## Scope

- In: the eight items below.
- Not in: new inputs; a change to `labelLayout` values, to horizontal bars or to `lc-stacked-bar-chart`; loading for the label when a combobox loses its query; any change of `--lc-touch`.

## Route per item

No item needs a design step: each follows an existing rule of the kit. All go to the `web-developer`; the design review after the build looks at them as usual.

## Acceptance criteria

Verified by: U = Jest spec, S = story shot or measurement (`story-shots.mjs`; Firefox and WebKit where named), B = reading the source.

### Item 2, bar chart (follow-up of 094 AC-19)

| ID | Criterion | By |
|---|---|---|
| AC-1 | `lc-bar-chart`, vertical, `labelLayout="axis"`, 100 % text: twelve names of about 20 letters give **0 pairs of intersecting text boxes** at 360, 768 and 1280 px (4.3.0: 58, 22, 12). The rule is the one of `lc-stacked-bar-chart` 4.3: names shortened with „…“, else every n-th kept; also with `target`, legend and negative values | U, S |
| AC-2 | The rule applies only to a chart in which two names would touch: every chart without such a pair renders as in 4.3.0, as do `horizontal`, `thin`, `wrap` and enlarged text. *Relaxed in round 2, only for AC-20, AC-21 and AC-26 to AC-31: such a chart may show more values than in 4.3.0, a value off the name under it, or names that stand clear whole; nothing else moves* | U, S (hash) |
| AC-3 | The accessible name of the chart keeps every full name; the server-rendered HTML follows the same rule; `showLabels` JSDoc says it | U, B |
| AC-4 | New stories `charts-bar-chart--many-long-names` and `-de`, light and dark, AC-1 holds in both languages | S |

### Backlog 094-n3 and n4, combobox

| ID | Criterion | By |
|---|---|---|
| AC-5 | **n4** ArrowUp on a closed list (after Escape, or `openOnFocus` off) opens it, as ArrowDown does and `lc-select` does. The highlight is where 4.3.0 puts it (the choice with `startAtChoice`/`showArrow`, else the last row); `aria-expanded` is `true` and `aria-activedescendant` names a visible row. With `startAtChoice` the text is selected, as on ArrowDown. Also with `multiple` | U |
| AC-6 | **n4** Enter on a closed list never picks a highlighted row (also after a click outside or a blur closed it). "Create" from typed text and the handling of the key event stay as they are | U |
| AC-7 | **n3** `loadOptions` with `startAtChoice` or `showArrow`: after the field got the label of its choice back (emptied or typed, then left), focus, click, arrow keys and the arrow button never show the results of the dropped text, nor "No results" under the set choice. A late answer of the loader to the dropped text changes nothing | U |
| AC-8 | **n3** Where there are no results that hold the choice while the field shows it (also a value written by the page, never typed), the list stays closed (`aria-expanded="false"`) until the user types; typing loads and opens as now. No loader call and no `queryChange` is added. Results that hold the choice (just picked, or `minChars="0"` after emptying) are still shown with the choice marked | U |
| AC-9 | Fields without `loadOptions`, and loader fields without `startAtChoice`/`showArrow`, open and filter as in 4.3.0 (except AC-5, AC-6); existing combobox specs pass unchanged | U |

### Backlog 094-n2, field labels

| ID | Criterion | By |
|---|---|---|
| AC-10 | 360 px at 200 % text, two columns: the label „Schlagworte“ of `lc-tag-input` ends inside its column (4.3.0: 17 px outside), with a hyphen where `lang` is set. The same for every field and group legend that uses `mix.field-label` and for the kit's other field labels (input, textarea, select, combobox, datepicker …): no label text outside its own field, EN and DE | U (styles spec), S |
| AC-11 | At 100 % text every label that fit before renders as in 4.3.0; no field changes its height or width there | S (hash) |

### Backlog 094-n5, collapse button

| ID | Criterion | By |
|---|---|---|
| AC-12 | `showCollapseToggle` at 100 % and 200 % text, collapsed and expanded: the button is 44 × 44 px (4.3.0 at 200 %: 88 × 88 on a 66 px rail), inside the rail, its icon centred on the items' icon column; the row is as high as the button and its padding (4.3.0: 121 px) | U, S |
| AC-13 | `lc-sidenav-placeholder` has the same box in the same states, so nothing jumps when the navigation replaces it; 100 % text renders as in 4.3.0 | S (hash) |

### Backlog 094-n6 and n7, pipeline

| ID | Criterion | By |
|---|---|---|
| AC-14 | **n6** The comment of `PipelineOrientation` says the same as the JSDoc of `orientation`: upright where a step has less than 2.75rem | B |
| AC-15 | **n7** Story `charts`/pipeline `narrow-de` (140 px, 100 % text) in WebKit: no text stands outside the component (4.3.0: 12 px), and no new break of a word that fits. Chromium, Firefox and the other pipeline stories render as in 4.3.0 | S (three engines) |

### Backlog 094-n1, docs tables

| ID | Criterion | By |
|---|---|---|
| AC-16 | Docs page *Surfaces* at 360 px: the document is as wide as the window (4.3.0: 67 px more); no other docs page is wider than the window because of a table | S |
| AC-17 | A table that does not fit scrolls sideways in a box of its own, reachable by keyboard, still read as a table (rows and column headers), light and dark; at 1280 px the docs pages look as in 4.3.0 | S, axe |

### Round 2, the findings of the review (`review.md`, added 2027-01-02)

| ID | Criterion | By |
|---|---|---|
| AC-20 | **R-1-1** `lc-bar-chart` (crowded, `thin`, enlarged text) and `lc-stacked-bar-chart`, vertical: the values stand at the smallest divisor of the names' step at which they are 1 px apart, else at the first multiple; a named column keeps its value. `many-long-names` at 360 px: 5 and 6 values or more. Cases with fewer values than in 4.3.0 are listed with numbers; the story text names the values | U, S |
| AC-21 | **R-1-2** The value of a negative bar and a name never overlap, at 100 % text as well (a 12 px line where they would meet); a chart where they don't meet renders as in 4.3.0 | U, S |
| AC-22 | **R-1-3** No docs page is wider than the window at 320 px | S |
| AC-23 | **R-1-4** Text in the code blocks of the docs pages has at least 4.5:1, computed, in both themes | S |
| AC-24 | **R-1-5** `lc-combobox loadOptions` with `startAtChoice` or `showArrow`: a field without a choice that was emptied shows no results of its earlier text | U, S |
| AC-25 | **R-1-6** `lc-sidenav itemSize="sm"`, expanded: the collapse icon stands on the items' column, its target is 44 × 44 px | U, S |
| AC-26 | **R-1-7** Names that stand clear stay whole in both charts, in Chromium, WebKit, Firefox and the server-rendered HTML; no two names touch | U, S (three engines) |
| AC-27 | **R-2-1** Vertical bar and stacked charts that draw values in steps or with enlarged text also draw every other value that has room, by the rule in `review.md` round 2. Against the build of `8295ab6f` no value and no name moves or goes, except by AC-29. Hours of `many-long-names`: at least 5 of 12 at 320–340 px and 9 at 404–428 px. Replaces the list of fewer values in AC-20; a chart with fewer than 4.3.0 because named columns go first is accepted | U, S |
| AC-28 | **R-2-2** In a vertical `lc-stacked-bar-chart` no total lies under a column beside it, at any width from 320 px: a covered one moves aside by up to half its bar or is left out, the `emphasized` one rises. A chart without a covered total renders as in 4.3.0, and every uncovered total keeps its place | U, S |
| AC-29 | **R-2-3** In both vertical charts a value with many ones ("1,110", "11111") has the room it is drawn in: none reaches under a bar or onto another value, at 100 % and 200 % text. `many-long-names` of the stacked chart at 360 px shows "1,110" whole | U, S |
| AC-30 | **R-3-1** In a vertical `lc-stacked-bar-chart` every total stays inside the drawing, the risen `emphasized` one at least 1 px under its top edge: where it has no room, the plot starts lower, and the height of the component stays. *Made exact in round 4: a total 6 px over its own column may stand 0 to 1 px under the edge, as in 4.3.0; none is cut.* Every chart whose bold total is inside already renders as in `66866779`. Exception to AC-28: there the other totals move down with their columns | U, S |
| AC-31 | **R-3-2** An added value (AC-27) keeps at least 0.3 × its font size (3.9 px at 100 % text) from a value beside it at the same height. `long-names-at-the-edges-de`, 320–480 px: no pair closer than 3 px. Values by the step keep their rule | U, S |

### For all

| ID | Criterion | By |
|---|---|---|
| AC-18 | Shots of the stories against `tmp/story-shots/094/all` differ only for new stories and the cases above; demo guard, axe (new and changed stories), full tests, lint, build and compat are green | gates |
| AC-19 | Changelog 4.3.1: *Fixed* entries for bar chart, combobox, field labels and collapse button, neutral; no *Added*, no migration. Pipeline only if AC-15 changes the library; docs and comment rows have no entry | B |

## Constraints

- Peer range `^22.0.0` unchanged, no new runtime dependency, no API break.
- AC-16/17 are solved in `.storybook/` (or the docs sources), not in the library's table styles.
- The 4.3.0 builds for comparing: `tmp/094/storybook-joined` (one row of `colors.mdx` differs from the release), `tmp/094/demo-joined`.

## Assumptions

- Assumption: the bar chart gets the cure as its default behaviour, without an opt-out, as the stacked one did in 4.3; an axis „0“ and a first name sharing a few pixels of box without ink is accepted as there.
- Assumption (n3): "keep the list closed until the user types" (the backlog's second option), because loading for the label would give a list of one and an extra server call.
- Assumption (n5): 44 px fixed, as the row says; it meets the touch target at every text size.
- Assumption (n7): if WebKit cannot be fixed without changing another rendering, the developer records the engine limit with its measurement in `build.md` and the row is closed, not put back into the backlog.
- Assumption: a new assertion may replace one that pins the overlap or the old list behaviour, with the reason in `build.md`.

## Open questions

None.
