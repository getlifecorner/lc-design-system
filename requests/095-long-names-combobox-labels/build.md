# Build 095: Long names in the bar chart, the closed combobox, long field labels, and the whole backlog of 4.3 (4.3.1)

- **Branch:** `fix/4.3.1-long-names-combobox-labels`, on `1b5f5e1f`, linear, not pushed
- **Commit:** `2108cd12` fix(kit): long names and labels keep to their place, a closed combobox takes nothing unseen
- There is no `design.md`: `spec.md` is the base. "360@32" = 360 px wide, text at 200 %.

## Files changed

| File (`libs/angular-ui-kit/…`) | Change |
|---|---|
| `lib/bar-chart/` component, stories, `bar-chart.crowded.spec.ts` (new) | Names that touch end in "…" or every n-th is kept (computed `crowded`, `layoutColumns` as in the stacked chart); JSDoc; stories *Many Long Names*, *Many Long Names De* |
| `lib/combobox/` component, template (comment), stories (texts), `combobox.closed-list.spec.ts` (new) | ArrowUp opens, Enter takes nothing while closed, results of a dropped text are not shown |
| `styles/_mixins.scss` and the 17 sheets of fields with a label; `slider.component.html` (a `<span>` around the label's text); `styles/field-labels.spec.ts` (new) | `mix.field-label` breaks a long word, `mix.field-label-enlarged` adds the hyphen at enlarged text |
| `lib/sidenav/_sidenav-docked.scss`, `sidenav.collapse-button.spec.ts` (new) | The collapse button is 44 px fixed, in the navigation and the placeholder |
| `lib/pipeline/` | One comment, one story text |
| `.storybook/` `docs-tables.mdx` and `mdx.d.ts` (new), `preview.ts`, `preview-head.html` | A table of a docs page that passes the window scrolls in a box of its own |

No new input, class, hook or dependency; peer range and version unchanged, `CHANGELOG.md` untouched.

## Acceptance criteria

| AC | Covered by |
|---|---|
| 1, 4 | `bar-chart.crowded.spec`; boxes measured in EN and DE at 360, 768, 1280: 0 pairs in Chromium and WebKit but the accepted axis "0" × first name at 360 (6.4 × 1.0 px, no ink). Firefox rounds widths up: neighbouring boxes share ≤ 1.2 px, the letters stand clearly apart |
| 2 | Spec (the old layout for every chart without a pair, `thin`, `wrap`, horizontal, enlarged); shots below |
| 3 | Spec (accessible name, server-rendered); JSDoc of `showLabels` and `labelLayout` |
| 5 to 9 | `combobox.closed-list.spec` (27 tests, 19 of them fail on 4.3.0); the existing combobox specs pass unchanged |
| 10 | `field-labels.spec`; 18 fields in a 150 px column at 200 %, DE, EN and without `lang`, three engines: 0 px outside (4.3.0: up to 96 px in 16 of 18). „Schlagworte“ at 360@32: 17.1 px outside → inside, on two lines |
| 11, 13 | Shots below: every field and navigation story is equal, raster apart |
| 12, 13 | `sidenav.collapse-button.spec`; measured: 44 × 44 px at 100 and 200 %, collapsed and expanded, row 61 and 77 px, inside the rail, icon on the items' column, the placeholder the same |
| 14 | Comment of `PipelineOrientation` |
| 15 | **Engine limit, no change of the library.** WebKit at 140 px: „Pflan-“ stands 12.5 px past its 29 px step, „nah-“ 2.4 px out of the component; Chromium and Firefox 0. With the line as a size container WebKit has 0 too, but a line in a `fit-content` place shrinks from 291 to 256 px and „An-ge-bot“ loses its hyphens, a new break of words that fit. `orientation="auto"` has 0 at 140 px; the story says so |
| 16 | 360 px, all 140 docs pages: *Surfaces* 67 → 0 px; no page is wider because of a table (4.3.0: 136 pages wider for any reason, now 42, see *Findings*) |
| 17 | The box is a tab stop only while the table passes the window (`role="group"`, name "Table: <column heads>"). Tab and ring in three engines and both themes, arrow keys scroll; rows, column headers and cells counted as in 4.3.0; no new axe violation. 1280 px: geometry as in 4.3.0; two pages that were 82 and 87 px too wide now fit |
| 18 | *Gates* and *Comparison* |
| 19 | Draft below |

## Gates

All gates ran on commit `2108cd1212ebcb14949f698abea4e40c2e46f10b` (later agents skip a gate while `git diff --quiet 2108cd1212ebcb14949f698abea4e40c2e46f10b -- libs tools apps` holds).

| Gate | Result |
|---|---|
| Jest (`--ci`) | 673 suites, 12,052 tests passed, 8 skipped (4.3.0: 669 / 11,965). One worker crashed (SIGSEGV) at `switch.help-text.spec.ts`; that file alone: 20 of 20, counted here |
| lint · typecheck | 0 errors, 165 warnings (as 4.3.0) · green |
| `test:tools` · production build · manifest | 140 of 140 · green · green (125 components) |
| `build-storybook` | green, 1,794 stories (2 new); copy of the same state in `tmp/095/storybook-a` |
| Consumer check `--only=22` · `check-entries` · `check-trusted-types` | green (core 22.3.4) · 34 of 34 · 194 of 194 |
| axe, stories | 0 violations in 676 views: all 169 stories of bar chart, combobox, slider, rating, tag input, pipeline, sidenav and placeholder, 360 and 1280 px, light and dark |

**Demo:** no file changed; `demo:build`, `demo:guard` and `guard --html` green (121 of 123 components, 16 pages). 128 views: 0 axe violations, no page wider than the window, nothing in the console; 124 equal to 4.3.0, 4 differ by 1 of 255 levels in at most 47 pixels.

## Comparison of all stories with 4.3.0

7,176 full-page shots, 360 and 1280 px, light and dark (`tmp/story-shots/095/all` against `094/all`): 7,066 equal, 102 differ in 35 stories, 8 belong to the 2 new ones.

| Cause | Stories |
|---|---|
| The time of day in `lc-chat` (18) and `lc-log-viewer` (7). Both builds shot in the same minute: chat equal up to raster, log viewer differs only in the seconds | 25 |
| `icon--all-icons`: other glyphs had not been fetched yet (known since 092; no icon code changed) | 1 |
| Raster (two pixels at an edge up to 47 faint ones); it comes and goes between two runs of the same builds: `assignment--required-short-text-de`, `select--grouped-options-de`, `bottom-nav--more-badge-three-characters`, `command-palette--active-id-and-counts`, `--german`, `sidenav--sidebar-first-layout`, `--sidebar-first-prominent-brand`, `--themed-rail-badges` | 8 |
| **Meant** (AC-10): `next-step-card--field-large-text`, 360 px at 200 % text: one letter of the label ("m" in "Email address") is drawn at another fraction of a pixel; its measured place is the same | 1 |

No story of 4.3.0 has a bar chart whose names touch, so AC-1 shows only in the new ones.

## Deviations from the design

None. Changed assertions, each for a reason of the spec: `bar-chart.large-text.spec` (pinned the overlap of AC-1), `density.large-text.spec` (56 instead of 46 sheets have rules for enlarged text), `number-input.label-074.spec` (the label's rule gains `overflow-wrap: break-word`).

## Findings, not changed

1. **Docs pages at 360 px:** 42 of 140 are still wider than the window, 40 of them through long inline `code` in running text, *Feedback Drawer* (1 px) and *Navigation Menu* (22 px) for a cause not found; none through a table (4.3.0 too).
2. **`lc-bar-chart`:** the value of a negative bar that ends at the plot's lower edge touches the name below it also in a chart without crowded names (4.3.0 too; AC-2 forbids a change).
3. **`lc-combobox`:** a loader field with `startAtChoice` but without a choice keeps the results of a dropped text for ArrowDown (4.3.0 too, outside AC-7).
4. **`lc-sidenav itemSize="sm"`, expanded:** the collapse button stands 3 px left of the icons' column at 100 % (4.3.0 too; AC-13 forbids a change).

## Changelog draft

`tmp/095/changelog-draft.md`, passed by `neutral-content.spec` (39 of 39) while pasted into `CHANGELOG.md`; the release-manager sets the date.

### [4.3.1] - 2027-01-01

Long names and long labels keep to their own place: the names under a bar chart no longer lie over each other, and a field's label no longer runs into the field beside it. A closed `lc-combobox` takes nothing that nobody saw, and the collapse button of `lc-sidenav` stays in its rail at 200 % text. No API breaks.

#### Fixed

- **`lc-bar-chart`, names that would touch**: in a vertical chart with `labelLayout="axis"`, the default, a long name ends in "…", or only every second, third, … column keeps its name, as in `lc-stacked-bar-chart` since 4.3. Twelve names of about 20 letters lay over each other in 58 places at 360 px, 22 at 768 and 12 at 1280; now in none, also with `target`, a legend and negative values. The accessible name of the chart keeps every name in full, and prerendered HTML follows the same rule. A chart in which no names touch is unchanged, as are `thin`, `wrap`, horizontal bars and enlarged text. Many long names have the most room with `orientation="horizontal"`.
- **`lc-combobox`, the keyboard on a closed list**: ArrowUp opens the list, as ArrowDown does and as in `lc-select`; before, it moved a highlight that nobody saw. Enter takes an option only while the list is open. Creating an entry from typed text works as before.
- **`lc-combobox loadOptions` with `startAtChoice` or `showArrow`**: a field that shows its choice again, after it was emptied or typed in and then left, no longer opens with the results of the dropped text or with "No results". It opens where the loaded results hold the choice; otherwise the list stays closed until the user types. A late answer to the dropped text changes nothing. The field asks the loader no more often than before.
- **Field labels with enlarged text**: a word longer than its field breaks, with a hyphen where the page names its language (`lang`), instead of running into the field beside it. In a field of 150 px at 200 % a long label stood up to 96 px out, in 16 of 18 fields; now in none. It applies to the label of every field and to the legend of `lc-checkbox-group` and `lc-radio-group`. At normal text size only a word wider than its field changes.
- **`lc-sidenav showCollapseToggle` and the same row of `lc-sidenav-placeholder`** at 200 % text: the button keeps its 44 × 44 px and stays inside the collapsed rail, with its icon on the column of the other icons; it was 88 × 88 px on a rail of 66 px. Its row is 77 px high instead of 121. At normal text size nothing changes.

#### Compatibility

- **No API breaks**, no new input and no new dependency; the peer range stays `^22.0.0`. Nothing has to change in an app.
- **Visual baselines that move at normal text size**: a vertical `lc-bar-chart` whose names touched, and a field with a word in its label that is wider than the field.
