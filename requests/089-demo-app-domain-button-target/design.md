# Design 089: Demo app, docs and MCP on lifecorner.de, lc-button hit area, 087 follow-ups

- **Status:** ready; changed after review round 1 (see the end)
- **Spec:** [spec.md](spec.md) — AC-1 … AC-43. Prototypes and logs: `tmp/089/*.js|log`, shots `tmp/story-shots/089/{pipe0,pipe-p1,chat-p1,hit-p0,hit-p1}`.
- **Baselines** (main f96982c, Storybook built 2026-12-20): `tmp/story-shots/089/baseline/`, 376 shots: 53 button + button-link stories and 29 chat stories at 360/1280 L/D, 6 pipeline stories at 360/768/1024/1280 L/D.

## 1. Approach

| Item | Decision | Pattern followed |
|---|---|---|
| 087-s1 pipeline | **Component + stories.** A horizontal label or caption wider than its column breaks inside the column (`overflow-wrap: anywhere; hyphens: auto`, the 3.63 progress rule widened to every horizontal line). Today a long word runs into the next step: *Horizontal* overlaps at 320 (−5.3 px) and is 2.7 px apart at 360, the same fault as *All Statuses*. Prototype: the gap is ≥ 16.7 px at 360, 768/1024 shots byte-identical. EN capitalised words aren't hyphenated by Chromium, so a too-long EN word breaks without a hyphen ("Compl/ete"). The stories therefore get labels that fit (§8), and a new DE story shows the break with hyphens | `lc-pipeline--progress` (3.63), `.btn` break-word (3.3) |
| 087-s2 chat | `.lc-chat__thread`: `min-height: 0` → `min-height: auto`. The thread keeps its content height when it overflows, so the history's end padding is in the scroll range. Prototype: *Default* 360 581 → 597 = 16 + 565 + 16, last turn 15.8 above the edge; non-overflowing chats unchanged | none new; 087 r2 already observes the turns |
| hitArea | New optional input on `lc-button` and `a[lcButton]`. Below 1024 px a `::before` of at least 44 × 44 px, centred, paints nothing. Prototype: rects equal with and without the input, shots byte-identical | `lc-chat actionSize="touch"` (`::before` inset), alert × (3.33.1) |
| Domain | Second distribution for `design.lifecorner.de` (certificate stack in us-east-1, owner pattern); old distribution keeps its IDs and gets a 301 function except `/mcp` (§10) | spec assumptions, owner 22:37 |
| Demo | Angular 22 app in `apps/demo/` built against `dist/libs/angular-ui-kit` through a package link, prerendered under `/demo/`; data only from the sample page. Shots through `story-shots.mjs --demo` (§3.4) | `tools/compat/template` configuration |
| Pipeline step | A *Demo* line in design and build, a demo gate for developer and release (§10) | the gates of the agent files |

## 2. Public API

| Kind | Name | Type | Default | Description (JSDoc) |
|---|---|---|---|---|
| input | `hitArea` on `lc-button` and `a[lcButton]` | `ButtonHitArea` | `'visual'` | see below |
| type | `ButtonHitArea` | `'visual' \| 'touch'` | — | "Hit area of a button (since 3.64): `'visual'` is the button itself, `'touch'` at least 44 × 44 px below 1024 px viewport width." |
| class | `btn-hit-touch` on the `.btn` element (inner `<button>`; the `<a>` host) | — | absent | set when `hitArea === 'touch'` and not `shape="row"`, not `inline`, not a flush link (`flush && variant === 'link' && !iconOnly`) |

JSDoc of `hitArea` (both components, word for word):
> Hit area below 1024 px viewport width (since 3.64). `'touch'` extends the area that takes taps and clicks to at least 44 × 44 px, centred on the button, without changing its look or the layout: `sm` (35.5 px high) gains 4.25 px above and below, `md` (42 px) 1 px, an icon-only `sm` (30 px) 7 px on every side. From 1024 px, and where the button is 44 px or more, the area is the button. Buttons closer than 44 px share the overlap `44 − (size + gap)` and the later button takes it, so give every button of a row the same value. An ancestor with `overflow: hidden` clips the extension. Ignored with `shape="row"`, `inline` and on a flush link, which keep their own target. `'visual'`: the area is the button.
> `@default 'visual'`

