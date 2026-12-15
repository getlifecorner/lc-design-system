# Spec 085: switch description, table current row, agent window, chat controls, statement import, backlog 084

- **Status:** ready
- **Type:** bundle (5 inbox items, 23 gaps): 1 new component, 17 extensions, 1 icon constant, 1 docs fix, 3 backlog fixes (tooltip, empty state, package)
- **Affected:** `icons` (`ICON_ARROW_UP`), `lc-switch`, `lc-table`, `lc-app-page`, `lc-app-shell`, `lc-chat`, `lc-toolbar`, `lc-drawer`, `lc-file-upload`, new `lc-month-grid` (new folder, stub, `index.ts`, `src/index.ts`), `lc-next-step-card`, `lc-list` (type docs), `lcTooltip`, `lc-empty-state`, `ng-package.json` assets, both READMEs, CHANGELOG
- **Semver impact:** minor (3.61.0). New inputs, slots and methods are optional and render as before. Three deliberate default changes, all named in the changelog (*Changed*, *Migration*), none a signature break: chat counter digit grouping (A12), `stacked` primary first (ST-8), `FileUploadRejectionCode` widened (ST-3, ST-7).

Backlog rows 084-B1, 084-B2 and 084-B3 are taken in by owner decision (2026-12-16 00:04, `log.md`) and deleted from `requests/BACKLOG.md`: AC-40 to AC-42.

## Need

| Item | Requester, page | What fails today |
|---|---|---|
| 1 | finligence „Quellen ordnen“ (spec 035) | `arrow-up` has no constant: with `provideLcIcons` it loads the whole icon set lazily and warns. A locked switch (last one on) cannot be tied to the sentence that explains it, so a screen reader reads it without the reason. |
| 2 | finance-intelligence „Kosten“, card „Ist je Lieferant“ from 1024 px (spec 045) | A jump from „Verträge“ lands on one supplier; no way to mark that row for eye and screen reader (`selectable` is wrong, `cellClass` restyles kit cells). |
| 3 | finance-intelligence „Fragen“, agent window (spec 047): docked from 1280 px, `lc-drawer` without overlay 1024–1279 px, sheet below 1024 px | Aside has no promised height or own scroll; no bar above the bottom nav for a running task; a streaming answer cannot be stopped; no action row under an answer; toolbar stands 14 px in from title and cards; drawer header has no place for an action. |
| 4 | same, found in the build | Send button 32 px at every width (phone rule: 44 px); counter starts at a fixed 80 % and writes „3612 von 4000“ (German: „3.612 von 4.000“, wanted from 3,600). |
| 5 | life-os statement import (spec 008), kit 3.60.x, ST-1…ST-9 | Upload list has no per-file state, reasons, count limit or opener; the zone name repeats accept/size; no month overview; stacked next-step card puts the secondary above the primary. All have an interim; none blocks. |
| B | owner backlog 084 | Tooltip ends 3.1 px past the right edge at 360 px / 200 % text; the empty-state circle doubles at 200 % while its icon stays 24 px; 11 style specs ship in the package. |

## What the kit has today

| Gap | Today (checked in source at 3.60.1) |
|---|---|
| Icon | `ICON_ARROW_DOWN/LEFT/RIGHT/PATH` exist, no `ICON_ARROW_UP`; `arrow-up` is in `icon-names`. |
| Switch | `aria-describedby` only for `helpText` (`helpTextId`). `lc-checkbox`/`lc-radio` have `ariaDescribedBy`, placed before help text. |
| Table | `idKey`, `selectable`, `hoverable`, `clickable`, `cellClass`; no current-row input. |
| App page / shell | `[page-aside]` has width and tint only. Shell slots: header, nav, footer, `[shell-bottom-nav]`; clearance hook `--lc-app-shell-bottom-clearance`; `OverlayInsetsService.bottom` follows the bar for toasts. |
| Chat | `isStreaming` only shows a badge and typing dots; Enter sends while streaming. `#messageTemplate` only. Counter from fixed 80 %, plain digits; `locale` defaults to `de-DE`. Send and attach 32 px with a 44 px hit area (`::before`). |
| Toolbar / drawer | Inline padding from density tokens (14 px at `cosy`); drawer header = heading + ×, one `ng-content` in the body. |
| File upload | `fileRejected` (`type`, `size`) but the dropzone shows nothing; `openFilePicker()` is `protected`; `accept`/`max` lines always shown and part of the zone name; 0-byte files accepted; remove button already named per file („Remove file bericht.csv“, 3.x, F-21), name appended; list tracked by file name. |
| Next-step card | DOM order secondary, then primary; `primaryDisabled`+reason only; class doc says `[slot='actions']` replaces the built-ins, the input docs do not. |
| List | `ListItem extends ItemRowState`; the MCP prints only types declared in the component file, so `busy`, `disabledReason`, `tooltip` are missing from the printed type. |

