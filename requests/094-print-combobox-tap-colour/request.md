# Request 094: A light form for print, the plain combobox, the colour of a tap, and the whole backlog of 4.2

- **From:** bundle (owner, finance-intelligence)
- **Received:** 2026-12-28
- **Gap IDs:** backlog 093-n1 to 093-n27; FI-18 (row 30 of the requester's gap list)
- **Referenced files:** `/private/tmp/claude-501/s/686858873115/scratchpad/notes/kit-inbox-4.md` (item 2, copied below in full); the sources of the rows are in `/Users/eric/Documents/Projekte/life-cockpit/lc-design-system/requests/093-phone-lists-contrast-large-text/` (`review-wp1.md` to `review-wp6.md`, `build-wp1.md` to `build-wp6.md`)
- **Kit version at intake:** 4.2.0

## Requirement (verbatim)

**Bundle of 2 collected requirements**

Started by the owner on 2026-12-28 16:38: one request and one version for all items. Each item keeps its requester (from:), its directory (dir:) and its date.

### Item 1 (backlog of 4.2.0)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-28 16:38

Owner, 2026-12-28, in reply to the status of 4.2.0, which named what waits for the next bundle (the 27 smaller rows of the backlog and the wish of finance-intelligence for the colour of a tap): "alles umsetzen". So every row of `requests/BACKLOG.md` belongs to this version:

| ID | Component | Finding | Source |
|---|---|---|---|
| 093-n1 | `lc-list` | An end part below the text still stacks badge over action (`link-rows-with-action-de` at 360 px: 137 px high): CSS cannot know that the part has wrapped, and a row direction would make it wider beside the text | 093 review-wp1.md R-1-5; 4.1.0: yes |
| 093-n2 | `lc-sidenav` | English names on the docked rail at 200 % text break without a hyphen („Dashbo / ard“, „Document / s“): Chromium does not hyphenate a word with a capital letter, and `design-frame.md` does not name the navigation among the places of `hyphenate-capital`. Tried: `@include mix.hyphenate-capital;` in the label of `large-text-rows` (`_sidenav-docked.scss`): at 1280 px and 200 %, 15 stories, breaks inside a word without a hyphen 25 → 17 of 56, names as high as before, 0 cut, page +0; the rest are lines without room for the hyphen. Nothing changes at 100 % | 093 review-wp2.md R-2-5; 4.1.0: yes |
| 093-n3 | `lc-gauge` | A value of five or more figures or with a long unit laps 2 px over the ends of the scale in `md` and `lg` („40000 €“ of „1000000 €“); only extreme data shows it, and `formatValue` with a short form („1 Mio. €“) avoids it | 093 review-wp3.md R-3-5; 4.1.0: yes |
| 093-n4 | `lc-stacked-bar-chart` | At 100 % text many long names or totals under and over the columns lie over each other (12 columns with names of about 20 letters at 360 px); `orientation="horizontal"` avoids it, and thinning the names out at 100 % would change charts that are right today | 093 review-wp3.md R-3-6; 4.1.0: yes |
| 093-n5 | `lc-pipeline` | At 200 % text in a column of about 105 px a label has 24 px beside its node and breaks letter by letter (the story at 360 px and 200 %): a label below its node would have the whole column · the JSDoc of `orientation` could name the room a horizontal line needs (five steps 172 px in `md`; `orientation="vertical"` or cards below each other on a phone) · without `activeStep` a line in columns at 360 px and 100 % text stays wider than its column (page +84 and +306; two cards side by side give 122 px): letting it measure its place at every text size brings both to 0 but changes lines that are right today (`long-labels-de` in a centred place 550 × 89 → 256 × 141 px), so it waits for a major version; `orientation="vertical"` is the way out | 093 review-wp3.md R-3-8, R-3-9, *Round 2*, build-wp3.md; 4.1.0: yes |
| 093-n6 | print: `.lc-band`, `.lc-frame`, `lc-avatar`, `lc-badge`, `lc-button`, `lc-pipeline`, `lc-gantt-chart`, `lc-icon-tile`, `lc-progress-bar`, `lc-calendar` | Print has no light form for what is dark in both themes. Without background graphics the texts on fills that are dark in both themes (`.lc-band`, `.lc-frame`, avatar, solid badge and button) print at about 2.6:1, in the light theme too (`hero--default` 2.7:1), and the fills are missing on paper: nodes and connectors of `lc-pipeline`, bars of `lc-gantt-chart`, icon tiles, the fill of progress bars, calendar entries (only the weight of a label tells done from coming). `print-color-adjust: exact` brings back the pipeline's nodes (tried) and the texts (12.2:1), but takes the choice from the person who prints and covers 46 % of a sheet with ink: the way is one light print form of both classes (ground, texts, logo and buttons together) and a decision per component. Safari's print is not measured | 093 review-wp2.md R-2-2 (backlog part), review-wp3.md R-3-7, review-wp6.md *Round 2* and *Not for this version*, build-wp6.md *Open points*; 4.1.0: yes |
| 093-n7 | `lc-combobox` (without `showArrow`) | After a choice, typing appends to its label („4713 Construction“ + „Sa“, then „No results“; „Juli 2026Sa“ in a month field), and leaving the field keeps that text while the value is still the choice. A field that is emptied with Backspace stays empty after the focus leaves it while the value is still set (the × is there and the list marks the choice): a form saves what nobody sees. With `showArrow` the choice is marked, the text is selected on opening and set back on leaving; the plain field is in use, so changing it needs a decision | 093 review-wp4.md R-4-1 (b), (c), R-4-7 (plain field), *Round 2*; 4.1.0: yes |
| 093-n8 | `lc-combobox`, `lc-search-input` | A placeholder is cut in the middle of a letter at 128 px („Find a projec“), and in the pool's search of `lc-assignment` at 360 px and 200 % text („Elemente s“): `text-overflow: ellipsis` | 093 review-wp4.md *Open points decided without a change*, review-wp1.md *Round 1*; 4.1.0: yes |
| 093-n9 | `lc-gallery` | „Next“ pressed by keyboard up to the last picture disappears with the focus on it: the focus is on the body, though the arrow keys work and the next Tab enters the view. Move the focus to the view, as an arrow key does now | 093 review-wp5.md R-5-8; 4.1.0: yes |
| 093-n10 | `lc-popover` | A click beside both closes the list of a field and the popover around it at once; one layer per click would match Escape | 093 review-wp5.md R-5-9; 4.1.0: yes |
| 093-n11 | `lc-bottom-nav`, `lc-header` in the demo, story `chat--padding-hooks-de` | At 320 px and 200 % text: the bottom bar's „Über\|sicht“ breaks without a hyphen · the avatar of the demo's header touches both edges · the story sets a grid of 300 px (page +12) | 093 review-wp6.md *Not for this version*; 4.1.0: yes |
| 093-n12 | `lc-accordion` in a scrolling `lc-modal` or `lc-drawer` | Firefox leaves 11 to 15 px of a focused field below the edge of a scrolling dialog after an accordion section opened (Enter in a field above: 580–622 of 607 at 360 × 640), with and without the kit's rule and with reduced motion: a race in Firefox, a plain `<details>` in a scrolling box shows it in some runs too, while a click, a tap and a submit by script centre the field in 36 of 36 runs · while the address names a target in a section, that section also opens at once by its header | 093 build-wp6.md *Open points*, review-wp6.md *Round 2* (backlog); 4.1.0: yes |
| 093-n13 | `lc-list` (story `list--settings-menu`) | The "›" button at the end of each row has only "›" as its accessible name: the story sets `action: '›'` and no `actionAriaLabel`, so a screen reader reads a bare chevron. Give each row of the story an `actionAriaLabel` ("Open General") and let the JSDoc of `action` say that a symbol needs one | 093 review-wp1.md open point 5 (l. 83); 4.1.0: yes |
| 093-n14 | `lc-card`, `lc-assignment` | In a card on a phone the title starts at 34 px and the headings of the assignment at 29 px (both at 34 px at 1280 px) | 093 review-wp1.md *Round 2*; 4.1.0: yes |
| 093-n15 | `lc-assignment` | In the row of tiles on touch the tallest item sets the height, so up to 80 px stay empty under the first items (320 px, 200 % text, story `de`) | 093 review-wp1.md *Round 2*; 4.1.0: yes |
| 093-n16 | `lc-avatar-group` | At 320 px and 200 % text beside a single word of 185 px without a hyphen the row is 26 to 34 px too wide (accepted limit of the fix: at 360 px the text keeps 114 to 185 px). `avatar--fixed-size-large-text` stays at 2 + 2 faces | 093 review-wp1.md R-1-1; new in 4.2 |
| 093-n17 | `lc-list` (flat, in columns) | The last row of a column group keeps its divider (`list--headings-in-columns`) | 093 build-wp1.md *Open points* 2; 4.1.0: yes |
| 093-n18 | `lc-calendar` | In a month on touch at 768 px the hit area of a day's number reaches 4 px out of its cell | 093 build-wp1.md *Open points* 2 (AC-17); 4.1.0: yes |
| 093-n19 | `lc-description-list`, `lc-timeline` (stories) | At 320 px and 200 % text: `long-terms-short-values` page +24 px and `figure-tiles` +96 px (the stories' own markup), `timeline--entry-tones` +2 px (`lc-badge`), `row-actions-de` action text 10 px over its box | 093 build-wp1b.md *Open points*; 4.1.0: yes |
| 093-n20 | `lc-table` | A table in a box as wide as its content (a flex row, `inline-block`) with short columns and one caption word wider than all of them gets narrower: a caption of one word over two columns 136 → 120 px, broken inside the word without a hyphen at 100 % text. The alternatives lose letters (WCAG 1.4.4) or make the scroll area flip on and off. `min-inline-size: 16rem` on `lc-table` cures it (254 px, one line); no story, demo page or known consumer shows it, and the changelog of 4.2.0 names it | 093 review-wp1b.md *Round 2*; 4.1.0: partly (a caption of several words was as narrow) |
| 093-n21 | `lc-sidenav-placeholder` | `showCollapseToggle` of `lc-sidenav` draws a row at the bottom that the placeholder has no input for | 093 build-wp2.md *Open points*; 4.1.0: yes |
| 093-n22 | `lc-header` | `.lc-menu__header` in `header.component.scss` has no element in the kit's templates (a dead rule) | 093 build-wp2.md *Open points*; 4.1.0: yes |
| 093-n23 | `lc-menu` | A menu at the left edge of the window stands 0 to 7 px from it (the CDK overlay) | 093 build-wp5.md *Open points*; 4.1.0: yes |
| 093-n24 | `lc-stepper` | Between 608 and 800 px the row form breaks long labels without a hyphen (`--horizontal-de`: „Koste\|nstell\|e“); nothing is cut and the page is not wider, from 840 px none · two vertical steppers side by side are 160 px too wide at 360 px and 200 % text | 093 review-wp4.md *Round 2*, build-wp4.md *Open points*; 4.1.0: yes |
| 093-n25 | `lc-file-upload` | Beside a long text at 320 px and 200 % text its longest word asks for more than the least width (216 px in `--with-restrictions`, 320 px in `--image`): page +87 px and +191 px | 093 build-wp4.md *Open points*, review-wp4.md *Round 2*; 4.1.0: yes |
| 093-n26 | `lc-combobox` | ArrowUp with nothing highlighted goes to the last option but one (with `showArrow` and a choice, to the choice) | 093 build-wp4.md *Open points*, review-wp4.md *Round 2*; 4.1.0: yes |
| 093-n27 | fields (`::selection`) | Selected text on a dark page: headless Chrome 159 paints it light grey under light text (1.3 : 1 in a field; a page without the kit shows the same, 1.43 : 1). The kit sets no `::selection`; WebKit has 6.2 : 1 and Firefox 5.9 : 1. Very likely it is the browser's light system colour in a headless run, but nobody has looked at a dark page in a normal Chrome window. Look once; only if it shows there, decide on a rule (it would replace the colour the reader chose in the system) | 093 review-wp4.md *Round 2* (old point 1); 4.1.0: yes |

### Item 2 (20261228-090404-53307)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/kit-4
date: 2026-12-28 09:04
file: /private/tmp/claude-501/s/686858873115/scratchpad/notes/kit-inbox-4.md

Row 30 of the gap list: the colour of a tap. Collect for the next bundle.

File content (`kit-inbox-4.md`), called **FI-18** in this request:

One more wish from the conversion to 4.1.0 (row 30 of the gap list). It does not block the consumer.

**`styles` (reset), the colour of a tap.** On Android every tap flashes in the light blue of the browser (`-webkit-tap-highlight-color`), which belongs to no theme. The kit switches it off for `lc-bottom-nav` and `lc-provider-button` only. Where a whole card or row is the target (`lc-card` with `interactive`, `lc-list` with `link`), that is an area of about 350 x 400 px, and for a moment it lies over the window that opens. *Wanted:* the reset sets a quiet tint of the brand, or the kit has a role for a tap. *Accepted when:* on a phone with touch, a tap on an interactive card and on a linked row shows no browser blue, in both themes, and the components that switch it off keep doing so. Our interim: `:root` sets it to 12 % of `--lc-mark`.
