# Spec 088: Neutral sample content across the kit's public texts

- **Status:** ready
- **Type:** docs only (new docs page `sample-data.mdx`; rewrite of stories, docs, JSDoc and comments, shipped style comments, READMEs, CHANGELOG; one guard spec). No component, input, token or style change.
- **Affected:** all of `libs/angular-ui-kit/src/lib/**/*.stories.ts` (77 of 127 story files), `src/docs/*.mdx` and `src/docs/*.stories.ts`, comments in non-spec `src/lib/**/*.ts` and `src/index.ts` (53 files), `src/styles/**/*.scss` (shipped as source), `README.md`, `libs/angular-ui-kit/README.md`, `src/assets/README.md` (shipped), `CHANGELOG.md`, new `src/docs/sample-data.mdx`, new guard spec next to `entries.spec.ts`; `.storybook/main.ts` only if a story-only asset folder is needed (AC-6).
- **Semver impact:** patch (3.63.1). JSDoc and README text change in the package, but no input, default, selector, token or rendered output changes (AC-15). Story IDs stay (AC-8).
- **Backlog:** `requests/BACKLOG.md` has no open rows, so nothing is folded in. The 087 follow-up stays in the inbox; it writes its stories with the names from the new page.

## Need

The owner's decision of 2026-12-20 (`CLAUDE.md` → *Neutral examples*, commit 9afa40a): the kit serves any product, but its public texts show the owner's apps. Seen by a reader of design.life-cockpit.de, by an agent through the MCP (`get_component`, `get_changelog`) and by a developer in the typings. Measured on 3.63.0 (outside `logo/`, `character/`, `character-svg/`; kit-own names such as `@lifecorner/angular-ui-kit` stripped):

| Area | Lines naming a consumer, its cast or its flows (files) | Lines with provenance: gap IDs, request or AC numbers, consumer rows (files) |
|---|---|---|
| Stories | 889 (77) | 1,090 (90) |
| Docs (`.mdx`) | 6 (4) | 3 (2) |
| Comments in non-spec `.ts` | 215 (53) | 451 (112) |
| `src/styles/*.scss` | 18 (7) | 61 (9) |
| READMEs (3) | 8 (3) | 2 (2) |
| CHANGELOG (155 versions) | 210 | 460 |

This is more than the owner's "about 350 lines": the owner counted lines naming a consumer directly. It also includes a third consumer, **usm-x** (`usm-x row 28`: 28 template-comment lines, 29 lines in the `sidenav` source, 48 changelog lines), which the owner's list does not name; the rule ("never name a consuming project") covers it. What the owner's own cast and flows are: life-os, Finligance/finance-intelligence, LC Factory; the household cast (Johanna Apfelbaum, Johanna Müller, Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau, Tom Ek, Lena Brandt, the Miller household); bank accounts, statement import, waitlist, household sharing; Edu and the LifeCorner logo as sample content in the stories of `header`, `sidenav`, `avatar`, `hero`, `app-shell`, `area-map`, `device-frame-notes`, `horizon`; the life-os German navigation and its *Today* page.

## What the kit has today

- No shared sample data. Each story invents its own; much of it is the owner's apps. Generic placeholders exist next to it (`acme`: 80 lines in JSDoc and stories, Alice Johnson, Bob Smith, Jane/John Doe, Alex Example, Sarah Connor).
- `--color-member-1…6` and `member-colors.stories.ts` (the token names stay; only their household wording changes). `lc-avatar-group` and `lc-avatar` take initials and a member colour.
- `lc-logo` and `lc-character` with their own stories, defaults and assets: the kit's brand. `lc-header` and `lc-sidenav` draw the built-in logo when no `logoSrc` is given, so every header and sidenav story shows it today.
- The rule is in `CLAUDE.md` and in the agent files; no check enforces it, which is why this request adds one (AC-20).
- Nothing in the kit covers it, so there is no *Resolution*.

## Scope