CSS (button.component.scss, appended):
```scss
@media (max-width: 1023.98px) {
  .btn.btn-hit-touch { position: relative; }
  .btn.btn-hit-touch::before {
    content: '';
    position: absolute;   // % of the padding box, so the 1 px border is inside the 44
    inset-block: min(0px, calc((100% - 44px) / 2));   // CSS px, not the rem token (review r1, F-1)
    inset-inline: min(0px, calc((100% - 44px) / 2));
  }
}
```
No CSS hook, no change to pipeline or chat API. Default rendering unchanged: without the input there is no class, no `position` and no `::before` on `.btn` (pinned by a spec, AC-12); the 212 button baseline shots must stay identical.

## 3. Anatomy and layout

### 3.1 hitArea (360 px; from 1024 px the area is the visual box)

```
  sm 35.5 high                    icon-only sm 30 × 30         two sm in a column, gap 8
  ┌ ─ ─ ─ ─ ─ ─ ─ ─ ┐ ↑4.25        ┌ ─ ─ ─ ─ ┐ ↑7              ┌ ─ ─ ─ ─ ┐ hit 44
  ╭─────────────────╮              ╎ ╭─────╮ ╎                 ╭─────────╮ 35.5
  │   Open task     │ 35.5         ╎ │  ✎  │ ╎ 44              ╰─────────╯ ┄ overlap 0.5 (later wins)
  ╰─────────────────╯              ╎ ╰─────╯ ╎                 ╭─────────╮
  └ ─ ─ ─ ─ ─ ─ ─ ─ ┘ ↓4.25        └ ─ ─ ─ ─ ┘ ←7 7→           ╰─────────╯
```

| Case (gap 8) | Visual | Hit | Overlap with neighbour |
|---|---|---|---|
| sm / md side by side, labels ≥ 44 px wide | 35.5 / 42 high | 44 high, own width | 0 |
| sm stacked / md stacked | 35.5 / 42 | 44 | 0.5 / 0 |
| xs side by side (25 high, label ≥ 44) | 25 | 44 high | 0 across, 11 stacked |
| icon-only sm / md in a row | 30 / 36 | 44 × 44 | 6 / 0 |
| lg | 48.5 | = visual | 0 |

Prototype (`hit-p1.log`, 360): sm reach above/below 5 / 4, icon-only md 4.75 / 3.75 / 4.75 / 3–3.75 (0.25-px probe, sub-pixel bias up to 0.75); 1280: every reach ≤ 0.75 = none.

### 3.2 Pipeline (horizontal; md column at 360 = (328 − 4·8) / 5 = 59.2 px, text box 47.2 after the 12 px padding)

New rule after `&--horizontal` (both sizes): `.lc-pipeline--horizontal .lc-pipeline__label, .lc-pipeline--horizontal .lc-pipeline__caption { overflow-wrap: anywhere; hyphens: auto; }`. A label then ends ≥ 12 + gap before the next one (md 20, sm 16). The progress rule stays (its spec regex). The vertical orientation is unchanged.

| Story at 360 (labels) | Gap before | Gap after rule + new labels |
|---|---|---|
| *All Statuses* (Done · Now · Late · Error · Next, widest 35.2) | 2.0 | ≥ 20, one line each |
| *Horizontal* (Visit · Plan · Offer · Build · Care, widest 35.1) | 2.7 | ≥ 20, one line |
| *Compact* sm (same labels) | 10.1 | ≥ 16 |
| *Progress*, *Progress DE* | 33.8 / 35.3 | unchanged, identical |

### 3.3 Chat scroll end

`.lc-chat__thread { min-height: auto }` (replaces `0`, comment why). Overflowing history at its end: `[16 top][turns][16 = --lc-chat-messages-pad-block]`; hook `0px` → last turn flush. Short history: the thread still grows (`flex: 1 1 auto`), the first turn's `margin-top: auto` keeps the bottom anchor. Ring, tab stop, `isolation` and `z-index: -1` untouched.

### 3.4 Demo app

**Files** (outside the package; `apps/demo/node_modules` is git-ignored):

