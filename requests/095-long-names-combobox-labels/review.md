# Review 095: Long names in the bar chart, the closed combobox, long field labels

## Round 1 — 2027-01-02, commit 2108cd12

Base is `spec.md` (no `design.md`). `git diff --quiet 2108cd12 -- libs tools apps .storybook` holds, so the gates of `build.md` count and were not repeated. 4.3.1 = `tmp/095/storybook-a`, 4.3.0 = `tmp/094/storybook-joined`. Scripts, logs and shots: `tmp/story-shots/095/r1/`.

| AC | Result | Evidence |
|---|---|---|
| AC-1 | pass | Names of the stories' data at 360, 420, 480, 600, 768, 1024, 1280 px: 4.3.0 47, 38, 30, 21, 16, 11, 9 touching pairs of names, 4.3.1 0 at each. 8 sets of names × 96 widths (240–1000 px): 0. With `target` and negative values too (`values.mjs`, `edge.mjs`) |
| AC-2 | pass | Developer's shots; no story of 4.3.0 is touched. Remark on names that stand clear by up to 2.6 px: R-1-7 |
| AC-3 | pass | Developer's specs; JSDoc of `showLabels` read |
| AC-4 | pass | Both stories opened at 360 and 1280 px; names end in "…", no text on another |
| AC-5 | pass | Real keys, Chromium and WebKit the same: after Escape ArrowUp opens at the last row (`default`, `allow-create`, `open-on-focus-off-de`) or at the choice with its text selected (`with-arrow`); `aria-activedescendant` always names a visible row |
| AC-6 | pass | Enter on a closed list takes nothing, also after a click outside; "Create" from typed text works |
| AC-7 | pass | Text dropped, field shows "Oldenburg" again: 4.3.0 opened with "No results", 4.3.1 stays closed on focus, click, arrow keys and arrow button |
| AC-8 | pass | Opens on typing; with `minChars="0"` the 5 rows that hold the choice appear with it marked; no extra loader call. An arrow button with nothing to show does nothing, as the criterion says |
| AC-9 | pass | Loader field without `startAtChoice`: same protocol in both builds |
| AC-10 | pass | All 285 field stories at 360 px and 200 %, 393 labels: 4.3.0 "Schlagworte" 17.1 px out, 4.3.1 none ("Schlag-worte"). The one hit left is the visually hidden "required" of `checkbox-group--muted-legend`, in both builds |
| AC-11 | pass | Developer's shots at 100 %: equal |
| AC-12 | pass | 44 × 44 px at a root of 16, 24 and 32 px; row 61, 69, 77 px; collapsed at x 10.5–54.5 of the 66 px rail; icon centre = items' centre (4.3.0 at 200 %: 88 × 88 at −11.5–76.5, row 121) |
| AC-13 | pass | The placeholder has the same boxes in all six states |
| AC-14 | pass | Comment read, agrees with the JSDoc |
| AC-15 | pass, as the spec's engine limit | `narrow-de` in WebKit at 360 px clean; at 140 px the 12.5 px stay. Accepted: the only cure found breaks words that fit, and `orientation="auto"` has 0 |
| AC-16 | pass | *Surfaces* at 360 px: document 360 px wide; no page is wider through a table |
| AC-17 | pass | Box 280 px, table 387 px; Tab reaches it, ring 2 px `#a1d3de` on `#0d2e3c` = 8.75:1, name "Table: Token, Value at 12px, Follows --lc-radius"; axe and three engines by the developer |
| AC-18 | pass | `build.md` → *Gates*, *Comparison*; the causes of the 102 shots are plausible and known |
| AC-19 | pass, one sentence to add | Draft is neutral and has only *Fixed*; see *For the changelog* |

### The values of `many-long-names` at 360 px

Same data in both builds; number of values drawn, of twelve:

| Width of the window | 360 | 420 | from 480 |
|---|---|---|---|
| `lc-bar-chart` 4.3.0, hours | 5 | 6 | 12 |
| `lc-bar-chart` 4.3.0, results with `target` and negative values | 6 | 12 | 12 |
| `lc-bar-chart` 4.3.1, hours / results | 2 / 2 | 3 / 12 | 12 |
| `lc-stacked-bar-chart` 4.3.0 and 4.3.1, and `labelLayout="thin"` in 4.3.0, hours | 2 | 3 | 12 |

**Both are true.** The new rule takes 3 to 4 values away at 360 px that stood clear of each other in 4.3.0 (in the results also every negative number), so it is a finding (R-1-1). And it is exactly the step of `lc-stacked-bar-chart` and of `thin`: values are drawn in a multiple of the names' step, the kit's rule since 4.1 (092 `design-b4.md` §3). It does not block this version: AC-1 asks for that rule, AC-2 forbids changing the charts that share it, the default accessible name still lists every name with its value, and the names were not readable before.

### Findings

None is a deviation from the spec. R-1-2 to R-1-6 are in 4.3.0 too (there 136 docs pages were wider than 360 px, now 42).

| # | Severity → route | Where | Expected | Actual |
|---|---|---|---|---|
| R-1-1 | should-fix → queue | `lc-bar-chart` with crowded names, `thin` and enlarged text; `lc-stacked-bar-chart` | Values as close as they stand clear; each named column keeps its value | Values only at the names' step: 2 of 12 at 360 px where 5 and 6 fit. Cure for all of them at once: the smallest **divisor** of the names' step at which the values stand 1 px apart, else the first multiple. Computed: 5 and 6 values at 360 px; over 77 crowded shapes 73 % of the values of 4.3.0 stay instead of 52 %. The story text should name the values too |
| R-1-2 | should-fix → queue | `lc-bar-chart`, negative values, 100 % text, names not crowded (build finding 2) | Value and name both readable | It is more than touching: where the bar ends at the plot's lower edge, the value is **printed over the name** ("-25" on "Care", "-500" on "Dachpflege"), boxes 10 px into each other, baselines 4 px apart. Cure: the 12 px line that crowded charts already have (`NEGATIVE_VALUE_LINE`), wherever a value and a name meet |
| R-1-3 | should-fix → queue | Docs pages (build finding 1), WCAG 1.4.10 | No page wider than the window at 320 px | 63 of 140 wider at 320 px, 42 at 360. Tried: `overflow-wrap: anywhere; white-space: normal` for `code` in `p`, `li`, headings and `summary` leaves 4 at 320 px (*Changelog* 17, *Spacing* 13, *Form Provider Button* 36, *Navigation Menu* 62 px); these need a look of their own (*Navigation Menu* and *Feedback Drawer*: the table of inputs) |
| R-1-4 | should-fix → queue | Docs pages, code blocks, WCAG 1.4.3 | 4.5:1 | Attribute values `#b474dd` on `#0d2e3c` = 4.40:1, 255 places on 22 pages. `#b97ddf` gives 4.79:1 |
| R-1-5 | nit → backlog | `lc-combobox loadOptions` with `startAtChoice`, no choice yet (build finding 3) | An emptied field does not show old results | After dropped text the empty field opens with its rows ("Braunschweig") |
| R-1-6 | nit → backlog | `lc-sidenav itemSize="sm"`, expanded (build finding 4) | Collapse icon on the items' column, x 33 | x 30 |
| R-1-7 | nit → backlog | `lc-bar-chart`, `lc-stacked-bar-chart` | Names that stand clear stay whole | Names with a gap of 0–2.6 px are already shortened (the factor 1.04 for text width), for example eight quarters at 432 px, gap 1.5 px |

### For the changelog (release-manager)

The draft does not say that values go with the names. Add to the *Fixed* entry of `lc-bar-chart`, and to *Visual baselines that move*: where there is no room for every value, the values follow the step of the names, as in `lc-stacked-bar-chart`; a chart of twelve long names shows 2 values at 360 px instead of 5. The default accessible name still lists every value.

**Verdict:** approved. No must-fix; R-1-1 to R-1-4 queue, R-1-5 to R-1-7 backlog.
