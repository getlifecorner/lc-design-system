# Build 092, part density: summary band, footer ground, roomy spaces on a phone, alert

- **Branch:** `feat/4.1-part-density`, from `073502eb`, in `/private/tmp/claude-501/s/848252033318/scratchpad/wt/fields`
- **Commits:** `0039df38` (AC-78, 79, 80) → `46027bab` (AC-92) → `09863a22` (AC-81) → `dc4c7caf` (AC-115) → `4fe72c1f` (demo) → `567efd92` (story of AC-92) → `ae6b0bfc` (lint warnings)
- **Storybook for the review:** `/private/tmp/claude-501/s/848252033318/scratchpad/fields-dev/storybook-a265d463`, the joined state. Scripts in `m/d/` beside it, logs in `logs/`, shots in `shots/density-joined`; a script takes the copy as `SB_DIR=<folder> node <script>`
- **Joined** as `688d0119..a265d463` (7 commits, 23:26). The hashes in every section but *Join* are from before the rebase, which changed none of the commits. CHANGELOG.md, the version and the READMEs are unchanged; the entries are at the end of this file.

All six criteria are built. No API break, no new dependency.

## Files changed

36 files, +551/−72. Below `libs/angular-ui-kit/src/`:

| Files | Change |
|---|---|
| `lib/summary-band/*`, `styles/band.spec.ts` | AC-78: `valueAriaLabel` · AC-79: `[slot=status]` · AC-80: the texts on `note`, the figures' columns |
| `lib/footer/footer.component.{scss,ts}`, `footer.ground.spec.ts`, `footer.stories.ts` | AC-92: `--lc-footer-bg` |
| `styles/_measures.scss`, `_foundation.scss`, `foundation.spec.ts` | AC-81: the mixin `spaces-compact`, used by `compact` and by `roomy` below 768 px |
| `docs/{spacing,sizes-motion,full-height-layouts,moving-to-4}.mdx`, `docs/density.stories.ts`; JSDoc of `app-page`, `container`, `page-header`; texts in the stories of `app-shell`, `card`, `checkbox-group`, `container`, `footer`, `next-step-card`, `radio-group`, `stack` | AC-81: every text that names a roomy distance, except the header's (see *Sentences that AC-81 replaces*) |
| `lib/alert/alert.component.{scss,ts}`, `alert.narrow.spec.ts`, `alert.stories.ts` | AC-115 |
| `apps/demo`: `i18n/{en,de}.ts`, `pages/overview/overview-page.{html,ts}` | §6 *Demo* (c): "1 project delayed" as a badge beside the greeting |

## Acceptance criteria

Measured on the Storybook build in Chromium, with emulated forced colours; no screen reader was used.

| AC | Covered by | Measured |
|---|---|---|
| 78 | `summary-band.component.spec`; `spoken-value` | accessibility tree: heading "Left in November 1,236 euros", for the string and for `formatMoney()`; "€1,236" is not in it. The `lc-money` in the default slot is read once |
| 79 | the same spec, `band.spec`; `status-beside-the-value`, `-de`, `status-narrow-de` | next table. In all views inside the text box, page = window; RTL and forced colours the same geometry |
| 80 | `long-note-de` | `scrollHeight` = `clientHeight` in every view: 3 lines 59/59 at 320 and 360 px, 5 lines 195/195 at 360 px and 200 %, 7 lines 273/273 at 320 px and 200 %. Figures: no text past its tile at 100, 125, 150, 200 %; two columns at 360 px up to 125 % and at 320 px at 100 %, otherwise one |
| 81 | `foundation.spec`; `one-edge`, `measures` × 320, 360, 640, 767, 768, 1024, 1280 | roomy up to 767 px: 4 · 7 · 14 · 24 · 32, section gap 22.4, paddings 8 · 12 · 17 · 24 · 32, as `compact`; from 768 px as in 4.0.0. Side edge roomy 17 · 17 · 24 · 24 · 30 · 40 · 40. `compact` unchanged. Below 768 px only `--lc-heading` (17, 16), `--lc-title` (27, 23) and `--lc-cell-padding` (8, 5) differ |
| 92 | `footer.ground.spec`; `ground-of-your-own` | links and copyright, light · dark: `dark` 11.64 · 14.04, `primary` on the gradient 10.44 · 10.44, `default` 6.63 · 5.6, `neutral` 6.67 · 7.06. Forced colours, read from the pixels: at least 14:1, the gradient is dropped |
| 115 | `alert.narrow.spec` | 462 cases (240 to 400 px in steps of 8; word in the title, in the message, alone, address; with and without icon, action, ×): 0 px past the inner box, body and alert never wider than their box. Without the rule 97 of them had text outside, up to 55.8 px past the text box and 39 px past the outline (264 px, word in the title). Every older alert story is identical at 360, 1024 and 1280 px, apart from the noise of the floating one (below) |