- **In:** the files in *Affected*; the sample company; the rewrite rules; a story-only neutral logo and figure; the guard spec.
- **Not in (non-goals):** the kit's brand: the package name, the domain, "LifeCorner Design System" as the kit's name, `lc-logo`/`lc-character` with their stories, specs and assets, `character-svg`, the Storybook brand in `.storybook/manager*`, and the kit's former names in the CHANGELOG (`@life-cockpit/angular-ui-kit`, `life-cockpit-*` files, "Life Cockpit Angular UI Kit" in 3.3.0 and the oldest entries). `requests/`, commit messages, tags. Spec files (except an assertion on a changed text), comments in `*.component.html` and `*.component.scss` (compiled away, not shipped), `tools/`, `scripts/`, `.github/`, `.claude/`, `CLAUDE.md`. A demo site (`demo.design…`): a later request, which can take its content from the new page. The untracked `lc-factory-pitch.html` in the repository root is not part of the kit: don't edit or stage it. No rename of a story, export or `title`. No new component, token or global class.
- **Cut line (only with the owner's go):** if the design finds one build too big, the cut is between AC-1…AC-8 (page, names, flows, logo, IDs) and AC-9…AC-14 (provenance, CHANGELOG, READMEs). The guard (AC-20) then runs the first half only.

## Patterns used below

The designer fixes the final regexes and the allowlist in `design.md` after a dry run on 3.63.0; false positives go to the allowlist with a reason. Scope S = all *Affected* files except the non-goals.

| ID | Starting pattern (ERE) | Allowed hits |
|---|---|---|
| N1 | `life-os\|life os\|LifeOS\|Finligance\|finligence\|finance-intelligence\|Finance Intelligence\|LC Factory\|lc-factory\|usm-x` | none |
| N2 | the cast the design replaces, at 3.63.0: `Johanna\|Apfelbaum\|Tom Ek\|Lena Brandt\|Lena Morgen\|Miller\|Müller\|Kieselbacher\|Morgentau\|Wohngemeinschaft` | none |
| N3 | `LifeCorner\|\bEdu\b\|lifecorner-[a-z-]+\.svg`, and `<lc-logo`, `<lc-character` in stories | the kit's brand files; README rows and the `getting-started.mdx` paragraph for `lc-logo`/`lc-character`; "LifeCorner Design System"; `lc-character` named as an example of a figure |
| N4 | `IBAN\|Kontoauszug\|Kontoauszüge\|[Bb]ank statement\|[Ss]tatement import\|waitlist\|Warteliste\|Haushalt\|[Hh]ousehold` | none |
| N5 | `life-cockpit` | `design.life-cockpit.de`; the former names (see non-goals) |
| P | `\b(LK\|SI\|ST\|BA\|AS\|HV\|WP\|OP\|KG\|DS)-[0-9A-Z]+\b\|\bG-[A-Z]*[0-9]+\b\|\bF-[0-9]+\b\|\bD-[0-9]+\b\|\bT0[0-9]{2}\b\|\bAC-[0-9]+\|ADR-[0-9]+\|[Rr]equest 0[0-9]{2}\|\b0[5-9][0-9]-[nsm][0-9]+\b\|Gap IDs?\|[Gg]ap G\|\brow [0-9]+\|-prove\b\|designsprache\|kit-gap` | none |

## Acceptance criteria

| ID | Criterion (observable) | Verified by |
|---|---|---|
| AC-1 | `src/docs/sample-data.mdx` exists with a `<Meta title>` the designer fixes, a deliberate place in `storySort` (`preview.ts`), and no `!manifest` tag (the MCP serves it). At 360 and 1280 px, light and dark, no horizontal overflow (`scrollWidth <= innerWidth`); tables scroll or wrap. | `build-storybook`, `story-shots --measure` on the page; `components.json` lists it |
| AC-2 | The page defines one fictional company with fixed names, **German and English** for every text: the company (name, one-line description, product); at least 8 people (full name, initials, role, one of `member-1…6`; two share a colour); 6 customers; 5 projects; 12 tasks with statuses; 8 invoices (number, amount, date, status); 8 support tickets (ID, title, priority, status); the five app destinations; the fixed reference date and currency; and the extreme-length fixtures of AC-18. Generic business figures (budget, revenue) may stay if they fit the company. | reading the built page; counts per entity |
| AC-3 | The page names no consumer and no real company, product or person (N1–N5: 0 hits); it tells a contributor to take names from it and to add a new one there first. The designer records in `design.md` how the company and customer names were checked as invented (a web search, or "no network"). | grep; `design.md` |
| AC-4 | N1, N2, N4 and N5: 0 hits in scope S. Where a story named a consumer's page or flow (Today, statement import, waitlist, the Edu guide, private finances), it shows the sample company's equivalent (dashboard, file import, invitation or early-access list, a hint card, projects and invoices). | grep over S; `design.md` mapping table (about 40–60 rows: old theme → new, DE and EN) |
| AC-5 | N3: no story outside `logo/` and `character/` renders `lc-logo`, `lc-character`, `/assets/lifecorner-*` or says Edu or LifeCorner (at 3.63.0 18 story files: 8 render the logo, Edu or a `lifecorner-*` file: `header`, `sidenav`, `avatar`, `hero`, `app-shell`, `area-map`, `device-frame-notes`, `horizon`; 10 only say "LifeCorner": `accordion`, `breadcrumbs`, `button`, `code-block`, `device-frame`, `disclosure`, `document-viewer`, `footer`, `page-header`, `section`). A header and a sidenav story shows the built-in logo nowhere: each passes a story-only neutral logo (with its width and height inputs) or hides the logo. The horizon figure is a neutral decorative figure. Other non-story hits stay only in the N3 allowlist. | grep; stories rendered at 360 and 1280 px |
| AC-6 | The neutral logo and figure do not ship: `npm pack --dry-run --json` on `dist/libs/angular-ui-kit` lists exactly the 3.63.0 files; `ng-package.json` assets are unchanged. A story-only inline data URI, or a static folder outside `src/assets` added to `staticDirs`, is allowed. | file-list diff against the list taken before the first edit |
| AC-7 | Theme leftovers go too: every hit of a private-life review list (`Versicherung\|insurance\|Miete\|rent\|Steuer\|tax\|Nebenkosten\|Familie\|family\|Kinder\|Kita\|Arzt\|Girokonto\|Sparkonto\|bank account`, extended by the designer) in a changed file is a fact of the sample company that stands on the page, or a generic business term. Each sample entity used in 2 or more story files stands on the page. | review-list grep; `review.md` |
| AC-8 | Story IDs do not change: the sorted ID list of the new `index.json` equals the one taken from the 3.63.0 build before the first edit, plus the sample-data docs entry. A story's `title` and export name stay; a display `name` may change (`TodayDesktop` stays `TodayDesktop`). | `index.json` diff |
| AC-9 | P: 0 hits in scope S. Where a text says where a feature comes from, it says `since X.Y` (one form, fixed in `design.md`), only when the version was in the old text or is a heading in the CHANGELOG; otherwise the phrase is dropped. Every cited version is a `## [x.y.z]` heading of the CHANGELOG. | grep; script over `since \d+\.\d+` |
| AC-10 | The rewrite keeps the MCP intact: every input keeps its `@default` and description; `npm run test:tools` passes; after `build-storybook` and `generate-components-manifest.mjs`, `components.json` has the same number of components, stories and props as the 3.63.0 build. | tool tests; manifest counts |
| AC-11 | CHANGELOG: N1, N2, N4, N5, P: 0 hits outside the kit's former names. Structure unchanged: the same 155 `## [x.y.z] - date` headings in order, the same `###` sections per version, the same 1,264 top-level bullets, the link references at the bottom. | grep; script comparing heading and bullet counts per version |
| AC-12 | Content is kept: per version the multiset of measured values (`\d+(\.\d+)? ?(px\|rem\|ms\|s\|kB\|%\|:1)`) and the words "break", "breaking", "Migration", "No API" are equal, or each difference is listed in `build.md` with the reason (a number that sat inside a removed phrase). | script per version |
| AC-13 | Entries still say what a reader can do now. A reviewer reads the 15 entries with the most removed words (the script ranks them); each names a neutral use case, not a consumer page. | `review.md` |
| AC-14 | READMEs (root, library, `src/assets/README.md`): N1–N5 and P: 0 hits outside the N3 allowlist; the `assets` README's "Source" line names no consumer path or ADR. The library README still lists 111 components with the `lc-logo` and `lc-character` rows. | grep; row count |
| AC-15 | No behaviour change: for every changed non-spec, non-story `.ts`, `ts.transpileModule(…, { removeComments: true })` of the 3.63.0 and the new file is identical; `*.component.html`, `*.component.scss`, `tokens.json`, `package.json`, `ng-package.json` are unchanged; `src/styles/**/*.scss` are identical after comments are removed. Defaults (`lc-logo` `alt`) unchanged. | script; `git diff --stat` |
| AC-16 | Gates: unit tests pass with the baseline count (taken before the first edit) plus the guard's; existing specs change only where they assert a changed JSDoc, story or doc text, each listed in `build.md` with the sentence; lint 0 errors; library build; `npm run test:tools`; Storybook builds. CI (compat on Angular 21 and 22) runs on `main` as usual. | `build.md` gate table |
| AC-17 | Length and layout hold. For every changed story at 360 and 1280 px, light and German where it has a German variant: no new horizontal overflow (`scrollWidth <= innerWidth`, and the count of elements with `scrollWidth > clientWidth` outside scroll containers is not above the baseline), root height within ±12 % of the baseline, or the exception is listed with both values. Dark is checked on the 20 stories with the most changed text. German replacements in stories named or described long, narrow, wrap, truncate, overflow, German or DE have at least 90 % of the old character count. | baselines from the design step; `story-shots --measure` |
| AC-18 | Fixtures that test length keep it: the 51-character hyphenated name, the `Hallo, Johanna-Friederike` large-text headers and their DE/EN labels, the long unbroken `WRAP_COMMAND` in `code-block`, German compounds such as *Wohngemeinschaft*, any IBAN-like value in `lc-copy-field`, the FAQ answers in `disclosure`. Each replacement has at least the old character count and the same break class (spaces, hyphens or none); the measured outcome (ellipsis, line count) is equal. The *Five Destinations* label limits in `bottom-nav` are measured again with the new labels and the story text states the new values. | `design.md` fixture table with old and new counts; `--measure` |
| AC-19 | Accessibility parity: per changed story the counts of `alt=`, `aria-label=` and `lang=` equal the baseline, only their values change; avatar initials match the name beside them; a figure's `alt` describes the neutral figure, a decorative one keeps `alt=""`; the `Menü für <name>, <initials>` label pattern stays. No colour, spacing or focus style changes (see AC-15). | script over story files; review of 10 stories |
| AC-20 | A Jest guard (`neutral-content.spec.ts` next to `entries.spec.ts`) scans scope S with N1–N5 and P and the allowlist, and fails with `file:line`. It passes on the result, and the developer shows once that a test line with `life-os` in a story fails it. | unit test; `build.md` |
| AC-21 | The served surface is clean: after `build-storybook` and the manifest, `manifests/components.json`, `manifests/CHANGELOG.md` and `index.json` have 0 hits of N1, N2, N4, P, and N3 only in `logo` and `character` entries. | grep over `dist/storybook/angular-ui-kit` |

Always covered: 360 px and desktop widths (AC-17), light and dark (AC-17, AC-19), keyboard and screen reader (parity only, AC-19), EN and DE lengths (AC-17, AC-18), unchanged defaults (AC-15). Prerendered HTML before JavaScript: not applicable, no component output changes (AC-15 proves it).

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency, no API break, no new file in the package (AC-6).
- Everything stays in English except the German sample strings the stories already have; `lang` attributes stay.
- A requester, request number or gap ID appears only in `requests/` and in commit messages; the release-manager's 3.63.1 entry follows the same rule.

## Assumptions

- Assumption: scope is what ships or is served: stories, docs, every comment and string in non-spec `.ts` (typings, MCP, FESM), the shipped style sources, READMEs, CHANGELOG. Template and component SCSS comments (28 html lines name usm-x; 74 scss lines name consumers) and spec comments are not shipped and stay, as the owner said for specs.
- Assumption: usm-x is a consumer in the sense of the rule, so its name and "row N" references are removed like the others.
- Assumption: generic placeholders that name no consumer (Alice Johnson, Bob Smith, Jane/John Doe, Alex Example, Sam Sample, Sarah Connor, `example.com`) may stay in one-off form values; the company's cast is used wherever a story needs members of one team (avatar groups, assignees, chat participants, owners in tables). The designer may unify more, and decides whether `acme` stays as the company's slug or becomes the new name (one company name in the kit).
- Assumption: a header or sidenav story shows no kit logo at all (the owner's rule is strict); the built-in default is documented by the JSDoc and the `logo` stories.
- Assumption: the guard spec (AC-20) is in scope. The owner asked for a grep in the acceptance; a grep that nobody runs again lets the names return, and the rule has already been broken once.
- Assumption: patch, not minor: nothing a consumer can call changes (AC-15).
- Assumption: the page appears in the MCP (no `!manifest`), so a requester's agent can read the names; the designer may reverse this with a reason.

## Open questions

None. Everything above is decided as an assumption and needs no owner decision (no major, no dependency, no brand question the owner's documents leave open).
