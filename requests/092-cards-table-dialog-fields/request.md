# Request 092: Gaps found while moving to 4.0, and everything still open from 3.65 (cards, next-step card, table, dialog, fields, sizes, sidenav)

- **From:** bundle (life-os, finance-intelligence, owner)
- **Received:** 2026-12-26
- **Gap IDs:** K4-1 to K4-8, G-BA-avatar-size, G-CC-icons, CC-4 to CC-16, DP-1 to DP-22 (life-os); quellen-2026-12-21 rows 3 and 4, desktop-2026-12-22 rows 6 to 17 (finance-intelligence); 090-s1, backlog 091-n1 to 091-n12, 089-n1, 089-n5, 090-n1 to 090-n5 (owner)
- **Referenced files:** /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/048-column-mapping/docs/ux/gaps/quellen-2026-12-21.md (rows 3, 4); /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/desktop-konzept/docs/ux/gaps/desktop-2026-12-22.md (rows 6 to 17); /Users/eric/Documents/Projekte/life-cockpit/life-os/docs/ux/concepts/bank-accounts.md (section 6.1d); /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/005-contract-discovery/docs/ux/concepts/contract-candidates.md; /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/012-desktop-pages/specs/012-desktop-pages/kit-gaps.md; requests/090-desktop-layout-assignment-touch-targets/review.md (round 3, finding 12); requests/BACKLOG.md
- **Kit version at intake:** 4.0.0

## State in 4.0.0 at intake

Items 2 to 8 were written against 3.65.0 or earlier. The dispatcher read the code of 4.0.0 for each point on 2026-12-26. This was reading, not measuring in a browser: use it as a start and verify what a criterion depends on. Nothing here is part of the requirement.

| State in 4.0.0 | Points |
|---|---|
| Looks done, confirm and answer in *Resolution* | 090-s1 (`date-range-picker.component.scss`, from l. 243) · quellen 4 (only the pool cuts the sample) · desktop 6 (`panelRole` of the drawer), 7 (`WaterfallItem.color`), 8 (`rowClickable`), 10 (the pipeline breaks only words wider than the step), 11 (`bar.footer`), 12 (`showTargetLabel`), 13 (lighter primary bars, 3:1), 14 (`group` per `BarChartItem`), 15 (`focusRow`), 16 (`titleLoading`), 17 (the body of modal and drawer becomes a named tab stop) · G-CC-icons · CC-4 (`--lc-field-line`) · CC-16 (the hover tints the ground) · DP-1 (`--lc-page-header-padding-block`) · DP-2 (the neutral row is `--lc-surface` with a hairline) · DP-14 (the token is gone) · DP-15 (`fullWidth`, wraps at enlarged text) |
| Done in part | quellen 3 (`poolShows` is `'free'` by default, but a slot still holds an `lc-select`; look at groups, chip and required state against row 3 a to d) · CC-5 (`--lc-track` is 13 % of the brand, not 3:1 to the card) · CC-7 (the text wraps at 200 %; the toast is light by the decided look of 4.0, so only an optional inverse look fits) · DP-3 (the row has a fixed smallest height of 5rem, no hook) · DP-6 (`showRestrictions`, `acceptedLabel`, `maxSizeLabel` exist; no `reset()`, no way to hide the list) · DP-11 and CC-12 (avatar sizes are 24, 32, 40, 48, 64; 28 and 56 are missing) · DP-18 (`focusRow` exists; no `rowHeaderKey`, no focusable scroll area, no density of its own) |
| Not clear from the code, look at it in the browser | desktop 9 (`.lc-sidenav__sr-only` is absolute, no `position: relative` seen on the item) · CC-8 · CC-9 (the head has a line below, no option for dividers) · DP-7 · DP-12 · DP-13 · DP-16 · DP-17 (`radio.component.ts` from l. 249 sets `checked` in an effect on the value of the group) |
| Open | K4-1 to K4-8 · G-BA-avatar-size · CC-6 (the modal is `position: fixed; z-index: 1000` in the layer of its parent) · CC-10 · CC-11 · CC-12 (outline button of 44 px) · CC-13 (`truncateTitle` is `nowrap` with an ellipsis) · CC-14 · CC-15 (`card.component.scss` about l. 380 to 425: `padding-inline: 8px`; the same rule holds the radius of K4-1) · DP-4 · DP-8 (`role="status"` always) · DP-9 · DP-10 · DP-19 · DP-20 · DP-22 |
| Not in the kit any more | DP-5 and DP-21: the horizon left the kit with 4.0 and lives in the LifeCorner repository. Answer them in *Resolution*; nothing to build here, and no change in that repository |