## Scope

- In: all gaps below, with stories (German texts), JSDoc `@default`, MCP manifest, both READMEs, changelog.
- Not in: any new runtime dependency or peer change; auto-paging or scrolling to the current row; chat message actions beyond the footer slot; a month picker or date logic in `lc-month-grid`; uploading (the kit never stores or sends files).

## Acceptance criteria

### Item 1 · finligence datenlandkarte-prove-2026-12-12 rows 1–2

| ID | Criterion | Verified by |
|---|---|---|
| AC-1 | `ICON_ARROW_UP` (Tabler `arrow-up`, outline, same grid and stroke as `ICON_ARROW_DOWN`) is exported from `@lifecorner/angular-ui-kit/icons`, in the icon set and listed in the story „Icon constants“. `provideLcIcons([ICON_ARROW_UP])` renders `arrow-up` synchronously in every size, with no lazy chunk, no dev warning, and not the placeholder with `unregistered: 'placeholder'`. | `icons.spec`, `kit-icons.spec`, story |
| AC-2 | `lc-switch` `describedBy` (string of ids): the inner button's `aria-describedby` is the help id first, then the given ids; without `helpText` only the given ids; empty or unset: unchanged from 3.60.1 (absent, or the help id alone). Changing the input updates the attribute. | unit |
| AC-3 | Story: disabled switch in a list, with the reason in a sentence below the list (German); axe passes; the reason is in the switch's computed description. | story, axe |

### Item 2 · finance-intelligence kosten-prove-2026-12-14 row 1 (`lc-table`)

| ID | Criterion | Verified by |
|---|---|---|
| AC-4 | With `idKey="key"` and `currentRowKey="100620"` exactly the row whose id (compared as text, like selection) equals it has `aria-current="true"` on its `<tr>` and a 3 px bar at its inline-start edge in `--color-primary-600`; other rows have no `aria-current`. The bar is 3:1 against the row ground (plain, striped even, hover, selected), light and dark; cells keep their ink and their column x-positions (±0.5 px with and without a current row). | unit, story + `--measure`, computed contrast |
| AC-5 | Works with `striped`, `bordered`, `hoverable`, `clickable`, `selectable`, tree mode, row densities, and RTL (bar on the physical right). In forced colours the bar is a system colour. | unit, story at 360 px (horizontal scroll) and 1280 px, forced-colors check |
| AC-6 | A new `currentRowKey` moves the mark without recreating rows (focus, scroll, selection kept). An unknown key, `undefined`, `''` or no `idKey` marks nothing and throws nothing. Sort, filter and paging move the mark with its row. | unit |
| AC-7 | Without the input, the table's DOM and CSS output equals 3.60.1. Story with German supplier names; axe passes. | unit, `--compare`, axe |

### Item 3 · finance-intelligence fragen-2026-12-15 rows 2–7

