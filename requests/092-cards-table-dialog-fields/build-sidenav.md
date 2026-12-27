# Build 092, package "sidenav": AC-25, 26, 27 and the placeholder (AC-73, 76, 77)

- **Branch:** `feat/4.1-part-sidenav`, from `688d0119`; working copy `/private/tmp/claude-501/s/848252033318/scratchpad/wt/cards`
- **Commits:** `3ec99d49` sidenav (AC-25, 26, 27) → `4335e68a` placeholder (AC-73, 76, 77), probe, docs → `1dbd170c` demo → `66235b7e` description-list, round 2 of "rows" → `3fd226e6` docs
- **Joined** 00:54 (2026-12-27) into `feat/4.1-cards-table-dialog-fields` as **`59edd79b..3fd226e6`** (5 commits, `tmp/092/join.md`). One conflict, in the table of `docs/internationalization.mdx`: my row and the new one of `lc-sparkline` both stay. The count in the title of `density.large-text.spec` (twelve) is true. Before the rebase the first four commits were `19fad4cc`, `c161f09d`, `3b05c74d` and `32a6ca40`; where no other state is named, the measurements are from there
- **Also in this branch:** the second round of "rows" (R2-1, R2-2, N1, N2), reported in [build-b2-rows.md](build-b2-rows.md)
- **CHANGELOG.md, version and READMEs are unchanged.** The entries are at the end of this file.

## Files changed

Below `libs/angular-ui-kit/src/`, each with its specs and stories.

| Files | Change |
|---|---|
| `lib/sidenav` | AC-25: `groupLinks`, `groupToggleAriaLabel` · AC-26: `reserveIcon` · AC-27: text of the bottom slot |
| `lib/sidenav/_sidenav-docked.scss` | the box rules both components share: new mixins `item-text`, `loading`, `foldable-title`, `top`; the compiled CSS of `lc-sidenav` has the same 806 declarations as before |
| `lib/sidenav-placeholder` | AC-73, 76, 77: `expandedGroups`, `collapsedSections`, `groupLinks`, `reserveIcon`, `topHeight` |
| `lib/internal/navigation` | which group is current and open, whether a section or group has an icon column; used by both |
| `lib/models/navigation-item.interface.ts` | JSDoc of `route` |

**Shared files** (outside these folders)

| File | Change |
|---|---|
| `docs/internationalization.mdx` | `groupToggleAriaLabel` in the row of the sidenav and in the sentence on labels with a placeholder |
| `docs/bundle-size.mdx` | one bullet: the placeholder's bindings since 4.1 |
| `tools/compat/template/src/app/probe-410-navigation.ts` (new), `home.ts`, `home.html`, `tools/compat/check-angular-majors.mjs` | a probe with both components and two rows in `EXPECT_IN_HTML` |
| `apps/demo/src/app/i18n/en.ts`, `de.ts`, `shell/app-layout.html`, `shell/navigation.ts` | "Projects" is a link with its projects below it; the entry "All projects" is gone |

## Stories for the review

Static Storybook: `/private/tmp/claude-501/s/848252033318/scratchpad/wt/cards/dist/storybook/angular-ui-kit`, built from `3fd226e6` (the joined state).

| | Stories |
|---|---|
| New (10) | `navigation-sidenav--` `group-links`, `group-links-german`, `rail-group-links`, `reserve-icon`, `bottom-slot-below-header` · `navigation-sidenav-placeholder--` `group-links-and-reserved-icons`, `foldable-sections`, `open-groups`, `top-slot`, `swap` |
| Changed | none. 98 older stories of sidenav, placeholder and app shell (392 shots, 360 and 1280 px, light and dark) against the joined state of "rows": 387 with the same hash; five shots of `sidebar-first-layout`, `sidebar-first-collapsed` and `item-size-sm`, all on the unstable list, differ in 3…26 pixels by up to 7 of 255 levels, and every box and colour in them is equal in 12 of 12 runs |

`--swap` shows the placeholder for 1.5 s: compare it by values, not by hash.

Shots of the ten new stories on the joined state, 360 · 1024 · 1280 × light · dark: `/private/tmp/claude-501/s/848252033318/scratchpad/sidenav/shots/joined`. One sheet of the placeholder: `/private/tmp/claude-501/s/848252033318/scratchpad/sidenav/shots/placeholder-final.png`.

## Acceptance criteria

Measured on the Storybook build in Chromium, light and dark. "@200" = 200 % text.

