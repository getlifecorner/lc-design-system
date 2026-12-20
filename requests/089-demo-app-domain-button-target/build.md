# Build 089: demo app, docs on lifecorner.de, button hit area, pipeline wrap, chat scroll end, kit fixes from the demo

- **Branch:** `feat/3.64-demo-app-domain-button-target`, one commit `feat(button): hitArea="touch", a demo app …` (amended for rounds 2 to 5; gates: see Gates)
- **Round 5:** A-12…A-15 of review round 4. The A-14 code replaces the A-9 block. After it, by owner decision (`log.md`, 2026-12-21 17:05): the docs deploy finds the Route 53 zone itself.

## Files changed

| Area | Change |
|---|---|
| Round 1 | `lc-button`/`a[lcButton]` `hitArea` (`ButtonHitArea`), pipeline wrap, chat end padding, backlog 088-n1…n3, `apps/demo/**`, `tools/infra` (certificate stack, second distribution, 301), `story-shots --demo`, compat probe, docs/READMEs/CLAUDE.md/agent files (design §2–§10) |
| Round 2, contrast | `calendar.component.{scss,ts}`, `choice-prompt.component.scss`, `theme-contrast.spec.ts` (+1 describe, 24 pairs) |
| Round 2, targets | scss of breadcrumbs, button (F-1), calendar, checkbox, choice-prompt, color-picker, combobox, date-range-picker, number-input, pagination, radio, rating, search-input, select, slider, split-button, switch, tag-input; `_theme-{light,dark}.scss` (md token below 1024); html of header, next-step-card, split-button, choice-prompt; `search-input.component.ts`, `chat.component.ts` (tap focuses the field); `sizes-animation.mdx`; new `touch-targets-364.spec.ts` (29 tests) |
| Round 2, G-1…G-3 | `scripts/generate-icon-names.mjs` (+8 names; its comments neutral as in 3.63.1) → `icons.data.ts`, `icon-inline-*.data.ts`; `ɵprovideKitIcons` in pipeline, file-upload, document-viewer, gallery, tree-view; 159 → 170 in `icons/index.ts`, `bundle-size.mdx`, icon story; `app-page.component.{html,scss,ts}`; `stat-trend.component.{scss,ts}`; compat row (main `tabindex="-1"`) |
| Round 2, demo | no `LC_ICON_BASE_PATH`/asset glob; no `setAttribute` on main; public main `tabindex="-1"`; six service one-liners (`sample.ts`, `sample-data.mdx`); tab top padding removed (nit 8) |
| Round 3, kit | document-viewer (D-1…D-4, story *Content Region DE*), gallery (D-5, T-24), gantt-chart (C-6, T-23), rating (R-1, L-2), breadcrumbs (R-2), confirm-dialog (T-17), provider-button (T-18), stepper (T-19), tree-view (T-20), notification-center (T-21, N-1), log-viewer and dependency-viewer (T-22), calendar (V-1), checkbox and radio (V-2), color-picker (V-5); G-4: `generate-icon-names.mjs` (+5 names) → 3 data files, `ɵprovideKitIcons` in document-viewer, gallery, notification-center and tree-view, 170 → 178 in `icons/index.ts`, `bundle-size.mdx`, icon story |
| Round 3, demo | `i18n/kit-labels.ts` (the kit's built-in texts, EN and DE) bound on every page (L-1); `styles.scss` (V-3); donut "Tasks"/"Aufgaben", radar 220 px with green roofs first (V-4) |
| Round 3, tests | `touch-targets-364` (29 → 43), `document-viewer.component` (38 → 47), `gallery.component` (+3), `kit-icons` (+7), `theme-contrast` (+1 describe, 17 pairs), `i18n-labels` |
| Round 4, kit (list A) | inputs: `stat-trend` `sparklineAriaLabel`, `date-range-picker` `selectStartLabel`/`selectEndLabel`, `notification-center` `searchAriaLabel`, `rich-text-editor` `linkPromptLabel`/`insertTexts`, `rating` `locale` (ts, html, argTypes, stories; new story *Labels DE*); scss of search-input (T-25), combobox (T-26), date-range-picker (T-27, and the shift on opening in its ts); `internationalization.mdx` lists the new inputs, also round 2's and 3's `starAriaLabel` and `regionLabel`, which were missing |
| Round 4, kit (list B) | gallery scss (B-2), choice-prompt scss (B-3), `markdown.component.ts` (B-6), rating scss (B-7, empty stars and the outline under a half star) |
| Round 4, demo | `kit-labels.ts` (+7 texts, EN and DE) bound on `/`, `/overview`, `/settings` and in the notifications; budget change per language (A-6); copy field stacked (A-10); stepper vertical (A-11) |
| Round 4, tests | `i18n-labels` (+3 tests, 3 extended), `touch-targets-364` (43 → 47), `date-range-picker.component` (+3: shift, no shift, 1024), `markdown.component` (+2), `theme-contrast` (+2 pairs), `combobox.targets` (1 assertion) |
| Round 5 | `date-range-picker.component.{scss,ts}` (A-12, A-14), `tag-input.component.scss` (A-13), `rating.stories.ts` (*Half Stars* with `[ngModel]` 4.5, A-15); `date-range-picker.component.spec` (+2, the three page cases also pin `max-width`), `touch-targets-364` (47 → 50) |
| Zone lookup | new `tools/infra/lib/hosted-zone.ts`; `app.ts`, `certificate-stack.ts`, `docs-stack.ts` (comment), `docs-stack.test.mjs` (12 → 14); `deploy-docs.yml` (synth step before the deploy); `.gitignore` (`cdk.context.json`); `design.md` §10; a zone ID removed from `log.md` |

## Acceptance criteria

| AC | Covered by |
|---|---|
| 1–2, 6–14, 15–29, 32–43 | as round 1: `pipeline.wrap`, `button.hit-area` (22), `docs-stack.test.mjs` 14/14, demo guard, pack 454 files, compat rows |
| 3–5 | `chat.scroll-end`, `chat.follow-resize`; 29 overflowing chat pairs differ as intended; of the non-overflowing ones *Character Count From DE* and *Character Limit DE* changed geometry (205 → 213 px at 360), the rest only timestamps/caret (nit 9) |
| 30 (r1 T-1…T-16, E-1, F-1) | `touch-targets-364.spec.ts` (compiled CSS: HL, 44 px, nothing from 1024; rendered markup; frame/composer clicks), `button.hit-area`. Demo 360 EN+DE, box rule: all r1 items gone. Left by design: readonly rating stars (T-12), calendar day numbers in the clickable 44.3 × 88 cell and chips 35 × 24 (E-1), inputs inside 44 px frames that focus on tap (search, combobox, tag-input, chat), neighbours sharing per AC-9 (ghost 37.5 × 44, pagination 40.5 × 44 at gap 4, date clear 40.5 × 44; DE *Aufgabe öffnen* 43 high, its layer overlaps a chat footer action's by 1.5 px) |
| 31 (C-1…C-5) | `theme-contrast.spec.ts` L/D: outside day 5.58/5.56, hover 5.30/5.99, chips min 4.85/5.55, active view and today 6.21/6.21, today column head 8.13/6.69, toggle 6.21/10.8 (surface-2 5.94/8.96) |
| 35 (G-1) | `kit-icons.spec.ts` (+3: pipeline, tree-view, file-upload), `icons.spec` 170; demo `--net`: 0 `tabler-icons/` requests, 0 placeholder or empty icons (Files tab open) |
| 30 (r2 T-17…T-24, R-1, R-2, N-1) | `touch-targets-364.spec.ts`. Demo 360 L/D, 15 opened states and tabs EN, 5 DE (`tmp/089/r3/st-*.log`): left are only the r2 exceptions, disabled steps, the tree chevron (its row toggles), the notification titles (the row is their target) and neighbours sharing (log tools 37/42 × 44, graph reset 37 × 44, lightbox 41 × 44). Ten stars 328 wide, 29 × 44; five stars 43.8. Breadcrumb pitch 30, no covered link centre (`crumbs.js`) |
| 31 (D-1…D-3, C-6) | axe 0 in all those states, and 0 on 144 stories of the changed components × 360 × L/D (288 shots). `theme-contrast.spec.ts`: bars min 4.61 L / 8.68 D, under the shade 4.82 / 6.3; text preview 17.73 / 15.85; download 6.21 / 10.8, hover 6.21 / 6.21; dismiss sign 5.83 / 6.7, unread row 5.01 / 5.05 |
| 30 (r3 A-7…A-9) | `touch-targets-364.spec.ts` T-25…T-27. Demo 360 EN+DE L/D (`r6-clear`, `r6-open-*`): search × (box 20) 44 × 44 on `/projects` and `/components`, combobox × 44 × 44; date-range panel 24…352, days 44.3 × 44, arrows 44 × 44, page 360. *Labels DE*: 320 px days 38.6 × 44, page 320; 1024 and 1280 px as before (panel 280, days 36.3, arrows 28) |
| 30 (A-10, A-11) | copy field 264 wide, 197 high at 360 EN and DE (`r6-copy`); stepper 320/360/1280 EN+DE L/D: header 176, dialog 487 (483 at 1280), no circle covers a label (`r6-step`) |
| 30 (A-9, A-14) | `date-range-picker.component.spec`: page 360 (−16 px at 368, none at 352), dialog body 18…342 (`max-width` 308, −16 px), 280 px box (stays 280, never before the box), 1024 untouched; all set before the focus, on every opening. Browser, *Labels DE* at 320/360/390/768/1024 (`r9-box`, `r9-place` = the same with the field at 16/48/80 px): every value as in the prototype table, `boxScrollW` = client width in all dialog and drawer boxes, `cutL` 0, page = viewport, `scrollX` 0, focus on the start day. The boxes have the widths of `lc-modal` and `lc-drawer`; they aren't the components themselves |
| 30 (A-12) | `/overview` with a range chosen, 360 EN and DE (`r9-rng`): × 25.8 × 38, hit 44 × 44, field 40 high, text not cut (162/162, 159/159); 1024: hit 26 × 38 as before. *Labels DE* 320/360 the same, also with the panel open (`r9-clr`) |
| 30 (A-13) | `/settings` 360 EN and DE (`r9-cls`): 310 × 44. Story *With Suggestions* (`r9-tags`): 44 high at 360, 33 at 1024, the arrow keys keep the active row in view. `/settings` and `/overview`: nothing under 44 except `.lc-calendar__nav` (container) |
| A-15 | „4,5/5“, one half star, fifth star „4,5 von 5 Sternen“; page = viewport at 320, 360 and 1280 (`r9-half`) |
| B-2 | layers 44 px high and at least 44 wide, no filter's own box covered, axe 0 (`r6-b2`). Wrapped rows are 43 px apart, so two rows share 1 px (AC-9): *All*, with a filter right below it, measures 44.6 × 42.5, the other four 44 high. A full 44 needs a 9 px row gap, which would change pixels |
| B-3 | demo 1280 EN: badge 86.1 × 16 on one line, option 42.8 high as before; one line and inside its option in all 6 stories at 360 and 1280 (`r6-b3`, `r6-b3-demo`) |
| B-6 | the 5 anchors of *With Heading Anchors* have `tabindex="-1"`; axe 0 on the 12 markdown stories L/D (`r6-b6`) |
| B-7 | empty stars 4.83 light, 7.31 dark (were 1.60 / 1.87) in all 7 stories; `theme-contrast.spec` pins the token (`r6-b7`) |
| 31 (r5) | axe 0: *Labels DE* (open) and *Half Stars* 320/360/1024 L/D, tag suggestions open 360/1024 L/D (`r9-axe`, `r9-tags`) |
| 31 (r4) | axe 0: *Labels DE* 320/360/1024/1280 L/D, the *New project* dialog (12 shots), the opened range, date, select, combobox and user menu and the filled fields at 360 EN+DE L/D |
| 34 (A-1…A-6) | `r5-crawl.js` at 360 and 1280, 7 routes, EN and DE (`r6-crawl.txt`): the English kit texts of round 3 are gone, no new one; left are names, codes, loanwords, the component names on `/components` and the language button. Read in German: „Letzte 6 Monate: Minimum 248, Maximum 308,6, zuletzt 308,6“, „4,5 von 5 Sternen“, "4,5/5", „Adresse des Links (URL):“ and all 14 editor actions (`r6-rte`) |
| 34 (L-1, L-2) | `r3-text.js` EN ∩ DE: names, codes and loanwords, except what list A fixed in round 4 |
| 35 (G-4) | `kit-icons.spec.ts` (+7: every literal of a kit `lc-icon` and every `TYPE_ICONS` value resolves; image, code, unsupported, full screen, lightbox, empty list). Demo states: 0 foreign, 0 failed, 0 `tabler-icons/` |
| D-1, D-4, D-5 | `document-viewer.component.spec`, `gallery.component.spec`. Zoom 200 % and 500 % at 360/1280 (`zoom.js`): viewer image reachable to 16 px margin on every side, lightbox flush on every side (was cut 131/34 and 162/122 px); 100 % centred as before |
| V-1…V-5 | chip text 3 px after the bar; help text 5 px under a one-line label, 4 under a wrapped one; swatches 7 per row, 132 high; radar labels 5.9 px or more inside the card (DE and EN); donut "Tasks"/"Aufgaben" 51 px in the 140 px ring |
| G-2, G-3 | `app-page.width.spec`, compat row; demo: main focused, outline none on 28 runs. `stat-trend.header.spec` (9 selectors); demo tile 1 wraps (row 55.8, no overflow) |

## Gates

All gates ran on commit `d2ea21fcd04e87c43e78e939b06fbd53febab74e` (skip while `git diff --quiet d2ea21f -- libs tools apps scripts ':!tools/infra'` holds). The zone lookup changed only `tools/infra`, `deploy-docs.yml` and `.gitignore`, so only `test:tools` ran again, on `6e069de` (skip while `git diff --quiet 6e069de -- tools .github` holds).

| Gate | Result |
|---|---|
| `npx nx run angular-ui-kit:test` | 486 suites, 8,902 passed, 8 skipped (r4: 8,897), no worker crash |
| `npx nx run angular-ui-kit:lint` | 0 errors, 159 warnings (unchanged) |
| `npx nx run angular-ui-kit:build` | green; pack 454 files (unchanged) |
| `npm run test:tools` | 40 of 40 on `6e069de` (+2: infra 12 → 14) |
| `build-storybook`, manifest | green; 127 components, 1,607 inputs (unchanged) |
| `check-angular-majors.mjs --only=22` | install, build + prerender, every check ok |
| Demo | `demo:build` green, initial 518.90 kB raw / 124.79 kB transfer; `demo:guard` ok |
| 21 stories (date-range-picker, tag-input, rating), 360 light, vs `r4-all` (`tmp/story-shots/089/r5-all`) | 20 identical, 1 differs: *Half Stars* (A-15) |
| Round 4 sweep on `a846de8` (not repeated, review round 4) | 1,460 stories 360 and 170 stories 1280 L/D vs round 3: only rating (B-7), combobox *Required Single Choice* (A-8) and known noise differ |

**Changed assertions (reasons in each spec):** round 5: none weakened; the A-9 cases mock `left` and `width` too, because the new code reads them. Round 4: `combobox.targets` AC-3 allowed no hit area on the md ×; it now has one below 1024 px (A-8), xs and sm still none. Round 3: icon counts 170 → 178 (`icons.spec`, `icon.trusted-types`, `icon.arrow-up`); `touch-targets-364` T-12 pins the rating's `inline-size: 44px; min-inline-size: 24px` (R-1). Round 2: icon counts 159 → 170; `app-page.width` main `tabindex="-1"`; `split-button` caret + `btn-hit-touch`; `select.tap-area-focus` `:has` 4 → 5, `::before` 1 → 2 (below 1024 only); `file-upload.structure` cloud svg is the inline constant; `stat-trend.header` 8 → 9 selectors; `button.hit-area` 44 px instead of the rem token (F-1).

## Deviations from the design

Rounds 1 to 3: all decided (`review.md`). Rounds 4 and 5: none.

## Docs deploy: the zone

The certificate stack finds the public zone `lifecorner.de` by name with CDK's `HostedZone.fromLookup` and hands it to the docs stack: one lookup, nothing for the owner to set.

| Way | Rights beyond today's deploy | Decision |
|---|---|---|
| `HostedZone.fromLookup` | `sts:AssumeRole` on the bootstrap's lookup role in us-east-1. The logs of three green deploys (3.63.0, 3.63.1, 2026-12-20) have no "could not be used to assume" warning, so the role already assumes the bootstrap's other roles. If the lookup role is refused, the CLI tries the deploy role's own rights | **chosen** |
| SSM parameter `/lifecorner-prod/pipeline/hosted-zone-id` | `ssm:GetParameters` on another project's parameter | no: a new right, and the docs deploy would break when that project renames it |

- **No zone, several zones, or no right to read them:** the step *Find the zone of lifecorner.de and synthesize both stacks* fails with an `Error:` line that names the cause and the remedy. The deploy step doesn't start.
- **The ID stays private:** it is only in `cdk.context.json` (now ignored by git) and is masked before the deploy step. The CLI's own error would print the IDs of several zones, so ours replaces it.
- **Not tested against AWS:** agents can't run `cdk` or `aws`. The app ran with the command of `cdk.json` and the CLI's four possible answers (found, none, two, refused); the first real lookup is the *Deploy Docs* run on `main`.

### For the release-manager

**This time, check the move before you push the tag** (after step 2.3 instead of 2.7): the changelog and the READMEs name the new host. Don't open `design.lifecorner.de` before the run is green: a "not found" stays in the DNS cache for up to 15 minutes.

1. *Deploy Docs* on the release commit is green (`gh run list --workflow=deploy-docs.yml --limit 3 --json databaseId,headSha,event,conclusion`). It takes longer than the usual 5 minutes: a certificate and a distribution are new.
2. `gh run view <id> --log > tmp/089/deploy.log; grep -E "✅|DocsUrl|DesignDistributionId|Error:" tmp/089/deploy.log` shows `✅  LifeCockpitDocsCertificate`, `✅  LifeCockpitDocs` and `LifeCockpitDocs.DocsUrl = https://design.lifecorner.de`.
3. The `curl` lines of step 2.7 (new host, `/demo/` 200, old host 301, `/mcp` on both), and `curl -fsS https://design.lifecorner.de/demo/no-such-page -o /dev/null -w '%{http_code}'` prints `404`.

| It stops at | What stays live | Next |
|---|---|---|
| *Find the zone …* or any step before it | everything as before 3.64 on `design.life-cockpit.de`; nothing was deployed | the `Error:` line; `owner` if it is about the AWS account or its rights, else `web-developer` |
| `LifeCockpitDocsCertificate`, or it waits there for more than 30 minutes | the same; the docs stack hasn't started. Waiting means the zone found is not the one the domain uses (`dig NS lifecorner.de`) | `owner` |
| `LifeCockpitDocs` | CloudFormation rolls back to the old host. While the update runs, its pages can already redirect although the new host doesn't answer yet; the certificate stays and does no harm | `web-developer` |
| a sync or the invalidation | both hosts work and the old one redirects; Storybook and the MCP data are the previous version, `/demo/` is missing or incomplete | `owner`: re-run the job (agents may only read runs) |
| nothing, but the new host doesn't answer 15 minutes later | no docs pages, because the old host redirects to it; the old `/mcp` answers, but its documentation tools read from the new host and fail | `web-developer`: take the redirect back; don't tag |

## Owner items before the release push

None. The zone ID is no longer needed (owner, 2026-12-21 17:05). The us-east-1 bootstrap of 066452446040 and the deploy role are confirmed (owner, 2026-12-21).

## Changelog draft (3.64.0)
### Added
- `hitArea="touch"` on `lc-button` and `a[lcButton]`: below 1024 px an unpainted layer extends the hit box to at least 44 × 44 CSS px without moving anything; at 200 % text the button grows, not the layer. For compact actions in dense rows. Default `visual` renders as before.
- `ICON_POINT`, `ICON_CLOUD_UPLOAD`, `ICON_FOLD_DOWN`, `ICON_FOLD_UP`, `ICON_FOLDER_OPEN`, `ICON_FILE_TYPE_PDF`, `ICON_ARROWS_MAXIMIZE`, `ICON_FOLDER`, `ICON_PHOTO`, `ICON_CODE`, `ICON_DOWNLOAD`, `ICON_ARROWS_MINIMIZE`, `ICON_BELL` (+6 solid; 159 → 178): pipeline, file-upload, tree-view, document-viewer, gallery and notification-center no longer fetch the glyphs they draw. Code documents show their icon (it was the placeholder).
- `lc-document-viewer` `regionLabel`: a Markdown or text document is a named tab stop that the arrow keys scroll, an image one while it is zoomed in. Unset, the name is the file name in the toolbar.
- `lc-rating` `starAriaLabel` (default `'{value} of {max} stars'`), for example `'{value} von {max} Sternen'`, and `locale` for the number in the value and the star names (`de-DE`: „4,5/5“; unset as before: `4.5/5`).
- More built-in texts can be translated: `lc-stat-trend` `sparklineAriaLabel` (default: the generated English summary), `lc-date-range-picker` `selectStartLabel` and `selectEndLabel` (`'Select start date'`, `'Select end date'`), `lc-notification-center` `searchAriaLabel` (`'Search'`), `lc-rich-text-editor` `linkPromptLabel` (`'Enter URL:'`) and `insertTexts` (what the Markdown toolbar inserts without a selection, per action).
- `lc-app-page`: its `<main>` is focusable (`tabindex="-1"`, no ring) so an app can move focus there after a route change.
- A demo app of the sample company at https://design.lifecorner.de/demo/ (EN/DE, light/dark, 121 of 124 components, prerendered).
### Changed
- Docs and MCP on `design.lifecorner.de`; the old host answers with a 301 to the same path, `/mcp` answers on both.
- Below 1024 px the md field height token is 44 px (`--size-interactive-md-height`; 40 px from 1024): input, email, password, select, datepicker, number-input, colour inputs, combobox, tag-input, search-input, table pagination. xs, sm, lg unchanged.
### Fixed
- Contrast (light/dark): `lc-calendar` outside-month days 1.93/2.87 → 5.58/5.56, event chips ≥ 4.85/5.55 (subtle tint, on-subtle ink, 3 px colour bar), active view button 4.37/1.89 → 6.21/6.21, today column head 3.89 → 8.13/6.69; `lc-gantt-chart` bar labels 2.26/1.44 → at least 4.61/8.68 (each colour has its own ink); `lc-document-viewer` text preview 1.02 → 17.7/15.9 and download button 4.37 → 6.21/10.8 (hover 4.37/1.89 → 6.21/6.21); `lc-choice-prompt` custom answer link 4.37 → 6.21/10.8.
- Touch targets below 1024 px, 44 × 44 at 360 (neighbours share the overlap): header buttons 30, next-step-card 35.5, split-button caret 36, pagination 36 (sm grows to 36), breadcrumb links 22, choice-prompt options and links 25/18, calendar controls, date-range trigger 38, clear button 26 × 38, days 36 and month arrows 28 (panel 280 → up to 334 px wide; it opens further left where the field leaves too little room, and in a narrow dialog or drawer narrower, at least 280 px, so nothing scrolls sideways or is cut off), `lc-tag-input` suggestions 33, `lc-gallery` category filters 35, clear buttons of select and combobox (md) 24 and of search-input (md, lg) 20, rating stars 28, colour swatches 24, checkbox and radio rows 26, switch 24, slider 26.5, confirm-dialog buttons 42, provider-button 40, stepper steps 32 to 41, tree-view rows and tools 26, notification dismiss 24 and action 17, log-viewer and dependency-viewer tools 28, gantt bars 24, lightbox buttons 36, document-viewer download 39; a tap on the search-input frame or the chat composer focuses the field. `lc-calendar` keeps 7 equal columns (44.3 px at 360; was 33–140.5) with 24 px chips; the day cell is the day's target. More rating stars than fit share the row (24 px or more each) instead of widening the page.
- `lc-document-viewer` and the `lc-gallery` lightbox: a zoomed image can be scrolled to every edge, also with the keyboard (at 200 % on a 360 px page up to 162 px on the left and 122 px at the top were out of reach).
- `lc-notification-center`: a row's dismiss button shows where nothing hovers (it was invisible on phones).
- Wrapped `lc-breadcrumbs` rows are 12 px apart below 1024 px, so no link covers the one above.
- `lc-rating`: the outline of empty stars has 4.83:1 light and 7.31:1 dark (was 1.60 / 1.87).
- `lc-choice-prompt`: the "Recommended" badge no longer breaks inside its word in a narrow option.
- `lc-markdown` `showHeadingAnchors`: the `#` links, hidden from screen readers, are no longer tab stops.
- `lc-stat-trend` `fullWidth`: the row wraps instead of running 15 px past a narrow tile.
- `lc-pipeline` horizontal labels wrap in their column (min gap at 360: 2 → ≥ 20 px); `lc-chat` history scrolls to its end padding (0 → 16 px).
### Compatibility
- No API breaks. Visual baselines change below 1024 px for md fields, checkbox/radio rows, rating, swatches, the open date-range panel, the open tag-input suggestions, split-button sm, pagination sm and tree-view rows (44 px; `--lc-tree-view-row-height` still wins); calendar, choice-prompt, empty rating stars, gantt colours and the document viewer's text preview at all widths.