| ID | Criterion | Verified by |
|---|---|---|
| AC-8 | `lc-app-page` `asideFill` (default `false`): with `true` and a page taller than the screen, at 1280 and 1440 px in `lc-app-shell`, the aside stays in view when the page scrolls by 1000 px (bottom at the viewport bottom ±1 px, top not under the header), its content scrolls inside it, and a bottom-aligned `lc-chat` input stays visible. Default: aside DOM and CSS unchanged. | story with `lc-chat`, `--measure` at scrollY 0 and 1000 |
| AC-9 | With `asideFill`: the aside keeps its name, tint and hairline; the document gets no overflow rule; focus rings of controls at the aside edge are not clipped; below 1280 px still hidden; CSS only, so it holds in prerendered HTML. | unit, shot, prerender |
| AC-10 | `lc-app-shell` slot `[shell-bottom-bar]` above `lc-bottom-nav` below 1024 px: content stands directly above the bar inside the safe-area insets; `--lc-app-shell-bottom-clearance` grows by the slot's measured height, so the page's last line stays reachable (scrolled to the end, last content bottom ≤ slot top) at 360 and 768 px, 100 % and 200 % text; the hook still wins. Empty slot: layout and DOM as 3.60.1. | story + `--measure`, unit |
| AC-11 | Story with an `lc-alert` and two actions in the slot (German): targets ≥44 px; `OverlayInsetsService.bottom` includes the slot, so `lc-toast-outlet` stands above it; hidden from 1024 px and in print like the bottom nav (assumption A5); works with and without `[shell-bottom-nav]`. | story, `app-shell.toast-offsets.spec` extended |
| AC-12 | `lc-chat` `stoppable` (default `false`) with `isStreaming`: the send button is replaced in place and size by a stop button named `stopLabel`; click, Enter and Space emit `stopRequest`; enabled with an empty field and with `sendDisabled`; the send button returns when streaming ends. While stop shows, Enter in the field sends nothing and the text stays (A4). | unit |
| AC-13 | Keyboard: after Send by keyboard, focus is never on `<body>` while the button changes to stop and back (same element or focus moved to the field). `stopLabel` has an English default; German story („Antwort stoppen“ or similar) at 360 px; axe passes. Without `stoppable` the DOM is as 3.60.1. | unit (focus), story, axe |
| AC-14 | `lc-chat` template `#messageFooter` (context `{ $implicit: ChatMessage }`) renders below each message's content, with the built-in markdown and with `#messageTemplate`. Without it no element is added (DOM as 3.60.1). Focus order: message text, footer controls, next message. | unit |
| AC-15 | The footer is not part of the live announcement (`announcement()` and the announcer region never contain its text). Behaviour on the streaming message (footer hidden until it completes, or shown) is stated in `design.md` and tested. | unit |
| AC-16 | Styling hooks for headings, lists and tables inside the message content are documented (JSDoc and story); each default equals today's look. Story, German: answer with h2/h3, lists, a table and a footer of two link buttons at 360 px (table scrolls inside the bubble, no page overflow), light and dark. | story, shots, axe |
| AC-17 | `lc-toolbar` `inset` (default `true`): with `false`, inline padding is 0 at `compact`, `cosy` and `comfortable` and at 200 % text; the first control's inline-start edge equals the title's and the cards' edge (±0.5 px) at 360, 1280 and 1440 px, LTR and RTL; block padding unchanged. Default: computed styles equal 3.60.1 (14 px at `cosy`). | story with page title + toolbar + cards, `--measure`, unit |
| AC-18 | `inset=false` with a painted background or a border: the rule (keep the padding, or controls never touch the painted edge) is stated in `design.md` and shown in a story. | story |
| AC-19 | `lc-drawer` slot `[drawer-header-end]` between heading and ×: focus order heading, slot, ×; on one line the slot content stands on the heading's baseline; when narrow it wraps below the heading, × stays at the end, no horizontal overflow in a 360 px drawer with German texts („Frühere Gespräche“ + a figure). Empty slot: header DOM and size as 3.60.1. | unit, story + `--measure` |
| AC-20 | Story with a link button and a quiet figure in the slot; axe passes; without `heading` (floating ×) the behaviour is stated. | story, axe |

### Item 4 · finance-intelligence fragen-2026-12-15 rows 8–9 (`lc-chat`)

| ID | Criterion | Verified by |
|---|---|---|
| AC-21 | An optional size input (requester proposes `size: 'sm' \| 'md' \| 'lg'`) makes send, attach and stop measure ≥44 × 44 px (visible box) below 1024 px and unchanged from 1024 px. Default: 32 × 32 px at every width, as 3.60.1 (A6). Story at 360 px with attach, counter and send in one row, German counter, no overflow. | `--measure`, story, axe |
| AC-22 | `characterCountFrom` (number, share of `maxLength`, default `0.8`): counter and live-region stage follow it; with 0.9 and `maxLength` 4000 the counter appears at 3,600 and not at 3,599, is announced once when crossed and once at the limit. Values outside 0…1 clamp (0 = always visible). Default behaviour as 3.60.1. | unit |
| AC-23 | `{n}` and `{max}` in the counter and its announcement use `Intl.NumberFormat(locale)`: `de-DE`, 4000, 3612 characters, `characterCountLabel` German: „3.612 von 4.000 Zeichen“; `en-US`: „3,612 of 4,000 characters“; an invalid locale falls back to plain digits without throwing. Counts below 1000 read as before („420 von 500 Zeichen“). Story in German. | unit, story |

### Item 5 · life-os st-statement-import (ST-1…ST-9)