The agents' memory holds names and values from 3.x (`--color-…`, `--spacing-…`, old inputs, measured sizes). 4.0 renamed or replaced many of them (`--lc-…`): check against the code before you use one. The list of names is in `libs/angular-ui-kit/schematics/v4/api.js` and `tokens.js`, the look in `requests/091-version-4/design.md`.

## Requirement (verbatim)

# Bundle of 10 collected requirements

Started by the owner on 2026-12-26 15:04: one request and one version for all items. Each item keeps its requester (from:), its directory (dir:) and its date.

## Item 1 (20261222-182914-follow-ups-090)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-22 18:29

Follow-ups 090-s1 of request 090: the trigger of lc-date-range-picker shows no visible focus in forced colours (WCAG 2.4.7, older than 3.65); details in requests/090-desktop-layout-assignment-touch-targets/release.md Open items and review.md round 3, finding 12.

## Item 2 (20261222-231843-42823)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/048-column-mapping
date: 2026-12-22 23:18
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/048-column-mapping/docs/ux/gaps/quellen-2026-12-21.md

rows 3–4 (quellen-2026-12-21): look request lc-assignment form A „Zuordnungsliste“ (canvas Quellen boards 217–219) and no truncated slot values on the phone

## Item 3 (20261223-100457-88503)

from: finance-intelligence
dir: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/desktop-konzept
date: 2026-12-23 10:04
file: /Users/eric/Documents/Projekte/usm/finance-intelligence/.claude/worktrees/desktop-konzept/docs/ux/gaps/desktop-2026-12-22.md

rows 6–17 (desktop-2026-12-22), meant for kit 4.0: check each row against feat/4.0-prototype first, rows 8 and 13 may be answered there. Rows 1–5 are delivered in 3.65.0. First 17 (lc-modal and lc-drawer body without a keyboard stop, WCAG 2.1.1), 10 (lc-pipeline breaks short words since 3.64, look) and 6 (lc-drawer without overlay: role and scroll lock)

## Item 4 (20261223-121759-56293)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/005-contract-discovery
date: 2026-12-23 12:17
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/005-contract-discovery/docs/ux/concepts/contract-candidates.md

G-CC-icons: add the Tabler outline icons `checklist` and `stack-2` to the kit's inline icon set (BUNDLED_ICONS, ICON_CHECKLIST, ICON_STACK_2). The approved boards of contract-candidates use them for the open coverage card and the line of a payment collector; both are missing in 3.65.0. Not urgent: until then the app draws `clipboard` and `folder`.

## Item 5 (20261224-113008-40098)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os
date: 2026-12-24 11:30
file: /Users/eric/Documents/Projekte/life-cockpit/life-os/docs/ux/concepts/bank-accounts.md

G-BA-avatar-size: lc-avatar needs a documented way to set its size from CSS, e.g. custom properties `--lc-avatar-size` and `--lc-avatar-font-size` read by every size class, with today's values as the fallback (no visual change without them).

Why: the account rows on the Finances page (section 6.1d) stack inside a container query when the text is at 200 % (WCAG 1.4.4). There the avatar must stay 32 px with 12 px initials so that the amount still fits. `size` is an input, so a container query cannot change it, and `size="sm"` is 2rem, which grows to 64 px at 200 % text. In 3.65.0 only the colours, the ring and the square radius have custom properties.

Today's workaround in LifeCorner: `.lc-finances-accounts ::ng-deep .lc-avatar.lc-avatar { width: 32px; height: 32px; font-size: 12px; }` in libs/ui/finances/src/finances-page/finances.page.css. It is removed once the kit has the hook.

Wanted: works for image, initials, person fallback, square shape and member colours, and the status dot keeps its proportion; settable on the avatar or an ancestor; documented in the props docs; a story at 200 % text. Not urgent, nothing is blocked.

## Item 6 (20261224-220527-65067)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/005-contract-discovery
date: 2026-12-24 22:05

CC-4 to CC-13, found in the proof of spec 010 (contract candidates) with kit 3.65.0. Most important first: CC-4 (outline button border) and CC-5 (progress track) are contrast gaps, CC-6 is a layer bug. The table below is complete; no other file is needed.

**Proof round (2026-12-24, kit 3.65.0). Owner decision: request now, spec 010 does not wait.** Requested the same day with `lc-request.sh --from life-os`; the icons `checklist` and `stack-2` (G-CC-icons) wait in the inbox since 2026-12-23. The app keeps what it has and builds nothing locally. Contrasts are measured in the screenshots of the contract list.