| Path | Content |
|---|---|
| `apps/demo/project.json` | Nx project `demo`: `build` (link + Angular build, production, `outputMode: static`, `baseHref: /demo/`, output `dist/demo`), `guard` (AC-28), `serve` (dev) |
| `apps/demo/tsconfig.json` | standalone copy of the compat template's (strict, `strictTemplates`); does **not** extend `tsconfig.base.json` (its `paths` point at the source) |
| `apps/demo/scripts/link-kit.mjs` | links `apps/demo/node_modules/@lifecorner/angular-ui-kit` → `dist/libs/angular-ui-kit`; fails when the build is missing or its version ≠ `libs/angular-ui-kit/package.json` |
| `apps/demo/scripts/guard.mjs` | reads `dist/storybook/angular-ui-kit/index.json` and `manifests/components.json` (run the generator first), `coverage.ts` and the page templates |
| `apps/demo/public/sample/` | the sample logo, figure and portrait, copied from `.storybook/sample/` |
| `apps/demo/src/styles.scss` | `@use '@lifecorner/angular-ui-kit/styles'` plus demo layout (no `::ng-deep`, `!important`, `.lc-*`) |
| `apps/demo/src/app/data/sample.ts` | Farnholm data, EN and DE, from `sample-data.mdx` (people, customers, projects, tasks, invoices, tickets) |
| `apps/demo/src/app/i18n/` | `LangService` (signal `'en' \| 'de'`), `en.ts`, `de.ts` (typed dictionaries) |
| `apps/demo/src/app/coverage.ts` | per manifest component: selector, pages, docs story ID; `EXCLUDED` with one reason each |
| `apps/demo/src/app/{shell,pages}/` | public shell, app shell; pages start, overview, projects, project-detail, settings, components, not-found |
| root `package.json` | devDependencies `@angular/ssr`, `@angular/platform-server` `^22.2.2` (list in `build.md`) |

**Routes** (prerendered in English; each with its own `<title>` "‹page› · Farnholm Workspace"):

| Path | h1 EN / DE | Shell | Components (AC-27 required in bold) |
|---|---|---|---|
| `/demo/` | Everything that keeps your projects running. / Alles, was eure Projekte am Laufen hält. | public | **hero** (picture in device-frame), **features** (section, card ×6 with icon, badge "New"), callout, avatar-group, rating, accordion (FAQ), email-input + a[lcButton] CTA "Request early access" (`shortLabel` "Join early"), modal with provider-button (sign-in), typography, divider, spacer, container, stack, **footer** |
| `/demo/overview` | Hello, Marlene / Hallo, Marlene | app | page-header, alert (RE-2026-0408 overdue), **next-step-card** ×2, **stat-trend** ×4 with sparkline, date-range-picker, toggle-group (week/month/year), **charts**: line, area, bar, stacked-bar, donut, pie, funnel, radar, scatter, heatmap, gauge, progress-ring; month-grid, calendar, state-strip + status-dot, list (activity), tooltip, popover, skeleton (`@defer` placeholder) |
| `/demo/projects` | Projects / Projekte | app | page-header + split-button "New project", **filter-bar**, chip, search-input, toolbar, **table** (money, progress-bar, badge, avatar, menu row actions), **pagination**, **kanban-board** (12 tasks, 4 columns), empty-state, drawer (filters below 1024), modal with stepper (new project) |
| `/demo/projects/:slug` ×5 | project name | app + aside | breadcrumbs, page-header, pipeline (Visit · Plan · Offer · Build · Care), steps, stage-list, **tabs**: Overview (**description-list**, markdown, gauge, waterfall-chart), Plan (gantt-chart, dependency-viewer), Files (**file-upload**, tree-view, split-pane + document-viewer, gallery, diff-viewer), Activity (**timeline**, log-viewer: irrigation controller), Team (list, avatar); note, copy-field; aside: **chat** (`asideFill`, choice-prompt, footer actions `hitArea="touch"`) |
| `/demo/settings` | Settings / Einstellungen | app | field-group, input, email-input, textarea, select, combobox, radio-group, checkbox-group, **switch**, slider, number-input, tag-input, color-picker, **datepicker**, password-input, verification-code-input (in a **modal**), rich-text-editor, disclosure, **confirm-dialog** (leave workspace), toast + toast-outlet |
| `/demo/components` | Components in this demo / Komponenten in dieser Demo | public | search-input, list grouped by category (section headings): name → docs link `/?path=/docs/<id>`, "on: ‹pages›" links; code-block (install line); empty-state for no match |
| not found | Page not found / Seite nicht gefunden | public | error-display, a[lcButton] "Back to the start page" |