| ID | Criterion | Verified by |
|---|---|---|
| AC-24 | ST-1: the app can give each selected file a state (`waiting`, `uploading`, `reading`, `done`, `failed`) and a progress 0…100. Each row names its state in words, not by colour alone, and shows a per-row `lc-progress-bar` (name = file name, value) while progress is given. State words are inputs (English defaults, German verified). Without any state the list is as 3.60.1. | unit, story EN+DE at 360 and 1280 px |
| AC-25 | ST-1: with states set, a count line („3 von 5 fertig“, localisable) and one overall `lc-progress-bar` appear inside the component, 100 % when all are done; failed files are counted. Hidden without states. | unit, story |
| AC-26 | ST-1: a failed row has a retry button (≥44 px, name includes the file name, localisable) that emits an output with the file; remove works in every state. Files are addressed by identity, not by name, so two files with the same name stay distinct and rows keep their DOM and focus when another row changes. | unit |
| AC-27 | ST-1: one polite live region speaks state changes (once per file and change), never progress ticks; the list has `aria-busy` while any file is uploading or reading; focus does not move when a state changes. | unit, axe |
| AC-28 | ST-2: new `lc-month-grid` with `year`, `months: { state, label }[]` (12), `monthClick`, `stateLabels`; states covered, missing, before the first statement. 12 cells, each a button ≥44 × 44 px at 360 px (no horizontal overflow at 200 % text, German month names), at 1024 and 1280 px. | unit, story + `--measure` |
| AC-29 | ST-2: every state differs by shape and by words in the accessible name („März 2026, fehlt“), not by colour alone; text 4.5:1, state shapes and focus ring 3:1, light and dark; forced colours use system colours; the accessible name contains the visible text (WCAG 2.5.3). | computed contrast, forced-colors shot, axe |
| AC-30 | ST-2: keyboard model (Tab and arrows, stated in `design.md`) is tested; `monthClick` emits month and state; short or missing `months` entries render neutral without throwing; month names follow a `locale` input; all 12 cells are in the prerendered HTML. Entry point `@lifecorner/angular-ui-kit/month-grid` (stub, `index.ts`, line in `src/index.ts`), both READMEs, manifest entry. | unit, prerender, build, `npm run test:tools` |
| AC-31 | ST-3 and ST-7: opt-in display of rejections in the dropzone (the default shows nothing, as 3.60.1): per rejected file one message naming the file with its reason from localisable `rejectionLabels` (English defaults), announced politely, cleared on the next selection. | unit, story DE |
| AC-32 | ST-3 and ST-7: `maxFiles` (default unlimited) rejects files beyond the count, selected ones included, with code `count`; an opt-in input rejects 0-byte files with code `empty`; both go through `fileRejected` (`FileUploadRejectionCode` gains `'count'` and `'empty'`), before `filesSelected`. `multiple=false` unaffected. | unit |
| AC-33 | ST-3: public `open()` opens the picker like the zone does (synchronous `input.click()`, so user activation holds), does nothing while `disabled`; documented with an own-button example. | unit |
| AC-34 | ST-4: the MCP manifest text for `lc-list` prints `busy`, `disabledReason` and `tooltip` (with their JSDoc) in the `ListItem` type, and `busyLabel` refers to `ListItem.busy`. Docs only, no behaviour change. If the fix is the extractor, it must not change other components' output except by the same inherited members. | `npm run test:tools`, manifest grep |
| AC-35 | ST-5: an input (or slot) hides the generated „Accepted:“ and „Max:“ lines; then the zone's accessible name is the `hint` alone, while `accept` and `maxSizeBytes` are still enforced and the native input keeps `accept`. Default: both lines shown and in the name as 3.60.1. | unit (name), axe |
| AC-36 | ST-6: `removeFileAriaLabel` accepts `{name}` („Remove {name}“, „{name} entfernen“); without it the name is appended as today („Remove file bericht.csv“). Both tested; German story. | unit |
| AC-37 | ST-8: with `actionsLayout="stacked"` and built-in actions, the primary (or link) comes first in DOM, focus order and view; the secondary follows. `inline` (wide and narrow), `actionsStyle="equal"` and projected actions are unchanged. At 360 px the rows are equal width and 44 px with `actionSize="lg"`. | unit (DOM order), story DE |
| AC-38 | ST-9: `secondaryDisabled` (default `false`) and `secondaryDisabledReason` (default `''`) behave like the primary pair: disabled, reason reachable (same mechanism as `primaryDisabled`), no `secondaryClick`, the same dev warning when disabled without a reason. | unit |
| AC-39 | ST-9: the JSDoc of `primaryLabel`, `secondaryLabel`, `linkLabel` and the story say that `[slot='actions']` replaces all built-ins, and that `secondaryLabel` is not rendered beside projected actions (A9). | JSDoc, story, manifest grep |

### Backlog 084 (owner decision 2026-12-16)