**Status, distance of the centres (gap always 12 px) or px below the value:**

| | 320, 360 | 768 | 1024, 1280 | 360@200 · 1024@200 · 1280@200 |
|---|---|---|---|---|
| split, short badge 63×22 (EN 71×22) | beside, 0.8 | beside, 0.7 | beside, 0.2 | under · under · beside, 0 |
| split, long badge 145×22 | under, 8.2; 17 to the bar | under, 11 | beside, 0.1 | under in two lines, 253×76.5 · under · under |
| greeting, badge 135×22 | under, 7.1; 4 to the note | beside, 0.6 | beside, 0.1 | under · beside, 0 · beside, 0 |
| greeting, dot with text | under, 6; 4 to the note | beside, 0 | beside, 0 | under · beside, 0 · beside, 0 |

Beside the value the band keeps its height (234.8 px at 360, 164.6 at 1280). Under it 35 px are added in the split band and 33 px at the greeting.

## Gates

| Gate | Commit | Result |
|---|---|---|
| Specs of all changed folders, `src/styles`, texts, touch targets | `4fe72c1f` | 78 suites, 1,891 tests passed. A worker crashed under load in `styles/field-spacing.spec`; that suite passed alone (19 tests) |
| Lint | `4fe72c1f` | exit 0, 0 errors. The three warnings of this part are gone with `ae6b0bfc` |
| Library, production · Storybook | `dc4c7caf` | exit 0 · exit 0; no story of 4.0.0 is gone, 6 new |
| New stories, axe | `dc4c7caf` | 6 stories × 320, 360, 1024, 1280 px × light, dark: 48 shots, 0 violations |
| New stories in forced colours | `dc4c7caf` | 24 shots. Axe reports `color-contrast` in the light theme for every text on the band and on a dark footer, in the stories of 4.0.0 too: it reads the author's light ink, not the forced one. Read from the painted pixels all 78 texts have at least 14:1 (`forced-ink.mjs`, on the joined state) |
| Older stories against `baseline` | `dc4c7caf` | 59 stories, 236 shots: 175 identical, 61 differ (next section) |
| Alert and band stories at 1024 px, against the build of b3 | `dc4c7caf` | 29 of 30 identical, one is noise (below) |
| Specs against the type check that `feat/4.1-part-charts` brings | `4fe72c1f` | no error in a spec of this part |
| Demo, types and templates only | `4fe72c1f` | exit 0 |

**Open until the joined state of the version:** the full Jest run, `test:tools`, the demo build with its guard, the consumer check, all stories against the baseline, and the demo check of design-b5 §6 (`/`, `/overview`). `tools/compat` needs no change: no expected HTML names the band's text box, the alert's body or the footer's ground.

## Stories that change against 4.0.0

| Story | Shots | Reason |
|---|---|---|
| `design-tokens-density--side-by-side`, `--part-of-a-page`, `--measures`; `components-card--page-card-large-text`, `--density-paddings-large-text`; `form-assignment--roomy-density`; `feedback-next-step-card--field-large-text`; `layout-toolbar--density-cascade` | 16, only at 360 px | AC-81, the eight stories the design names. At 1280 px identical, except one shot of `roomy-density` with noise of one level (`unstable.txt`) |
| `navigation-header--one-row-at-1024-de` | 4 | Part A at both widths, AC-81 at 360 px |
| `layout-footer` (11 stories) | 38 | **Part A only** (side edge). All 14 older footer stories are identical to the build of b3, 56 of 56 shots |
| `feedback-alert--floating-over-a-scrolling-page`, `-de` | 2 | noise, also in the build of b3; repeated shots return to the hash of 4.0.0. Both belong into `unstable.txt` |

Not visible in any older story: the figures below each other (no older story has large text), the long word in the alert.

## Sentences that AC-81 replaces

Not edited here, because the files belong to others.