| AC | Covered by | Measured |
|---|---|---|
| 25 | `sidenav.group-links.spec` | Link "Projects" and button "Subpages of Projects" (`aria-expanded`), `aria-current` on the link. Rows 42 px, `sm` 36, to touch 44, @200 58. The button is 28 px with a 44 px layer −1…43 px from the row's end, the row's action 43…87: they touch, no overlap; nested −4…40 and 40…84; `sm` 44 × 36 with a mouse; mirrored in RTL. Space and Enter fold and unfold, the page stays; the link opens its page and its group. Arrow 7.28:1 (hover) … 12.06:1, disabled 4.58 (dark 5.17), forced colours 14…21:1. Without the input the DOM of 4.0.0 |
| 25, rail | the same, and in the browser at 1280 px in light and dark | Menu of the group: the page "Projects" first, with its icon and a line below; a nested linked group is the first entry of its section. Enter, Space and → open it on the first entry, ↓ ↑ Home End move, Escape returns to the rail button, Enter on the page opens `/projects` and gives the focus back. Ring 2 px everywhere. Without `railItems` the rail icon is the link |
| 26 | `sidenav.reserve-icon.spec` | Label x of every item of the section 55 px instead of 23 for one without an icon, in a group 78 instead of 50: docked, `sm`, RTL, 360 px, drawer; @200 67 and 104; the collapsed rail is unchanged |
| 27 | `bottom-slot-below-header` | 900 px window, 64 px header: the slot ends at 900 with 3 and with 13 items. 600 px window, 13 items: panel 536 / 536, only the list scrolls (571 / 443); the same at 1024 px and @200 (787 / 397) |
| 73 (placeholder) | `sidenav-placeholder.component.spec` | `--foldable-sections` at 360 and 1280 px, mouse and touch, also @200, each as default, `sm`, `transparent` and collapsed (32 pages): the heading and every row differ by 0 px; a folded section has no items, the collapsed rail shows all of them |
| 76 | the same (19 pairs of inputs: same rows, same order, same boxes) | `--open-groups` in 48 cases (1024, 1280 px × compact, roomy × default, `sm`, `transparent`, collapsed × no slot, 40 px slot, slot with `--lc-sidenav-top`): top, height, start and icon of all 16 rows, height of host and list, width of the rail 0 px. The same @200 at 360 and 1280 (24 pages), to touch at 320 and 360 (16), with linked groups and reserved icons at 320, 360, 1024, 1280 and @200 (32), RTL (12). `--swap` frame by frame in 16 cases: nothing moves, layout shift 0 |
| 77 | the same | First row in both, compact · roomy: without the input 8 · 8 px (`transparent` 48 · 48), with 40 px 74 · 84, with `--lc-sidenav-top: 12px` 69 · 74, `sm` 65 · 70, collapsed 8 · 8 (hidden): the table of the design. Two 40 px fields with `topHeight="88px"`: 122 · 132 in both. `aria-hidden` and `inert`, Tab never enters it |
| 1, 3 | the ten new stories | 320, 360, 360@200, 1024, 1280 and 1280@200 (60 pages): no sideways overflow, no text cut without an ellipsis, no page error |
| 2, 5 | specs, `--axe`, `--forced-colors` | 360, 1024, 1280 px, light and dark (60 pages): 0 violations. Shapes of the placeholder 16 % of the rail's ink in both themes, `GrayText` in forced colours |
| 4, 8 | stories, argTypes, manifest | `group-links-german`, RTL measured; every new input is in the manifest with its default |
| 7 | `probe-410-navigation.ts` | Rendered on the server with the built library: both new rows of `EXPECT_IN_HTML` pass, and each fails when one thing it asks for is missing (8 mutations, 8 caught) |

### Size of the placeholder

Bytes of the built entries, before → after:

| Entry | raw | gzip -9 | Loads |
|---|---|---|---|
| `sidenav-placeholder` | 30,487 → 38,980 | 4,223 → 5,482 | with the first page |
| `internal-navigation` | 2,431 → 3,064 | 963 → 1,141 | with the first page |
| **both** | **+9.1 kB** | **+1.4 kB** | |
| `sidenav` | 212,649 → 226,992 | 34,522 → 35,992 | later |

## Gates

| Gate | On | Result |
|---|---|---|
| Library, production | joined `3fd226e6` | exit 0 |
| Specs of sidenav, placeholder, description-list, modal, rating, empty-state, combobox, assignment, `src/styles`, `lib/internal/navigation` and `overlay`, and all specs directly in `src/lib` (texts, touch targets, icons, neutral content, entries) | joined `3fd226e6` | 105 suites, 2,435 tests passed. For `styles/foundation.spec` a worker crashed under load (SIGSEGV); it passed alone (10 tests, in the sum) |
| Specs of app shell, `lib/models` and `lib/internal/surface` with those of this part | `a08bc45a` (first rebase) | 92 suites, 2,198 tests passed |
| Lint with the type check of the specs | joined `3fd226e6` | exit 0, 0 errors, 162 warnings |
| Types of the demo with its templates | joined `3fd226e6` | exit 0 |
| `npm run test:tools` | `a08bc45a` | 115 of 117: the two of `tools/infra` need their own `node_modules`, which this copy lacks; nothing changed there |
| Storybook and manifest | joined `3fd226e6` | exit 0, 1,702 stories; every new input is in the manifest. Measured again on it: placeholder and sidenav in 183 pages 0 px apart, the swap in 16 cases without a shift, the arrow as in AC-25, the 532 rows of round 2 unchanged, the ten new stories with axe 60 pages, 0 violations |

