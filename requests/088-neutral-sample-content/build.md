# Build 088: neutral sample content across the kit's public texts

- **Branch:** `fix/3.63.1-neutral-sample-content`
- **Commit:** `fix(docs): neutral sample content across the kit's public texts` (one commit; gates: see Gates)

## Files changed (`libs/angular-ui-kit/` unless noted; 313 files)

| Step (design §1) | File | Change |
|---|---|---|
| Sample page, assets | `src/docs/sample-data.mdx`, `.storybook/sample/*.svg` (7), `.storybook/{main,preview}.ts` | New page *Sample Company*, `staticDirs` entry `/sample`, place in `storySort` |
| Provenance, fixed strings | 137 `src/lib/**/*.ts`, `src/index.ts`, `src/docs/*`, 7 `src/styles/*.scss`, `tokens.json`, 3 READMEs | Comments and JSDoc only: "since X.Y" instead of request, gap ID and consumer |
| Stories | 97 `src/lib/**/*.stories.ts`, 3 in `src/docs/` | People, customers, projects, tasks, invoices, tickets and routes of the sample company; `/sample/*` instead of the LifeCorner logo and figure |
| Template comments (review round 2) | 38 `src/lib/**/*.component.html` | Only the text inside `<!-- … -->`: no consumer, request or finding number, "since X.Y" as the one origin |
| Changelog | `CHANGELOG.md` | All 155 versions neutral |
| Guard | `src/lib/neutral-content.spec.ts` (new) | Patterns and allowlist of design §9.1, fails with `path:line [key] text` |

**Changed existing assertions (reason in each spec):** six specs quoted a JSDoc sentence with its old origin or example, so they follow the new sentence: `button.full-width-mobile`, `button.flush`, `button.overflow-wrap` (3 cases), `list.template-chevron`, `badge.wrap`, `bottom-nav.narrow-label`. Nothing else in them changed.

## Acceptance criteria

| AC | Covered by |
|---|---|
| 1 | Sample page in an iframe (`tmp/088/verify.log`): `scrollWidth` 360 and 1280, light and dark; its 10 tables scroll inside the page; listed in `docs.json` |
| 2, 3 | Page against `sample-world.md`: 84 rows each, equal except the People column order (design §3); guard 0 hits |
| 4, 5, 9, 14, 20 | `neutral-content.spec.ts`: 0 hits, templates included since round 2. Its "catches" cases show that `the life-os greeting` in a story fails. Every cited version is a changelog heading |
| 6 | `npm pack --dry-run`: 454 files, none added, none gone |
| 7 | Review list read over all changed files: the rest are business terms, Acme in `logo/`, "Alice" in the Python sample |
| 8 | `index.json`: 1,595 entries, only `sample-company--docs` is new, none missing |
| 10 | Manifest: 127 components, 975 snippets, 124 with props (1,595 inputs, 51 required, 30 models), as before; `test:tools` 26 of 26 |
| 11, 12 | `tmp/088/cl-check.py`: 155 headings, 446 `###`, 1,264 bullets, same order; measured values and API-break words equal in every version |
| 13 | For the review: `python3 tmp/088/cl-check.py --rank` lists the 15 entries |
| 15 | `tmp/088/ac15-r2.mjs`: 186 files identical without comments, 38 of them templates with every comment emptied; no `.component.scss` or `package.json` changed. `tokens.json`: deviation 1 |
| 16 | Gates below |
| 17 | `measure-layout.js` against `layout.tsv`: every story light, the 20 with the most changed text dark, 360 and 1280 px, 2,952 shots, 0 errors. 11 differences found; ten sample words changed, then 0 (301 stories of the edited files again, `final2/result.txt`). Round 1: all 181 stories of `area-map`, `app-shell`, `card`, `input`, `table`, `sidenav` again, 390 shots, 0 differences (`final4/result.txt`). Images: 0 broken in the 56 `area-map` shots and in all 181 stories at 1280 light |
| 18 | `tmp/088/fixtures.py` puts the old text into the same element: 75 placements, ellipses equal in all. Line counts equal except deviation 3. `bottom-nav` limits measured again (deviation 7) |
| 19 | `alt=`, `aria-label=`, `lang=` per file (100 story files): equal, except one `alt` per figure (design §6): `horizon` 0→5, `app-shell` 4→6, `area-map` 0→6, `device-frame-notes` 0→1, `hero` 0→2 |
| 21 | `tmp/088/served.mjs` over `components.json`, `docs.json`, `CHANGELOG.md`, `index.json` (30,469 strings): 0 hits; the brand stands only in `logo`, `character` and the kit's own name |

## Gates

All gates ran on commit `c9068c1640b11abce4cbef8843fad8d2ab0985a0` (later agents skip a gate while `git diff --quiet c9068c1640b11abce4cbef8843fad8d2ab0985a0 -- libs tools` holds).

| Gate | Result |
|---|---|
| `npx nx run angular-ui-kit:test` | 482 suites, 8,775 passed, 8 skipped (3.63.0: 481 and 8,746; the guard adds 29). *select.groups* and *tooltip.description* lost their worker (SIGSEGV) in the full run and passed alone (20 tests, included) |
| `npx nx run angular-ui-kit:lint` | 0 errors, 159 warnings (as 3.63.0) |
| `npx nx run angular-ui-kit:build` | green |
| `npm run test:tools` | 26 of 26 |
| `npx nx run angular-ui-kit:build-storybook` | green, 1,595 entries |
| Story screenshots | `tmp/story-shots/088/final/shots`, newer ones of the edited files in `final2/shots`, `final3/shots`; round 1: `final4/shots` (layout), `r1fix/` (images; `area-map` at 360 · 1024 · 1280, light · dark); round 2: none, no rendered text changed |
| `node tools/compat/check-angular-majors.mjs` | Not run: server rendering is unchanged (AC-15) |