| Where | Now | Has to be |
|---|---|---|
| `build-a.md` l. 129, `--lc-table-edge-padding` | "18 px (roomy 23) from the card's edge" | "18 px (roomy 23 from 768 px) from the card's edge" |
| l. 139, one side edge | "17, 24 and 32 px from 0, 640 and 1024 px (roomy 22, 30 and 40)" | "17, 24 and 32 px from 0, 640 and 1024 px (roomy 17, 24, 30 and 40 px from 0, 640, 768 and 1024 px)" |
| l. 155, *Compatibility* | "by up to 8 px (roomy 14) at the sides of `lc-header` and `lc-footer`" | "by up to 8 px (roomy 13) …": a roomy footer goes from 30 to 17 px on a phone |
| l. 158, header with `navItems` | "has 16 px (roomy 20) less room from 1024 px …" | "has 2 px less room from 1024 px in `compact` and as much as before in `roomy`", without the second row and the hooks. This belongs to AC-91 (part frame) |
| `design.md` l. 57 | "(roomy 22 / 30 / 40)" | "(roomy 17 / 24 / 30 / 40 from 0 / 640 / 768 / 1024 px)" |
| l. 163, 164 | 17 (22) · 24 (30) | 17 (17) · 24 (24); l. 165, 166 stay |
| l. 190, 191, 193, roomy at 360 px | 23 · 23, 31, 23 | 18 · 18, 26, 18; l. 192 and 1280 px stay |
| l. 348, 354, 358 | 18 (23) px | 18 (18) below 768 px, 18 (23) from there |
| **`header.component.ts` l. 133** (l. 137 in `feat/4.1-part-frame`) | "(roomy 22 / 30 / 40)" | "(roomy 30 px from 768 px, 40 px from 1024 px)": **for the developer of part frame** |

`build-a.md` l. 147 "(roomy 6)" stays, it is the value before 4.1. The new lines of the parts frame, charts and actions name no other roomy distance below 768 px.

## Deviations from the design

None in the code. The reasons in `ground-of-your-own` are worded a little shorter than in §4, and the variant stands behind them as `<code>`.

## For the designer

1. **Under the value** I measure 6 to 8.2 px where §3 says 7.9 to 8.8, with the design's own margins (`6px 4px`). I measure from the value's box, so this is most likely the way of measuring, not another layout. Please look at `status-beside-the-value-de` at 360 px.
2. **From 1024 px at 200 % text the greeting's status stands beside** (§3 says under). The story's band is 992 px wide there and greeting, gap and badge need 69.5 px less than the text box has, so nothing is cut. It goes under where the room ends, as it should.
3. **A band narrower than about 260 px** puts its figures below each other at normal text size too, because two names of 6.5rem don't fit. In 4.0.0 they stood in two columns of 94 px and less. On a page from 320 px this only happens in a side column.
4. The dot of `lc-status-dot` keeps its colour in forced colours, light green on white. Its word stands beside it, as §5 has it.

## Changed assertions

| Spec | Reason |
|---|---|
| `alert.narrow.spec`, "keeps the text column shrinkable …" | AC-115: the rule of `.lc-alert__body` now also has `overflow-wrap: break-word` |
| `alert.narrow.spec`, "wide layout (R3) …" | AC-115: outside the narrow query exactly one `overflow-wrap: break-word` is allowed; hyphens stay forbidden, `word-break` is now forbidden too |

New: 8 tests in the band's spec, 1 in `band.spec`, 4 in `footer.ground.spec`, 1 in `foundation.spec`.

## Shared files

| File | Changed here | With |
|---|---|---|
| `styles/band.spec.ts` | one test at the end of the band's block | frame (AC-86) |
| `lib/app-shell/app-shell.stories.ts` | two texts with roomy distances | frame (AC-91) |
| `styles/foundation.spec.ts`, `docs/spacing.mdx`, `docs/sizes-motion.mdx`, `lib/card/card.stories.ts` | the density test; distances in the texts | Part A, b1, b6 |
| `apps/demo`: `i18n/{en,de}.ts`, `overview-page.{html,ts}` | `note`, `delayed`, the badge | rows, charts |

Trial joins of the joined state with `feat/4.1-part-frame` (`f5677396`), `-charts` (`a6cffefa`), `-actions` (`20fc475a`) and `-sidenav` (`19fad4cc`): no conflict.

Points (a) and (b) of the design's demo list (`linksAlign` in `public-shell.ts`, `titleHighlight` in `start-page.html`) belong to header and hero and are not done here.

## Join

Rebased on `688d0119` (part "rows") without a conflict; `git range-diff` shows all seven commits unchanged.