| ID | Criterion | Verified by |
|---|---|---|
| AC-40 | 084-B1: every `lcTooltip` panel of the story `on-icons` (first button too) ends within the viewport at 360 px at 100 % and 200 % text (right edge ≤ viewport width). Tooltips that already fit at 100 % text stay pixel-identical (the overlay is shared). | story `--measure`, `--compare` of the tooltip stories |
| AC-41 | 084-B2: `lc-empty-state iconTone="primary"` at 100 %, 150 % and 200 % text keeps the ratio of circle to icon (48 : 24 at 100 %) within ±1 px; at 100 % it is pixel-identical to 3.60.1; the icon is not clipped; contrast and forced colours as 3.15. | story + `--measure`, `--compare` |
| AC-42 | 084-B3: `npm pack --dry-run` of the build lists no `*.spec.ts` (the 11 files in `src/styles` are out, 462 → 451 files); `src/styles/**/*.scss`, tokens, assets and `icon-names.json` are still in, and the `./styles` and `./styles/*` exports resolve. The specs still run in the repo. | pack log, build, compat check |

### Bundle-wide

| ID | Criterion | Verified by |
|---|---|---|
| AC-43 | Unchanged defaults: with every new input unset and every new slot empty, the stories of switch, table, app-page, app-shell, chat, toolbar, drawer, file-upload, next-step-card, list and empty-state are hash-identical to the 3.60.1 baselines at 360 and 1280 px, light and dark. Exceptions, each with an AC: counter grouping (AC-23), stacked order (AC-37). | `story-shots --compare` |
| AC-44 | Every new input, slot, method and output has JSDoc with `@default`, an argType with `description` and `table.defaultValue`, and a story; the manifest regenerates. CSS-only items (AC-4 to AC-9, AC-17, AC-19, AC-37, AC-41) hold in prerendered HTML. | `npm run test:tools`, prerender, compat check |
| AC-45 | Light and dark, `forced-colors` and `prefers-reduced-motion` (progress bars) work for every new visual; the changelog names each gap ID with its page, the measured values and the three default changes. | review, changelog |

## Constraints

- Peer range `^21.0.0 || ^22.0.0` unchanged, no new runtime dependency (`lc-progress-bar` in `lc-file-upload` is inside the package, imported by package path), no API break.
- Gap IDs and names the requesters wrote (`describedBy`, `currentRowKey`, `asideFill`, `[shell-bottom-bar]`, `stoppable`, `stopRequest`, `stopLabel`, `#messageFooter`, `inset`, `[drawer-header-end]`, `characterCountFrom`, `rejectionLabels`, `maxFiles`, `open()`, `secondaryDisabled`) are fixed: their tests are written against them. Names the requesters left open belong to the designer.

## Assumptions

- A1 `describedBy` puts its ids after the help id (requester's accepted-when), unlike `lc-checkbox`'s `ariaDescribedBy` before it. A2 In RTL the table bar sits on the physical right (requester's „end edge“ read as the inline-start edge mirrored).
- A3 Sizes of the bundle: ST-2 (new component) is the natural cut if the designer judges the bundle too big for one design and one review; it would go back to the inbox unchanged.
- A4 Today Enter sends while streaming. With `stoppable` the requester's „Enter still does not send“ is read as: Enter sends nothing while stop shows.
- A5 `[shell-bottom-bar]` is a phone and tablet slot like the bottom nav: hidden from 1024 px and in print.
- A6 Send size is the opt-in input route (the requester's first option); a 44 px default below 1024 px would change today's default.
- A12 The counter groups with `locale`, whose default is `de-DE`, so counters of 1000 and more change by default. Only finance-intelligence uses `maxLength` (3.53, its own request); the old text was a defect for a German interface. Changelog *Changed*.
- A7 ST-8 changes today's `stacked` order on purpose (as the kit's own `equal` style already does and the requester asks); changelog *Migration*: a test that pins the old order must change.
- A8 ST-3 and ST-7 are opt-in (an always-on message would double the apps' own alerts; 0-byte files may be legitimate). Widening `FileUploadRejectionCode` can break an exhaustive `switch`: named in *Migration*.
- A9 `secondaryLabel` is not rendered beside projected actions: a card that sets both today would gain a button.
- A10 ST-6's premise (every remove button reads „Remove“) is wrong since 3.x (F-21, `file-upload.remove-target.spec`); only the word order is missing. ST-4: `busyLabel` is already printed as an input; the missing part is the inherited row members.
- A11 Backlog rows folded: 084-B1, 084-B2, 084-B3 (deleted from `BACKLOG.md`). No other backlog row exists.

## Open questions

None.