## Deviations from the design (for the designer to confirm)

1. `tokens.json`: four `comment` strings named a consumer. They are neutral now, every value is identical (AC-15 asks for an unchanged file).
2. `page-header` *Secondary at every level*: the word of §8 (Projektteammitgliederverwaltung) needs two lines at 360 px. The story uses "Projektmitgliedereinstellungen" (30 characters, 289.9 px, one line; old word 29 characters, 296.5 px), so AC-18 holds.
3. The 51-character name of §8 (`app-shell`, right column at 1280 px) takes one line more than the old one in seven stories: *Today Desktop*, *Today Phone*, *Figure on the Horizon*, *Full Height Nav Horizon*, *Tinted Background*, *Reserved and Named Right Column* (4 → 5) and *Wide Page With Right Column* (3 → 4). No ellipsis, no overflow; page height equal, except *Wide Page With Right Column* (84 px taller: 944 → 1028 at 1280 px). The name stands on the sample page, so I kept it. Also one line more: a chat answer in `drawer` *Tool Drawer With Chat* at 360 px (3 → 4), not a length fixture.
4. The guard's allowlist has one more N2 entry, the icon name `brand-netflix`.
5. The `app-shell` account table is a projects table. Sidenav *Finance Destination* shows Rechnungen and Buchhaltung. One-off placeholder people also became members of the sample team, although the spec allowed them.
6. `page-header` *Large Text*, English sign-in title: "Sign in to the portal" (21 characters, two lines at 360 px as before); "Sign in to the workspace" of §8 takes three. Large-text subtitle of `header` and `app-shell`: "Roof garden team", because with "The" it ends in an ellipsis (246 of 240 px).
7. Story texts quote new measured values where the sample labels changed: header row 995 / 955 (DE) / 940.11 (EN) of 960 px at 1024, short labels 7.58 / 23.58 / 31.58 px spare, bottom nav 2.5 px at 320 and 360, 5.5 at 375. Old changelog entries keep their numbers and describe the label instead of naming it.
8. Not touched, because outside scope S: comments in `*.component.scss` (for example "Warteliste" and the 963 → 923 px note in `header`) and in specs.

## Round 1 fixes (review.md, findings 1 to 7)

| # | Fix |
|---|---|
| 1 | `area-map` *Light Hero* uses `figure.svg`; the story text names the file instead of `colorMode` |
| 2 | All 21 lines reworded as listed; guard patterns `N1b` and `N4b` added, with their own "catches" and "passes" cases |
| 2, same kind, not in the list | `sidenav` stories: "Agent Runs" (6 items, 1 sentence) → "Tasks" (`check-circle`, `/tasks`), also in two changelog lines (3.31.0, 3.33.0); `card`: "Each project maps to a Git repository." → "Each project has its own project folder." (design §7 row 55). `N4b` also catches "Agent Runs". `_horizon.scss`: the section number "app-shell 12.2" of a consumer's concept is gone |
| 3 | `app-shell` projects table: leads as on the sample page in rows 2 to 5, *Terrasse Rotkessel* 18.900,00 € left; row 1 keeps the long name |
| 4 | "Halmgrund Housing" in `input` *Required* and the `header` JSDoc |
| 5 | 18 amounts on the sample page have a no-break space (U+00A0) before €; none of the 13 amount cells breaks at 360 or 1280 px; `sample-world.md` keeps a normal one, so compare with both normalised |
| 6 | `table` *With Cell Formatting* shows INV-2026-0409, -0405 and -0408 with the amount, due date (30 days) and status of the sample page |
| 7 | Corrected above (AC-1, deviation 3) |

Also changed: the email under Clara Bennett in two `card` stories was `jane@example.com`, now `clara.bennett@example.com` (design §7 row 9).

## Round 2 fixes (review.md, findings 8 and 9)

| # | Fix |
|---|---|
| 8 | All 24 lines reworded as listed; `guard-extra2.mjs`: 0 hits in 476 files |
| 9 | The comments of the 29 listed templates are neutral, each in its place; `template-scan.mjs`: 0 |
| 9, same kind, not in the list | 9 more templates, because the guard's "since" rule now reads templates too ("3.36: …" → "Since 3.36: …"); `header`: "Tenant Acme Corp" in a comment → "Tenant Halmgrund Housing" (finding 4) |
| Guard | `N4c`, `P4` and `src/lib/**/*.component.html`; six more cases (29 in the file) |
| Package | `package-scan.mjs` after the library build: 0 hits in the package (before 321 in 32 files) and 0 in the source maps (66); `npm pack --dry-run` 454 files |

Finding 10 is a nit for the backlog and is not touched. No new screenshots: no rendered text changed (AC-15).

## Changelog draft

```md
## [3.63.1] - 2026-12-20

### Changed

- **Documentation: one fictional sample company in every example.** All stories, the docs pages, the READMEs and this changelog now take their names, projects, tasks, invoices and support tickets from one invented company, Farnholm, in German and English. The new page *Sample Company* in the docs lists all of it, so you can copy consistent sample data into your own demos.
- **JSDoc and typings: origins are given as versions only.** A description that says where a feature comes from now reads "since 3.40". Every `@default` and every description of an input is still there, also through the MCP. The comments in the component templates, which are part of the published code and source maps, follow the same rule.
- **Changelog: older entries describe the use case in neutral terms.** Versions, dates, measured values and the notes on API breaks are unchanged.

### Compatibility

- No API breaks. Components, styles, tokens and defaults are unchanged, and so are the story IDs; the package contains the same 454 files.
```