| Before | As joined | |
|---|---|---|
| `0039df38` | `9df297fa` | summary band, AC-78, 79, 80 |
| `46027bab` | `cb27ce1e` | footer, AC-92 |
| `09863a22` | `53180b1a` | density, AC-81 |
| `dc4c7caf` | `6cd743fc` | alert, AC-115 |
| `4fe72c1f` | `93ac9939` | demo |
| `567efd92` | `1affd4cd` | story of AC-92 |
| `ae6b0bfc` | `a265d463` | lint warnings |

Checked on `a265d463`:

| Gate | Result |
|---|---|
| Lint | exit 0, 0 errors, 162 warnings |
| Specs of `src/styles`, of the folders of "rows" and of this part, kit icons, texts, touch targets | 97 suites, 2,213 tests passed |
| Library, production · demo, types and templates | exit 0 · exit 0 |
| Storybook | exit 0, 1,634 stories; none of 4.0.0 is gone |
| The 6 new stories, 48 shots, axe | 0 violations. The five of the summary band are identical to the shots from before the join. `ground-of-your-own` changed on purpose (`567efd92`): its reasons stand on the edge of the footer, 17 · 17 · 24 · 24 · 32 · 32 px at 320, 360, 640, 768, 1024, 1280, page = window |
| The eight stories that AC-81 changes, 32 shots | 31 identical to the shots from before the join, one has noise of one level (`roomy-density`, `unstable.txt`) |

## For the backlog

| | Finding |
|---|---|
| 1 | The four lines of design-b5 §8: direction of a plain amount in RTL, "12.360 \| €" at 200 % text, words for a figure of the band, an alert with an icon in a centred parent |
| 2 | `story-shots.mjs --axe` with `--forced-colors` reports light ink on a dark ground as a contrast error in the light theme. The rule could be switched off for that mode |

## For the developers' memory

- In zsh `"$b:libs/…"` lower-cases the variable (`:l`): write `"${b}:libs/…"`. A `git show` then finds nothing and says nothing.
- Contrast in forced colours: read it from the pixels of a screenshot, neither axe nor a guess helps.
- `git range-diff <old base>..<old tip> <new base>..HEAD` shows that a rebase changed no commit.
- `git merge --ff-only` in the main tree can meet the `index.lock` of another process for a moment. Read its exit code, without a pipe to `tail`, before the turn goes back; here the first try failed that way, and the branch moved with the second one 20 seconds later.
- Compare with the build of the part before (`storybook-<hash>`) when an earlier part already moved a story against 4.0.0.

## Changelog entries

### Added

- **`lc-summary-band`, a status beside the value:** `slot="status"` takes an `lc-badge`, or an `lc-status-dot` with its word. It stands 12 px after the value, centred on its figures, and goes under it where both don't fit: "On track" fits beside an amount from 320 px, a longer badge goes under it on a phone. It is not part of the band's heading. Its text has at least 5.2:1 on the band with every brand colour, light and dark.
- **`lc-summary-band`, the value in words:** screen readers read `valueAriaLabel` instead of the shown value, so `€1,236` is read as "1,236 euros". `formatMoney()` returns both texts.
- **`lc-footer`, a ground of your own:** `--lc-footer-bg` on the footer or any element above it replaces the ground in every variant, with a colour or a gradient. The text keeps the variant's colour, so take `dark` or `primary` on a ground that is dark in both themes and `default` or `neutral` on one that follows the theme. With the wrong variant the text falls below 2.2:1.

### Changed

- **Roomy density on a phone:** below 768 px `data-lc-density="roomy"` has the gaps and card paddings of `compact`, for example `--lc-gap` 14 px instead of 20 and `--lc-card-padding` 17 px instead of 22, so a card gives its content 10 px more width. Headings, titles and table cells stay larger. From 768 px nothing changes, and `compact` doesn't change at any width.
- **`lc-summary-band`, figures with large text:** they stand one below the other where a name of 6.5rem no longer fits beside the next one, at 360 px from text at 150 %. Before, at 200 % names ran up to 47 px past their tiles and amounts broke inside the number. At normal text size a band from 260 px looks as before.

### Fixed

- **`lc-alert` with a long word:** a German compound or an email address that is longer than its line breaks inside the text box. In an alert of 264 to 312 px it stood up to 56 px past the text box and up to 39 px past the outline. Where the words fit, nothing changes.

### Compatibility

- No API breaks and no new dependency. Pages that set neither the new inputs nor the hook look as in 4.0.0, except for the points under *Changed* and *Fixed*. Visual baselines of pages in the roomy density move below 768 px.
- For tests that read the DOM: in `lc-summary-band` a box for the status, empty without one, stands after the heading.