| Gap | Component | What is missing | Proposal |
|---|---|---|---|
| CC-4 | `lc-button` `variant="outline"` | The border is hardly visible: 1.6:1 on a white card, 2.1:1 on a dark one. Every answer („Stimmt“, „Kein Vertrag“) is such a button | A border of at least 3:1 on page and card, light and dark |
| CC-5 | Progress bar in `lc-next-step-card` (and `lc-progress`) | The empty track cannot be seen on the card: 1.01:1 light, 1.1:1 dark, so 18 of 30 looks like a short line | A track that stands out from every card tone, or a thin outline of 3:1 |
| CC-6 | `lc-modal` | It stays in the layer of its parent, so a dialog opened from a sticky column lies below its neighbour | Open it in the browser's top layer (`<dialog>` `showModal()` or the popover API) |
| CC-7 | `lc-toast` | Light with a grey "Undo", where every design draws it dark with one clear action; at 200 % text the sentence is cut | A dark (inverse) toast with the action in the accent colour; text wraps at 200 % |
| CC-8 | Tones | „Bestätigt“ in the success tone reads olive-grey; the outlined badge and the alert tone are paler than drawn | Check the success, badge and alert tones against the brand palette |
| CC-9 | `lc-modal` | Title size and the dividers of head and footer differ from the drawn dialogs | One documented form for a small dialog, with and without dividers |
| CC-10 | `lc-description-list` | No action and no avatar per row (facts with "Correct"), so the app has a plain `<dl>` | A slot per row for one action and one leading avatar |
| CC-11 | `lc-sidenav` | An entry with children is never a link, and an entry without an icon does not keep the icon column | A parent may be a link; an option that keeps the column |
| CC-12 | Sizes | No outline button of 44 px height, no avatar of 28 px | Both as documented sizes (see also G-BA-avatar-size in the inbox) |
| CC-13 | `truncateTitle` | At 200 % text a name is cut after a few letters | Wrap to two lines before it cuts |

Acceptance: stories and docs show it, EN and DE, light and dark; 360 px without horizontal overflow; axe clean; nothing cut at 200 % text.

## Item 7 (20261225-182138-84762)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/005-contract-discovery
date: 2026-12-25 18:21