New tests: sidenav 33 (`sidenav.group-links.spec` and `sidenav.reserve-icon.spec` 29, `navigation-current.spec` 4), placeholder 15 → 44, description-list 2.

**Open until the joined state of the version:** the full Jest run, `demo:build`, `demo:guard`, the demo in the browser ("Projects" in the sidenav), the consumer check and all stories against 4.0.0.

## Deviations from the design

| Where | What | Why |
|---|---|---|
| AC-27 | the story stands with the sidenav, not with the app shell | the app shell's stories belong to `feat/4.1-part-frame` |
| AC-25 | the disclosure button has a muted ink at rest, a dimmed arrow when disabled, no hover ground when busy or disabled, `GrayText` in forced colours | states the design doesn't name, as the row's own action |
| AC-73 | the toggle of the foldable heading is a `span`, not a `div` | a `div` isn't allowed in an `h2`; same class, same box |
| AC-76 | on the collapsed rail the rows of an open group stay in the DOM and are hidden by the shared rule | as `lc-sidenav` does it, so both have the same rows |
| AC-76 | a child with an `action` stands in a `nav-item-row`; the icon shape stands for `iconUrl` and `loading` too | as in the sidenav's DOM |
| AC-73 | JSDoc of `collapsedSections` ends with "(since 4.1)" | every new input says since when |

**For the designer, no decision needed:**

- `lc-app-shell` (as in 4.0.0, file of part-frame): with a navigation taller than the window and a short page the document gets as tall as the navigation's content (728 px in a 600 px window), because `.lc-app-shell__nav` counts with its content's height while the grid sizes its row. The panel itself meets AC-27.
- The loading row of an open group stands a little to the right of its siblings (spinner box at 53 px instead of 50, text at 83 instead of 78), because it has its own padding (13 px) and gap (12). As in 4.0.0; sidenav and placeholder agree.

## Changed assertions

| Spec | Change | Reason |
|---|---|---|
| `sidenav-placeholder.component` | `boxes()` compares `--parent`, `top`, `nav-loading`, `section-title--foldable` and `section-toggle` too; it skips a `hidden` list and an empty `[sidenav-top]` | the first half is named in design-b5 §8; both skipped boxes have no height |

## For the backlog

- The placeholder has no room for `railItems`, `[sidenav-rail-top]` and `[sidenav-bottom]` (design-b5 §8).
- On the collapsed rail an item without an icon is an empty tile, as in 4.0.0.

## For the memory of this role

- The sidenav's shared mixins (`_sidenav-docked.scss`) must have no parameters: `sidenav.app-shell.spec` inlines them from the source text.
- `tmp/092/shots.mjs` with `SB_DIR` compares any static Storybook with another one.
- A story with `play` gets its theme class only after the play: wait for it before a dark screenshot.

## Changelog entries

### Added

- **`lc-sidenav groupLinks`: a group with a page of its own**. An item with `children` and a `route` is then a link, and a button beside it folds and unfolds its children. A screen reader hears the link "Projects" and the button "Subpages of Projects"; `groupToggleAriaLabel` translates the second (default `'Subpages of {label}'`). The mark of the current page stands on the link, and opening the page opens its group. To touch, both are 44 px high and don't overlap, also beside an `action` of the item. On the collapsed rail with `railGroupMenu` the page is the first entry of the group's menu. Without the input such an item stays a button that only unfolds.
- **`lc-sidenav reserveIcon`**: items of a section without an `icon` keep the icon column, so all labels of the section start on one line (55 px from the edge instead of 23), docked and in the drawer. Inside a group it is kept when another item of the group has an icon. Not on the collapsed rail.
- **`lc-sidenav-placeholder`: `expandedGroups`, `collapsedSections`, `groupLinks` and `reserveIcon`**, with the values your `lc-sidenav` gets: groups stand open at any depth, a group that is still loading has its row, a foldable section has its own heading, and a folded one leaves its items out. No row moves when the sidenav comes: 0 px at 1024 and 1280 px, in both densities, with `itemSize="sm"`, `variant="transparent"` and on the collapsed rail.
- **`lc-sidenav-placeholder topHeight`**: the height of what stands in `[sidenav-top]`, for example `topHeight="40px"` for a search field. The first row then starts where it starts in the sidenav; before, it moved down by 66 px (`roomy` 76) when the sidenav came. Follows `--lc-sidenav-top`.

### Fixed

- **`lc-sidenav-placeholder`** has the boxes of `lc-sidenav` in more cases, without a new input: the heading of a foldable section (28 px high instead of 36, on a phone instead of 44, so the rows below it moved), the collapsed rail with groups (1 px, `roomy` 9), and rows at larger text.
- **`lc-sidenav`**: the docs of `[sidenav-bottom]` say what holds since 4.0: it stands at the bottom edge of the rail, also below a header and with few items.

### Compatibility

- No API breaks: every new input is optional, and `lc-sidenav` renders as before without them. A visual baseline of `lc-sidenav-placeholder` moves only where it did not match its sidenav.

