# Review 088: Neutral sample content across the kit's public texts

## Round 1 — 2026-12-20, commit 471b52b (`libs` and `tools` equal to the gates commit 603c022)

Screenshots and logs: `tmp/story-shots/088/r1/` (16 deviation stories and all `header`, `sidenav`, `avatar` and figure stories at 360 · 1024 · 1280, light · dark; 292 stories with images at 1280, light · dark; the sample page at all three widths). 9 shots opened.

"Build" in the evidence column means: taken from `build.md`, not run again.

| AC | Result | Evidence |
|---|---|---|
| 1 | pass | `scrollWidth` 360 / 1024 / 1280; all 10 tables in named, focusable regions, scrolling inside them at 360 (widest *Projects*, 831 of 280 px); axe (WCAG A, AA) 0 violations. Docs pages are always on the dark canvas, so both themes look the same |
| 2, 3 | pass | Page against `sample-world.md`: 84 rows each, equal except the People column order that design §3 asks for |
| 4 | **fail** | Finding 2: pages and flows of consuming projects in plain words |
| 5 | **fail** | No `lifecorner-*` image in 292 stories, but a neutral figure is broken: finding 1 |
| 6, 8, 10, 15, 16 | pass | Build |
| 7 | **fail** | Finding 2 ("Cockpit") and finding 3 (facts that contradict the page) |
| 9, 14, 20, 21 | pass | Build: guard and served surface 0 hits with the patterns of design §9.1. Those patterns were too narrow (finding 2) |
| 11, 12 | pass | `cl-check.py` run again: 155 headings, 446 `###`, 1,264 bullets, no difference in values or API-break words |
| 13 | pass | All 15 entries read in full. Each says what a reader can do now, with a neutral use (a landing page, a page of supplier costs, a file import, a website footer, an app shell) |
| 17 | pass | Build, and 16 stories measured again. Largest change: *Wide page with a right column* 944 → 1028 px at 1280 (+8.9 %), 988 → 1072 at 360 (+8.5 %), inside ±12 % |
| 18 | pass | With the exceptions now in `design.md` → *Changes after review round 1* |
| 19 | pass | Build; spot check: the labels "…, NC", "…, ML", "…, BI" in `header` match their names; figures have `alt=""`, portraits the person's name |

### Deviations of build.md