CC-16, CC-14 and CC-15 from spec 010 (contract candidates), kit 3.65.0. Most important first.
CC-16 (accessibility defect, WCAG 1.4.3): the neutral outline lc-button / a[lcButton] variant="outline" is unreadable on hover in the dark theme. .btn-outline:hover sets the background to --color-primary-600 (dark theme: the light primary-300, #a3d5df) with the text in --color-neutral-white: 1.59:1. The light theme is fine (white on #1a6a79), and tone="primary" has its own good hover colours. Proposal: a hover pair of at least 4.5:1 in dark, e.g. dark text on the light primary or the hover colours of tone="primary"; check active and focus too. Test: axe on the hovered button, light and dark.
CC-14 lc-description-list: a row whose value is a link has no chevron, so it does not look like one; the app lays its own beside the row. Proposal: a link row draws the chevron of lc-list (goes with CC-10).
CC-15 lc-card footerLayout="equal-inline": on a narrow card the labels of the buttons need the side padding for one line, and there is no way to say so; the app narrows it with ::ng-deep to 2 px. With a wide system font (DejaVu Sans on Linux) this is needed at every phone width, not only at 320 px. Proposal: the buttons of this row take their padding from the label's need, down to 2 px.
Acceptance: stories and docs show it, EN and DE, light and dark; 320 and 360 px without horizontal overflow; axe clean; nothing cut at 200 % text.

## Item 8 (20261226-001320-33024)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/012-desktop-pages
date: 2026-12-26 00:13

DP-1 to DP-22 from spec 012 (Today, Household, Settings and the statements page on the computer), found with kit 3.65.0. Nothing is blocked, the app ships with the interims. Most important first: DP-14 (contrast below 4.5:1), DP-18 (table: keyboard and row header), DP-3, DP-4 and DP-20 (next-step card as a row: reserved height, visible reason of a disabled button), DP-17 (radio group keeps the wrong option marked), DP-6 (file upload: reset). The whole list follows; it also stands in specs/012-desktop-pages/kit-gaps.md of the lifecorner repository.

# Kit gaps for spec 012 "Today, Household, Settings and the statements page use the computer's width"

Checked against `@lifecorner/angular-ui-kit` 3.65.0. The app ships with the interims below, nothing waits for the kit. **Status: requested on 2026-12-26** (owner's decision with the findings of `/prove`), as one entry in the design system's inbox.

Sources: [desktop concept](../../docs/ux/concepts/desktop.md) sections 5.4 and 7, [finances flow](../../docs/ux/concepts/finances-flow.md) 5.4 and 6.1d.

**Already on file and still open:** ST-10 (file picker without its zone) and ST-11 (read-only step indicator), inbox entry `20261219-040736-51437`; DG-4 (page grid behind a `<router-outlet>`); AC-1 and AC-2 (own row content in `lc-list`), AC-10 (long names wrap), G-BA-avatar-size.

| Gap | Component | What is missing | Proposal | Used by | Interim in the app |
|---|---|---|---|---|---|
| DP-1 | `lc-page-header` | No input for the space above and below the head; compact pages need 12 px | A documented hook for the vertical padding | Household, Settings, Finances | Negative margin on the page |
| DP-2 | `lc-next-step-card` `layout="row"` | The neutral row is grey; the boards draw it white with a border | A neutral tone on a white surface | Today, Household, Finances | None, the kit's look stays |
| DP-3 | `lc-next-step-card` | No reserved height, so a card that changes its text while files are read moves the page | An input or hook for the smallest height | Statements page | The card's host is a grid with a height in `rem` |
| DP-4 | `lc-next-step-card` | A disabled button that the app projects has no visible reason; the kit shows one only for its own button | The reason line also for projected buttons, tied to them by `aria-describedby` | Statements page („Beantworte erst 1 Frage.“) | Own line in the card |
| DP-5 | `lc-app-shell` `horizonPlacement="top"` | At 1024 px the sun leaves 516 px for the greeting; with a long first name it needs two lines and Edu goes | A smaller sun below 1280 px | Today | Edu goes when the greeting needs two lines |
| DP-6 | `lc-file-upload` | No way to empty it from outside, its list cannot be hidden, the restriction lines repeat raw values | `reset()`, `showList="false"`, restriction texts as inputs | Statements page | The list is hidden, the limits stand in the hint |
| DP-7 | `lc-file-upload` | The zone is grey with small text; the boards draw it white with a teal line and a bold first line | A look that follows the board, or hooks for surface, border and first line | Statements page | None, the kit's look stays |
| DP-8 | `lc-spinner` | It is a live region of its own, so it speaks beside the page's one region | An input that makes it decorative | Statements page | An icon that turns, without the component |
| DP-9 | `lc-description-list` | No action beside a value; no line between the rows of `stacked` (see CC-10) | A slot per row for one action, `showDividers` for `stacked` | Settings, card „Profil“ | „Name ändern“ is placed by a grid that reaches into the kit's list |
| DP-10 | `lc-list` | Rows cannot stand flush with the edge of the card around them | An input `flush` | Today, Household, Settings | Own padding on the list |
| DP-11 | Avatars | No size of 32 and 56 px (28 px: CC-12) | Both as documented sizes | Today, Household | The nearest size |
| DP-12 | `lc-state-strip` | The colours of the month strip (green and brown) differ from the drawn ones | Check them against the board | Finances, months of an account | None, the kit's look stays |
| DP-13 | `lc-next-step-card` `layout="row"` | The passkey line („Du bestätigst mit deinem Passkey.“) does not stand under the buttons it belongs to | In a row the line goes under the buttons | Household, join request | None, the kit's look stays |
| DP-14 | Tokens | `--color-warning-700` on a dark phone page has 3.7:1 | At least 4.5:1 on page and card | Warning texts in dark mode | None |
| DP-15 | `lc-toggle-group` | No full width (the board draws a pill over the whole row) and no wrapping at 200 % text | `fullWidth`; labels wrap or the group stacks when it is too narrow | Statements page, filter | It scrolls within itself at 200 % text |
| DP-16 | `lc-accordion` `variant="plain"` | Its body lacks `min-width: 0`, so one long line makes the whole page wider | `min-width: 0` on the body | Statements page, file list | `contain: inline-size` on the list |
| DP-17 | `lc-radio-group` | A choice that goes back before the next render keeps the tapped option marked; the legend has no quiet look | The marked option always follows `value`; a quiet legend | Statements page, question | The page waits for one render before the choice goes back |
| DP-18 | `lc-table` | A row takes no focus unless it can be clicked; the first cell cannot be a row header; with large text the scrolling table cannot be reached with the keyboard; no compact density with padding at the card's edge | A focusable row by id, `rowHeaderKey`, a focusable scroll area with a name, a density input | Statements page, table „Dateien“ | The focus goes to the file's name in the row; density by scoped CSS |
| DP-19 | `lc-card` | No highlighted border for the one card that asks something | An input for a border in the accent colour | Statements page, question | Scoped CSS |
| DP-20 | `lc-next-step-card` `layout="row"` | The parts of the row's action area cannot say how wide they may get | The reason line of DP-4 takes its own line when the row is narrow | Statements page at 1024 px | Container query in the app |
| DP-21 | `lc-app-shell` `horizonPlacement` | The prerendered page has the horizon at its end; when the first render in the browser sets `top`, the figure projected into the horizon (Edu) is lost | The figure survives a placement that differs from the prerendered one | Every page from 1024 px whose horizon stands at the top | The app starts with `end` and changes to `top` after the first render |
| DP-22 | `lc-accordion` | The fold always grows over 0.3 s; only reduced motion switches it off, so a list of 48 rows moves the page for about 20 frames | An input that opens and closes at once | Statements page on phones, „Alle Dateien“ (finances flow LS-11) | Scoped CSS sets `transition: none` |

**Closed:** the wallet icon named in the spec and the roadmap is in 3.65.0; the navigation and the account list use it.

Acceptance: stories and docs show it, EN and DE, light and dark; 360 px without horizontal overflow; axe clean; nothing cut at 200 % text.

## Item 9 (20261226-143713-5882)

from: life-os
dir: /Users/eric/Documents/Projekte/life-cockpit/life-os/.claude/worktrees/kit-4
date: 2026-12-26 14:37
file: /private/tmp/claude-501/s/886273333514/scratchpad/gaps.md


(Content of that file, copied here because the file is temporary.)

K4-1 to K4-8, found while moving the app and the website to kit 4.0.0 (measured in the browser). Most important first.
K4-3 (regression against 3.65) lc-next-step-card actionsLayout="stacked": "one per line at equal width" does not hold. The lc-button host is stretched, its inner .btn keeps its own width, so two actions differ in width (measured 138 of 226 px). A projected button can set fullWidth, the card's own primaryLabel/secondaryLabel buttons cannot. Proposal: the inner button fills its host in this layout. Check lc-alert's stacked actions too.
K4-1 lc-card footerLayout="equal-inline": the buttons get border-radius min(--lc-radius-full, --lc-radius-card) = 20 px, every other button has --lc-radius-control = 12 px. At 48 px height they still look like pills. Proposal: the control's radius. The app sets --lc-radius-full on the footer meanwhile.
K4-2 lc-provider-button shape="pill" is documented as "the kit's button shape" but is still fully round next to 12 px buttons (sign-in page). Proposal: the default follows --lc-radius-control, a full pill stays possible. The app sets --lc-radius-full on it meanwhile.
K4-4 lc-accordion body sets hyphens: auto, which text in it inherits. Safari (WebKit) then wraps a line with white-space: nowrap and an ellipsis at the hyphens in the word ("Kontoauszug_4821_2023-02_….pdf": 3 lines instead of 1; Chromium is fine). Proposal: hyphens only on the kit's own text elements, or a note in the docs; check the other containers with hyphens: auto (card, list, menu, note).
K4-7 lc-header has the side padding --lc-page-padding below 768 px (16 px in roomy), lc-container and lc-footer have --lc-card-padding (22 px): on a website the logo, the text and the footer stand on three edges. --lc-header-padding-inline is set on the inner element, so a consumer cannot override it. Proposal: one edge for header, container and footer, and a public hook.
K4-5 lc-hero has no alignment input; with centred text its .hero__body (max-width 48rem) stays at the start edge, so the body is 48 px left of the title at 1280 px. Proposal: align="start | center".
K4-6 lc-sidenav: the items of a section are 14 px with 6 px between them, the items outside a section 15 px with none, so one navigation shows two sizes and rows 52 and 46 px apart. Proposal: one size and one distance.
K4-8 lc-table in a component of its own inside an lc-card padding="none": the first and last column keep the cell padding instead of lining up with the card's head, and there is no public hook (--_lc-table-edge is private). Proposal: --lc-table-edge-padding.
Acceptance: stories and docs show it, EN and DE, light and dark; 320 and 360 px without horizontal overflow; axe clean; nothing cut at 200 % text; default rendering otherwise unchanged.

## Item 10 (20261226-150405-23590)

from: owner
dir: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system
date: 2026-12-26 15:04
file: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system/requests/BACKLOG.md

091-n1 to 091-n12, plus the older rows on components this bundle touches (089-n1, 089-n5, 090-n1 to 090-n5). Owner, 2026-12-26: implement everything directly, together with the inbox.
