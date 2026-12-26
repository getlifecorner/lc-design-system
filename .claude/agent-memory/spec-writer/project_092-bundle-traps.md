---
name: project-092-bundle-traps
description: Facts and traps from bundle 092 (4.1.0, ~100 points after the 4.0 move): corrected premises, root causes read in the code, work-package method
metadata:
  type: project
---

Read 2026-12-26 against 4.0.0 (re-check with grep before relying on them):

- **A dispatcher table of "state in 4.0.0" can be wrong too.** DP-11 said "no 32 px avatar": `sm` is 2rem = 32 px but grows with the root font size, so the real gap is a fixed size (G-BA hooks). CC-12 "no 44 px outline button": heights are compact 24/32/36/44, roomy 28/38/44/52, below 1024 px and touch 44/44/44/48 (`styles/_measures.scss`). Desktop 9 was done (`position: relative` in `docked.item`).
- **Owner says "everything, one version"**: use work packages (WP1..8, AC ranges, a "round 1/2/3" line for the owner's order) instead of sending items back. Spec came to 224 lines for 75 ACs; one row per criterion, a common AC block first, a list of permitted default changes (AC-6) so the review can hash-compare against 4.0.0.
- Root causes seen in code: stacked actions set `inline-size: 100%` on the `lc-button` host but `.btn` has no width (only `.btn-full-width`); `--lc-header-padding-inline` is declared on `.lc-header` (a host value never wins); `parts.on-surface` matches only a direct child of `.card__body` (a table or list in a wrapper component misses the edge padding: K4-8 and DP-10 share it); `.lc-accordion__body` sets `hyphens: auto` for projected content; radio `[checked]` is a local signal set in `handleChange`; modal/drawer are `position: fixed` with z-index 1000/1100, menu/select/datepicker use the CDK overlay container (a top-layer modal must keep those and the toast visible: its own AC).
- `lc-description-list` is data driven (`DescriptionListItem`), so "a slot per row" means item fields; `separator` is documented for `rows` only.
- Spec-file type check (091-n9): `tsc -p libs/angular-ui-kit/tsconfig.spec.json --noEmit` gives 1,020 config errors; with `--moduleResolution bundler --module esnext --target es2022` 65 real errors (20 TS2445 protected access). macOS has no `timeout` command.
- `tools/agents/story-shots.mjs` has `--forced-colors` and `--touch` (since 090/091); 200 % text is a root font size of 32 px set through `--measure`; there is no WebKit, so a Safari-only bug (K4-4) needs a computed-style spec plus the requester's check.
- Backlog folding: when the owner says "implement everything directly", all rows are folded and deleted, mapped row to AC in the spec's header paragraph.

Related: [[project-090-desktop-bundle-traps]], [[project-requesters-and-spec-traps]]

Item 11 (K4-9..21, added 2026-12-26 while Part A was built; WP9, AC-76..93, round 4):

- Premises corrected by grep: `lc-note` has **no** icon input (K4-17); the summary-band note has no clamp or nowrap, only the argType says "One line" (K4-13c); K4-15's 4.498:1 is not reproducible from the kit's roles with the default brand `#1a6a79` (a python oklab/WCAG script reproduces the formulas; in a frame `--lc-mark` is mapped to `--lc-frame-ink`, `--lc-selected` to `--lc-frame-selected`); `lc-hero` `accent` is already the band's area colour, so a title accent needs another name; the requester's own hero title is 28-46 px, between md and lg, so "beyond lg" is ambiguous.
- Traps: a custom property is computed where it is declared, so a roomy-on-phone override must redeclare the `derived` values (`--lc-section-gap`); roomy edge values of AC-20 (22 at 320/360) change with K4-14; adding glyphs changes the 196 count in 4 specs; a registered icon wins over the inline set; the README row stays `build` while a build runs (do not reset to `spec`); zsh needs quotes around `--include=*.ts` in grep.
- K4-21 type of request ("is 650 our look?"): answer from the owner's 4.0 decision, docs-only AC, no default change.

Items 12 and 13 (FI4-1..5 finance-intelligence, K4-22 life-os; WP10, AC-94..101, round 5):

- Look requests are classified by evidence: FI4-1 (list total = table total) is a correction toward 4.0 because the 4.0 build changed `lc-table` tfoot and left `lc-description-list` at 3.36; FI4-5 (square legend marks) is an option because request 091 is silent and the code is split (area chart square since 4.0, shared round `legend-dot` mixin came later in the 4.0 build, commit 18029780). Rule from the owner: not in 091 or the code -> option with today's default.
- K4-22 = K4-3: Part A restored the 3.65 rule; the spec adds only a measuring check (AC-101: 390 px, link, both `actionsStyle`, long labels). `git log -S` on a scss line dates a look decision.
- Finance gap file: `<usm>/finance-intelligence/.claude/worktrees/kit-4/docs/ux/gaps/kit-4-2026-12-26.md` (rows 4,5,1,3,6 = FI4-1..5). Frozen designs (b2, b4) are built in worktrees under the scratchpad `wt/` (`feat/4.1-part-cards|charts|fields`); new points that touch them build on top, design in a new file.
- Never `cd` into another repo (even read-only grep): use absolute paths.

Item 14 (FI4-6..10 finance-intelligence; WP10 AC-102..110):

- Check the history before calling something a 4.0 look: `git log -S` showed the pipeline's `hyphens: auto` was removed on purpose in 5046b74d (4.0 build, "words whole at 360 px"), and bottom-nav's "label never leaves its column" is a 3.62 rule with a spec that pins it. A fix then keeps the old guarantee in its AC (no overlap, same bar height in prerender) and states the changed assertion.
- AC-67 "confirmed" measured one box (83 px); a requester's box can be narrower (70 px in a card): the new AC sweeps widths instead of one value.
- Build assignment: pipeline and bottom-nav are touched by no running branch; table by the main tree (Part A); card by `feat/4.1-part-actions` (b1); description-list by `feat/4.1-part-cards`. Check with `git -C <wt> diff --name-only $(git merge-base HEAD 4ae4ea3a)`; worktrees are in the scratchpad `wt/`.