Slugs: `morgenbucht-roof-garden`, `ostkai-courtyard`, `talbrueck-reading-garden`, `halmgrund-green-roof`, `rotkessel-terrace`. Signed-in user Marlene Lindqvist. Shell components: header (title `titleTag="p"`, sample logo via `logoSrc`, theme button, language button, notification-center, user menu), command-palette (search), sidenav (≥ 1024: Overview, Projects, Settings; footer link Components), bottom-nav (< 1024, same 3 items), app-shell, app-page, icon (`provideLcIcons`). **Excluded (3):** `lc-logo`, `lc-character` (the kit's own brand; the sample app shows its own logo), `lc-sidenav-placeholder` (a stand-in while a lazy nav loads; the demo prerenders its nav). Coverage ≈ 97 %.

**Shell, 360 px** (header sm 56, app-page padding 24/24/16, content 312; floating bottom nav 328 × 74 at 16 from the bottom; values measured in 045/085):
```
┌────────────────────────── 360 ─┐
│[logo] Farnholm Workspace  ⌕ ! ◐ DE (M)│ 56  header, targets 44 (hitArea on sm/md)
├────────────────────────────────┤
│ 24 │ Home › Projects             │      breadcrumbs (detail only)
│    │ H1 Halmgrund green roof     │      page-header, actions wrap below
│    │ ●─●─●─◐─○ Visit…Care         │      pipeline, labels one line
│    │ [Overview|Plan|Files|…] →    │      tabs scroll inside their row
│    │ content 312                  │      aside chat stacks below main
│    ╰──────────────────────────╮  │
│ ┌─ Overview  Projects  Settings ┐ │ 74  bottom-nav, 16 from the edge
└────────────────────────────────┘
```
**From 1024 px; 1280 shown, 1920 in brackets** (full-height sidenav 240; main x 240 pad 56; with aside: content 568 + aside 360 at x 920 [1920: 880 + 460 at x 1460]):
```
┌ sidenav 240 ┬──────────── header ────────────────────────────────────┐
│ Farnholm    │ ⌕ Search (Ctrl K)                   !  ◐  Deutsch  (M) │
│ ▣ Overview  ├────────────────── main ─────────────┬─ aside 360 ───────┤
│ ▣ Projects  │ 56 │ H1 + actions        content 568 │ chat, asideFill   │
│ ▣ Settings  │    │ pipeline · tabs · panels       │ answer + footer   │
│ Components  │    │                                 │ composer          │
└─────────────┴────┴─────────────────────────────────┴───────────────────┘
```

| Element | Value |
|---|---|
| Overview grid | 1 column at 360; 2 columns from 768 (gap `--spacing-6` 24); stat-trends 2 × 2 at 360, 4 in a row from 1024 |
| Feature cards (start) | 1 / 2 / 3 columns at 360 / 768 / 1280, gap 24 |
| Kanban at 360 | the board's own horizontal scroll region; the page never scrolls sideways |
| Language button | `lc-button variant="ghost" size="sm" hitArea="touch"`, label is the *other* language ("Deutsch" / "English", `lang` set), `shortLabel` "DE"/"EN" below 768, `ariaLabel` "Auf Deutsch anzeigen, DE" / "Show in English, EN" |
| Theme | header theme button (kit `ThemeService`, default system) |

**DE/EN:** `?lang=de` wins, then `localStorage` `lc-demo-lang`, else `en`. The stored language is applied in `afterNextRender` (after hydration; earlier would be a hydration mismatch and a console error, AC-35). Switching sets `<html lang>`, the titles, the dictionaries and every kit `locale` (`en-GB` / `de-DE`: dates 18/12/2026 / 18.12.2026, amounts €84,000.00 / 84.000,00 €). No reload, no route change.

**Not found and paths:** `RenderMode.Prerender` for every route, `getPrerenderParams` for the slugs; a `not-found` route prerendered to `/demo/not-found/index.html`. CloudFront (§10) and `story-shots --demo` map `/demo/<route>[/]` to `<route>/index.html` and every other extensionless `/demo/…` path to the not-found page with status 404.

**Shots (AC-37):** `story-shots.mjs --demo --routes=/,/overview,… [--langs=en,de] [--widths] [--themes] [--measure] [--axe] [--full] [--net] [--out] [--compare]` serves `dist/demo/browser` under `/demo/` with that mapping, sets the theme by emulating `prefers-color-scheme`, the language by `?lang=`; `--net` adds per shot the foreign-origin requests, 4xx/5xx responses and console errors. Files `demo-<route-slug>--<w>-<theme>-<lang>.png` (`/` → `start`). Refuses a demo build older than `apps/demo/src` or `dist/libs/angular-ui-kit`. Existing permission line covers it.

## 4. States

| Part | States |
|---|---|
| hitArea | hover, active and the `disabledReason` tooltip also on the extension (the `::before` hit-tests as the button); focus ring stays on the visual box (outline of the border box); disabled/loading: clicks ignored as before; long German label: the extension follows the wrapped height (no extension once ≥ 44); 200 % text: sm grows past 44, extension 0 |
| Pipeline | long German word: hyphenated inside its column (DE); long EN word: breaks without a hyphen; many steps: columns narrow, words break, nothing overlaps; ≥ 768 px unchanged |
| Chat | overflowing, streaming, typing row, status turn: 16 px below the last item at the end; empty and short: unchanged |
| Demo | loading: `@defer` skeletons on the overview charts; empty: projects filter without match (empty-state, "No projects match these filters" / "Keine Projekte passen zu diesen Filtern"); error: not-found page; file upload lists files only; long names: the "Extreme lengths" rows of the sample page in the table (customer column) and in one kanban card |

## 5. Theming

No new colour token and no new colour pair: the hit area paints nothing (also in forced colours), the pipeline and chat change only geometry, the demo uses kit components and the semantic tokens of both themes only. Story aid `showHitArea`: a 1 px dashed outline in `--color-field-border` on the `::before` (4.83:1 light, 7.31:1 dark against the background, measured in 087), off by default.

## 6. Accessibility

| Part | Rule |
|---|---|
| hitArea | no new element, tab stop or name; 44 × 44 below 1024 (WCAG 2.5.5 AAA, 2.5.8 AA already met); JSDoc names the clipping and overlap rules |
| Pipeline | labels keep their DOM and spoken text; no reflow loss at 320 |
| Demo | one `<h1>` and one `<main id="main">` per route (`lc-app-page` / public shell); header title `titleTag="p"`; skip link first in each shell. With base `/demo/`, `href="#main"` resolves to `/demo/#main` and navigates to the start page, so the link's `href` is the current URL + `#main` and its click focuses `#main` (`preventDefault`); after each route change (not the first) focus moves to `#main` (`tabindex="-1"` set by the app if the kit has none: report as a gap). Dialogs: kit modal, confirm-dialog, drawer trap and return focus. Chat: kit live region announces scripted answers. Language button `lang` on the target-language label; `<html lang>` follows. Forced colours and reduced motion: kit behaviour, checked per route |

## 7. Texts

| Key / where | EN | DE |
|---|---|---|
| Skip link | Skip to content | Zum Inhalt springen |
| Nav | Overview · Projects · Settings · Components | Übersicht · Projekte · Einstellungen · Komponenten |
| Language button | Deutsch (short DE) | English (short EN) |
| Start CTA | Request early access (Join early) | Frühzugang anfragen (Frühzugang) |
| Demo notice (footer) | A demo of the LifeCorner Design System with a fictional company. | Eine Demo des LifeCorner Design Systems mit einer erfundenen Firma. |
| Chat footer story / demo | Open task · Show in plan | Aufgabe öffnen · Im Plan zeigen |
| Not found | Page not found · Back to the start page | Seite nicht gefunden · Zur Startseite |

Every other demo string comes from `sample-data.mdx`; a missing one is added there first (rules of that page). Built-in kit strings follow through the components' `locale`/label inputs. Check at 360 in DE: "Einstellungen" in the bottom nav (3 items, 109 px each), the German h1s, "Frühzugang" short label.

## 8. Stories

| Story | Expected ID | Args | Shows |
|---|---|---|---|
| Hit Area Touch | `components-button--hit-area-touch` | `hitArea: 'touch'` (radio visual/touch), `showHitArea: false` | rows in a 328 column, gap 8: two sm ("Open task", "Assign"), two md ("Save", "Cancel"), two sm stacked ("Approve plan", "Request changes"), two xs ("Reply", "Forward"), icon-only sm and md (edit, delete, share; `ariaLabel` "Edit task" …); description gives the overlap rule |
| Hit Area Touch | `components-button-link--hit-area-touch` | same | `a[lcButton]` sm "Projects", md "Invoices", icon-only sm link |
| Message Footer Touch DE | `components-chat--message-footer-touch-de` | — | DE chat, 360: Marlene asks „Ist der Kran für Halmgrund gebucht?“; answer: „Noch nicht: Die Aufgabe „Kran für Montag buchen“ ist offen und liegt bei Jonas Weber. Vorher nimmt Emil Sandoval die Abdichtung ab.“; footer: outline sm „Aufgabe öffnen“, ghost sm „Im Plan zeigen“, both `hitArea="touch"`; fixed `new Date(2026, 11, 10, 9, 15)` |
| Long Labels DE | `components-pipeline--long-labels-de` | `lang="de"`, md | Bestandsaufnahme · Pflanzplanung · Angebot · Bewässerung · Pflegevertrag (complete, complete, current, pending, pending), caption on step 3 „Wartet auf Antwort“: hyphenated breaks inside the columns at 360, one line at 1280 |
| *Horizontal*, *Vertical*, *Compact* (changed) | existing IDs | `steps` → Visit "12 Oct" · Plan "2 Nov" · Offer "Signed" · Build "Week 3 of 6" (current) · Care "Reply due" (warning) | sample flow that fits at 320 (widest label 35.1 px) |
| *All Statuses* (changed) | existing ID | labels Done · Now · Late · Error · Next | statuses in order; description names them |

**Demo:** hitArea on the aside chat's footer actions and on every sm/md button of the shell and pages below 1024; pipeline on the project detail; the chat fix in the aside chat; coverage rows for all three.

## 9. Verification

| AC | How | Expected |
|---|---|---|
| 1, 2 | `tmp/089/pipe-base.js` (Range per label) on the 7 pipeline stories at 320/360; `--compare` baseline at 768/1024/1280 L/D; spec regex on compiled SCSS | gaps ≥ 20 md / ≥ 16 sm or other line; *Progress*, *Progress DE* identical everywhere; *Horizontal*, *Vertical*, *Compact*, *All Statuses* differ (new labels, named here) |
| 3, 4 | `tmp/089/chat.js` | *Default* 360 597/345 rest 0, last turn 15.8 above; *Streaming* 697 / 535 (1280); *Message Status* 443 / 382; *Stop Active DE* 386 at 360, at 1280 not overflowing (358/358) and identical; hook `0px` → last turn 0 above. Shots: the 29 overflowing story × width pairs of `tmp/089/chat-of.log` differ (16 px, each scrolled to its end at load), all others identical; `chat.follow-resize.spec` 8/8 unchanged |
| 5 | shots 360 L/D + `--forced-colors` of *History Region DE* after Tab | ring inset 2 px, thread under it, as baseline |
| 6, 14 | spec, manifest test, `--axe` on the 4 new stories L/D | input, type, JSDoc as §2; 0 violations |
| 7 | `--measure`: `getComputedStyle(btn, '::before')` height/width and hit probes at sm ±4 px, md ±0.5 px (its extension is exactly 1.0 px, so a 1 px probe sits on the boundary) | `::before` ≥ 44 × 44, centred (equal insets) |
| 8 | rect list with and without the class (`tmp/089/hit.js`); shot with the class removed by a measure vs plain | identical rects; byte-identical shots |
| 9, 10 | `--measure` on *Hit Area Touch* at 360/1024/1280 | overlaps per §3.1 table; 1024/1280 reach ≤ 0.75 (none); lg 0 |
| 11, 12 | specs of both components; `--compare` against the 212 baseline shots | row/inline/flush: no class; all identical |
| 13 | `--measure` on the chat story at 360 | both actions 44 high hit box, footer row height equal with the class removed |
| 15 | `probe-364.ts` in the compat template, `EXPECT_IN_HTML` `class="[^"]*\bbtn-hit-touch\b` for `<button>` and `<a>` | pass in `check-angular-majors.mjs --only=22` |
| 16–22, 24 | synth test (§10) and the release step's `curl` lines | as spec |
| 23, 40, 43 | `git grep`, lint | as spec |
| 25, 26, 29, 36, 39 | `git grep` over `apps/demo`, renamed-input trial, guard, size in `build.md` | as spec |
| 27, 28, 32 | guard (selectors per template, coverage ≥ 90 %, story IDs in `index.json`), grep of `dist/demo/browser/**/index.html` | as §3.4 tables |
| 30, 31, 34, 35 | `story-shots --demo` on 10 paths (6 routes, 3 more slugs, one unknown path) at 360/1024/1280/1920 L/D EN, DE at 360; `--axe`, `--net`, `scrollWidth ≤ clientWidth`, targets < 44 px below 1024 listed | none |
| 33 | keyboard walk per page, written into `review.md` | skip link, focus to main, dialogs return focus |
| 37, 38 | one `--demo` run recorded in `review.md`; agent files and templates per §10 | — |
| 41, 42 | `git grep` on the named story lines; CHANGELOG 3.16.0 | as spec |

## 10. Infrastructure and pipeline step (for the developer)

| Topic | Design |
|---|---|
| Certificate | New stack `LifeCockpitDocsCertificate` in us-east-1 (`crossRegionReferences: true`), `Certificate` for `design.lifecorner.de` with `CertificateValidation.fromDns(zone)`; handed to the docs stack (also `crossRegionReferences: true`), as in `finance-intelligence/apps/website/infra/lib/{certificate-stack,app}.ts`. Needs the account bootstrapped in us-east-1 and the deploy role allowed there (owner check). `deploy-docs.yml` deploys both stacks |
| Zone (changed 2026-12-21 17:05) | The deploy finds the public Route 53 zone `lifecorner.de` in the docs account by its name; nobody supplies an ID. Without exactly one zone it fails before anything is deployed. The way and the reason: `build.md` → *Docs deploy: the zone*. Replaces the repository variable of the first design, which the owner would have had to set by hand |
| Distributions | `DocsDistribution` (old host) keeps alias, certificate, construct and logical IDs; a viewer-request function answers 301 to `https://design.lifecorner.de` + path + query for everything except `/mcp`. New distribution for `design.lifecorner.de`: same bucket and MCP origin, `/mcp` behaviour, `ARecord` in the lifecorner zone, a viewer-request function for `/demo/` (route → `index.html`, unknown → not-found) and a viewer-response function that sets 404 on the not-found page; no global 404 → `/index.html` (it would serve Storybook under `/demo/`). `STORYBOOK_URL` = `https://design.lifecorner.de` |
| Workflows | `ci.yml`: job `demo` (npm ci, library build, `demo:build`, grep of prerendered markup); `build-and-test` after Storybook: manifest generator + `demo:guard`. `deploy-docs.yml`: library build, `demo:build`, Storybook sync `--exclude "demo/*"`, demo sync to `demo/` with `--delete`, invalidation `/*` |
| Release checks (no new permission) | `curl -fsS https://design.lifecorner.de/index.json`; `curl -fsS https://design.lifecorner.de/demo/ -o /dev/null -w '%{http_code}'`; `curl -fsS https://design.life-cockpit.de/index.json -o /dev/null -w '%{http_code} %{redirect_url}'` (301 + new URL); MCP `curl -fsS https://design.lifecorner.de/mcp -X POST -H … -d …` on both hosts. Options after the URL, so the existing rules match |
| `.claude/settings.json` (owner, not agents) | add `Bash(npx nx run demo:build *)`, `Bash(npx nx run demo:guard *)`, `Bash(npx nx run demo:serve *)`; the curl rule for the new host is in (dispatcher, 22:37) |
| `ui-ux-designer.md` | design, after item 8: "**Demo:** for a new component or a variant a page reader sees, name its place in the demo (page, section, sample content, coverage row in `apps/demo/src/app/coverage.ts`), or `Demo: none` with the reason." Review, item 3: "shoot the demo routes design §8 names with `story-shots.mjs --demo` at 360 and 1280." |
| `web-developer.md` | checklist: "Place what design §8 *Demo* names into `apps/demo` and its coverage row (sample content only; a kit gap goes to the inbox, never into demo CSS)." Gates: "7. `npx nx run demo:build`, and after build-storybook and the manifest generator `npx nx run demo:guard`, when the public API, the demo or its coverage changed." |
| `release-manager.md` | gates: the two demo targets; step 7: the curl lines above (new host, `/demo/`, old-host 301, `/mcp` on both) |
| Templates | `design.md` §8: line `**Demo:** <route, section, coverage row> \| none (reason)`; `build.md`: line `**Demo:** <files; demo:build and demo:guard result> \| not affected`; `release.md`: docs URL → `design.lifecorner.de` |

## Assumptions

- `hitArea` values `'visual'` (default) and `'touch'`; no third value and no CSS hook until a request needs them.
- The pipeline's EN stories change labels; consumers with words wider than their column now see them break inside the column instead of overlapping (changelog *Fixed*, with the measured 320/360 gaps).
- The zone is looked up by name (§10, changed 2026-12-21 17:05); the certificate comes from a us-east-1 stack, never by hand.
- AC-34 (DE/EN) stays the cut line from the spec.

## Changes after review round 1 (2026-12-21)

- §2 CSS: the hit layer uses `44px`, not `var(--size-min-touch-*, 2.75rem)`. The rem token made it 88 px at 200 % text, against §4 ("extension 0"); alert (054) and select (057) use CSS px for the same reason. My error (build.md Deviation 5).
- §3.4 shell: `navPlacement="below-header"` (the kit default). `full-height` needs the header's `showLogo` off, which leaves phones without a brand (build.md Deviation 1). The header search is icon-only at every width, named "Search (Ctrl K)" with a tooltip (Deviation 2).
- Kit fixes the demo surfaced (owner 2026-12-21 00:04, "Alles in 3.64"): the specification is `review.md` → round 1 → *Kit fixes for 3.64* (F-1, C-1…C-5, T-1…T-16, E-1, G-1…G-3), with values for both themes and the round 2 checks.

## Changes after review round 2 (2026-12-21)

- My round 1 fixes needed corrections: T-12 made ten rating stars wider than a phone (R-1), T-5 let wrapped breadcrumb rows cover each other's links (R-2), C-2 left 1 px between stripe and chip text (V-1), T-13 left an orphan swatch (V-5), T-14 pushed the help text 9 px away from its label (V-2). C-2's tint lies over `--color-surface` (build.md Deviation 1).
- New optional API: `lc-document-viewer` `regionLabel` (`string | undefined`, default `undefined` = file name) and `lc-rating` `starAriaLabel` (`'{value} of {max} stars'`). New story `data-display-document-viewer--content-region-de`.
- §7 stands: in German the kit's built-in strings follow through the label inputs; the build missed most of them and round 1 didn't check (L-1).
- Both `lc-document-viewer` findings are in 3.64 (owner 2026-12-21 01:26). The specification is `review.md` → round 2, with the round 3 checks.

## Changes after review round 3 (2026-12-21)

- New optional API, each unset as before (exact JSDoc, German texts and stories: `review.md` → round 3, list A):

| Component | Input | Type | Default |
|---|---|---|---|
| `lc-stat-trend` | `sparklineAriaLabel` | `string` | `''` (generated English summary) |
| `lc-date-range-picker` | `selectStartLabel`, `selectEndLabel` | `string` | `'Select start date'`, `'Select end date'` |
| `lc-notification-center` | `searchAriaLabel` | `string` | `'Search'` |
| `lc-rich-text-editor` | `linkPromptLabel` | `string` | `'Enter URL:'` |
| `lc-rich-text-editor` | `insertTexts` | `Partial<Record<ToolbarAction, string>>` | `{}` (English sample texts) |
| `lc-rating` | `locale` | `string` | `''` (`4.5`) |

- New story `form-date-range-picker--labels-de`.
- Below 1024 px: search × and combobox × (md) 44 × 44, date-range panel with 44 px days (A-7…A-9). Overlooked in rounds 1 and 2.
- §3.4: the *New project* stepper is vertical and the copy field stacked (A-10, A-11). The horizontal stepper's overlap at 360 px is an older kit fault (list B, B-1), for the owner.

## Changes after review round 4 (2026-12-21)

- `lc-date-range-picker` panel below 1024 px: it stays 8 px inside the box that clips or scrolls it (a dialog's body, a drawer), else inside the page, and gets narrower there, at least 280 px. The A-9 shift knew only the page (design error); code and values: `review.md` → round 4, A-14.
- Below 1024 px also 44 px: the × of `lc-date-range-picker` (hit layer) and the suggestions of `lc-tag-input` (rows). Overlooked in rounds 1 to 3 (A-12, A-13).
- Gallery filters: rows 8 px apart share 1 px of their layers (AC-9); no wider gap.