| # | Decision | Reason |
|---|---|---|
| 1 `tokens.json` comments | confirmed | Four comments changed, every value identical |
| 2 "Projektmitgliedereinstellungen" | confirmed | 289.9 of 290 px, one line. The word in §8 was my error; `design.md` corrected |
| 3 one more line in seven `app-shell` stories | confirmed | 5 lines (4 in *Wide page with a right column*), no ellipsis, widest line 121–145 of 159 px. It breaks at its hyphens, which is what the fixture tests. The chat answer in the drawer (4 lines at 360) too |
| 4 `brand-netflix` | confirmed | A glyph name of the icon set |
| 5 projects table, *Finance Destination*, team members | confirmed, with finding 3 | The table is right, its facts are not |
| 6 "Sign in to the portal", "Roof garden team" | confirmed | Two lines as before; 203.9 of 240 px without ellipsis. `design.md` corrected |
| 7 new measured values | confirmed | `m-nav.log`: 2.5 / 2.5 / 5.5 px; header at 1024 px: German row 105.5 px high, B and C 57 px |
| 8 component SCSS and spec comments | confirmed | Outside scope S, not shipped |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 1 | must-fix | `area-map` *Light Hero*, all widths, both themes (`area-map.stories.ts:304`) | `figure.svg` in the layer bar | Broken image: `/sample/auto`. The old `colorMode` value `'auto'` is now used as the file name; pass `'figure.svg'`. The story text (line 300) still says `colorMode="auto"`. It is the only one in 292 stories (`picture--load-error` is deliberate) |
| 2 | must-fix | 21 lines, listed below | No consuming project, page or flow (CLAUDE.md → *Neutral examples*) | An app name, its pages and its agent flow are still there, 11 of the lines in files the package ships (changelog, README, styles, typings). The guard passed because design §9.1 had no pattern for them |
| 3 | should-fix | `app-shell.stories.ts:1070–1073`, projects table | Leads of the sample page: Ostkai Aylin Demir, Talbrück Jonas Weber, Halmgrund Jonas Weber, Rotkessel Aylin Demir | Ben Ito, Marlene Lindqvist, Ben Ito, Marlene Lindqvist. *Terrasse Rotkessel* also has 18.904,12 € left of a budget of 18.900,00 €. Row 1 keeps the long name (fixture) |
| 4 | nit | `input.stories.ts:168`, `header.component.ts:497` | No Acme (design §1, §7 row 4): "Halmgrund Housing" | "Acme Inc.", "Tenant Acme Corp". `acme-logo.svg` as "your own logo" in JSDoc and README may stay |
| 5 | nit | Sample page, *Projects* at 1280, *Invoices* at 360 | Amount and € on one line (no-break space) | "84.000,00" / "€" on two lines |
| 6 | nit | `table.stories.ts:618–620` | Invoice numbers in the page's form (`INV-2026-0405` …) | `INV-2026-001` … `003` |
| 7 | nit | `build.md`, AC-1 and deviation 3 | 10 tables; page height equal in six of the seven stories | "11 tables" (one is Storybook's own hidden table); *Wide page with a right column* is 84 px taller |

**Lines of finding 2** (under `libs/angular-ui-kit/`):

| File | Lines | Write instead |
|---|---|---|
| `CHANGELOG.md` | 4460 "Consumer apps (Cockpit, …)" · 2351 "the F1 pages" | "Consumer apps" · "the tested pages" |
| `README.md` | 261 `title="Spec Author"` | "Assistant" |
| `src/docs/full-height-layouts.mdx` | 92, 93, 95 "Spec erstellen", "Spec Author Agent", "Zurück zur Factory" | a Farnholm page, e.g. "Anfrage stellen" · "Beschreibe dein Anliegen im Chat mit dem Support." · "← Zurück zu den Projekten" |
| `src/docs/typography.mdx` | 86 "(Today)" | "the one big greeting of an overview page" |
| `src/styles/_typography.scss`, `_horizon.scss`, `_theme-light.scss` | 28, 179, 184 · 29, 103 · 271 "Today's greeting", "Today's horizon", "the date on Today" | "the overview greeting", "the app shell's horizon", "the date on an overview page" |
| `src/lib/app-shell/app-shell.component.ts` | 93 "on Today, the sign-in pages and the shell pages" | "on an overview page or a sign-in page" |
| `src/lib/bottom-nav/bottom-nav.component.ts` | 89 `{ id: 'today', label: 'Heute', icon: 'sun' }` | `{ id: 'overview', label: 'Übersicht', icon: 'home' }` |
| `src/lib/card/card.stories.ts` | 619, 655 "Spec driven project" | "Roof garden project" |
| `src/lib/area-map`, `device-frame`, `disclosure`, `note` (stories) | 183 · 252 · 31 · 12 "the website …" | "a website", or drop it (`device-frame`: "First an outlined `lc-card`") |

**Guard:** add these two patterns. Run over scope S (476 files) they find 20 of the 21 lines and nothing else (`r1/guard-extra.mjs`); the `bottom-nav` line has no safe pattern.

```js
N1b: /(?<!\bLife[- ])\bCockpit\b|\bF1 pages\b|\b(?:zur|LC) Factory\b/,
N4b: /\b(?:on|as on) Today\b|\(Today\)|\bToday's\b|\bSpec (?:Author|driven|erstellen)\b|\bthe website\b/,
```

**For round 2:** rebuild Storybook, run `r1/measure3.js` on the `area-map` stories (0 broken images), and repeat the layout comparison for `area-map`, `app-shell`, `card`, `input` and `table`. The comments and JSDoc need AC-15 again.

**Verdict:** changes requested

## Round 2 — 2026-12-20, commit ee361ac (`libs` and `tools` equal to the gates commit 87a70f7)

Shots and logs: `tmp/story-shots/088/r2/` (the 8 `area-map` stories, the 6 changed `sidenav` stories, `app-shell` *Wide page* with and without the right column, `table`, 3 × `card`, `input`, `tabs`, the sample page; 360 · 1024 · 1280, light · dark). 10 shots opened.

**Findings 1 to 7 are fixed:**

| # | Result | Evidence |
|---|---|---|
| 1 | fixed | `/sample/figure.svg` loads in *Light Hero*; 0 broken images in all 144 shots; `scrollWidth` = viewport everywhere |
| 2 | fixed | All 21 lines reworded; `N1b` and `N4b` are in the guard; `r1/guard-extra.mjs`: 0 hits in 476 files |
| 3 | fixed | Rows 2 to 5: Aylin Demir, Jonas Weber, Jonas Weber, Aylin Demir; *Terrasse Rotkessel* 18.900,00 € |
| 4 | fixed | "Halmgrund Housing" in both places |
| 5 | fixed | 18 no-break spaces; amounts on one line at 1280; page against `sample-world.md` still 84 rows each; axe 0 violations, 10 regions |
| 6 | fixed | INV-2026-0409 · 0405 · 0408 with amount, status and due date (date + 30 days) of the page |
| 7 | fixed | `build.md` AC-1 and deviation 3 |

**Additions beyond the list:** confirmed. "Tasks" with `check-circle` and `/tasks` is the page's destination; the rail item reads "Tasks 3". "Each project has its own project folder." takes two lines at 360 px, one from 1024. `clara.bennett@example.com` follows design §7 row 9.

**Developer activity in `tabs`:** it stays. Commits, issues and pull requests are generic software content and name no consumer or flow of one. See finding 10.

### Findings

Both must-fix findings were there in round 1 and I missed them: I had checked with fixed names and the list of old pages, not with a scan of the built package.

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 8 | must-fix | 24 lines, listed below | No consumer page, gap ID or path into another repository (AC-4, AC-9, AC-11) | Still there: 12 in the changelog (served by the MCP), 3 in the typings, 9 in stories (2 of them in the published story text) |
| 9 | must-fix | 93 comment lines in 29 `*.component.html` | Nothing in the npm package names a consumer | Template comments ship as text in `fesm2022/*.mjs` (29 files) and the source maps: 28 lines name `usm-x`, the others give request numbers and gap IDs. The spec's assumption that they don't ship is wrong; `design.md` is corrected |
| 10 | nit | `tabs` 111–119, 289 · `notification-center` 9–18, 168, 183 · `kanban-board` 56 · `timeline` 87–90 | What the Farnholm team does fits its roles | The founder pushes commits, the landscape architect merges a pull request. For the backlog, not for this release |

**Lines of finding 8** (under `libs/angular-ui-kit/`):

| File | Lines | Write instead |
|---|---|---|
| `CHANGELOG.md` | 948 "(n2, n3)" · 1745 ", G1" · 1746 "(G2)" · 1749 "(G4)" · 1750 "(G3)" | drop it |
| | 1741 "(G1–G4, docs/ux/gaps/app-shell-2026-10-30.md)" | drop it |
| | 1459 "the health lock line „Nur für dich“, Settings → devices" | "a private entry „Nur für dich“, a device list" |
| | 1685 "connection page, health sharing" · 1687 "health question card" | "a settings page, a sharing choice" · "a question card with two equal answers" |
| | 1686 "account transactions from 1024 px" · 2043 "the bilingual error page 6.9" | "a table of bookings from 1024 px" · "a bilingual error page" |
| | 1878 "are listed per story in the request's `tmp/015/…` (…); after, the same sweep reports none" | "pass now: the same sweep reports none"; keep 31, 23, 1280 px and 360 px |
| `src/lib/area-map/area-map.component.ts` | 89 "für dich und KI nutzbar" | "für dich und dein Team nutzbar" (design §7 row 45) |
| `menu.component.ts` · `timeline.component.ts` | 1360 ": review r1" · 364 "(review r3 M6)" | drop it |
| `textarea.stories.ts` · `hero.stories.ts` | 498, 506 "(obs. 9)" · 1144 ", O2" | drop it |
| `area-chart` 85, `bar-chart` 394, `line-chart` 263, `scatter-plot` 157, `stacked-bar-chart` 222, `waterfall-chart` 165 (stories) | "as on the „Verwaltung › KI“ page" | drop it |

**Finding 9:** rewrite only the text inside the comments ("Since 3.44: one outer @if, …"), and keep every comment in its place. `r2/template-scan.mjs` lists the files.

**Guard:** add `src/lib/**/*.component.html` to its files, and these two patterns. Over scope S they find the 24 lines and nothing else (`r2/guard-extra2.mjs`):

```js
N4c: /Verwaltung › KI|\bfür dich und KI\b|\bhealth (?:lock|sharing|question)\b|\baccount transactions\b/,
P4: /\bobs\. ?\d|\breview r\d|\bdocs\/ux\/|\btmp\/\d{3}\/|[(,;] ?[GO]\d\b|\(n\d\b|\berror page \d/,
```

**For round 3:** after the library build, `node tmp/story-shots/088/r2/package-scan.mjs` must report 0 hits in the package and in its source maps (now 321 in 32 files, and 66). Run AC-11, AC-12 and AC-15 again, AC-15 for templates as in `design.md` → *Changes after review round 2*. No new screenshots: no rendered text changes.

**Verdict:** changes requested

## Round 3 — 2026-12-20, commit 38c9eb7 (`libs` and `tools` equal to the gates commit c9068c1)

No shots: no rendered text changed (AC-15). "Build" means: taken from `build.md`, not run again. The scans ran on the developer's library build, which is newer than every source file.

| # | Result | Evidence |
|---|---|---|
| 8 | fixed | The 24 lines read in the diff, each worded as listed, the values 31, 23, 1280 and 360 px kept; `r2/guard-extra2.mjs`: 0 hits in 476 files |
| 9 | fixed | `r2/template-scan.mjs`: 0 files; `r2/package-scan.mjs`: 0 hits in the package (321 before) and 0 in the source maps (66). A wider scan of the package, independent of the guard (IDs, finding and request numbers, paths, flows), finds no consumer, request or gap ID |
| Guard | as asked | `N4c`, `P4` and `src/lib/**/*.component.html` are in, with their own cases |

**The 9 templates beyond the list** (`combobox`, `hero`, `number-input`, `pipeline`, `popover`, `select`, `stacked-bar-chart`, `state-strip`, `textarea`): confirmed. Only "3.36: …" became "Since 3.36: …" or the like. In all 38 templates the number of comments is the same, and no comment cites a version that it didn't cite before. "Tenant Halmgrund Housing" in the `header` comment follows finding 4.

| AC | Result | Evidence |
|---|---|---|
| 4, 9 | pass | Findings 2, 8 and 9 fixed, scans above |
| 5, 7 | pass | Findings 1 and 3 fixed in round 2 |
| 11, 12 | pass | `cl-check.py` run again: 155 headings, 446 `###`, 1,264 bullets, no version with another structure |
| 15 | pass | `ac15-r2.mjs` run again: 186 files, 38 of them templates, 0 different |
| 16 | pass | Build. *select.groups* and *tooltip.description* lost their Jest worker (SIGSEGV) in the full run and passed alone |
| 1–3, 6, 8, 10, 13, 14, 17–21 | pass | Rounds 1 and 2, and build |

### Findings

| # | Severity | Where | Expected | Actual |
|---|---|---|---|---|
| 10 | nit | Round 2, sample people in `tabs`, `notification-center`, `kanban-board`, `timeline` | Work that fits the roles | Open, for the backlog |
| 11 | nit | `CHANGELOG.md`, 3.16.0 intro | "The parts for a settings page with amounts: a money display, …" | "The parts for a page that connects accounts: …". It names no consumer, but it is the last trace of that flow |
| 12 | nit | `combobox.component.html:3` · `neutral-content.spec.ts:7` | No internal test name in a shipped comment · comment wrapped like its neighbours | "(compat probe-330)" · one line of about 115 characters |

**Verdict:** approved. No open `must-fix` or `should-fix`; findings 10 to 12 go to the backlog.
