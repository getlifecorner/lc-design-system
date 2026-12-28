# Log 093: Lists on phones, contrast on colour, text at 200 % and fields beside a text, and the whole backlog of 4.1

## Owner decisions

- 2026-12-28 01:04: the list of the next bundle (23 follow-ups of the 4.1.0 review, 42 small rows of the backlog, with the advice to wait for more gaps from the consumers) → **"Alles erledigen"**. Read as: the bundle starts now; the 23 follow-ups **and** all 42 rows of `requests/BACKLOG.md` go into one request and one version. Nothing goes back to the inbox or the backlog because of its size: every point ends either built or closed with a reason (on purpose, known limit, already done). **R-J3 first**: it is the owner's own rule that lists on phones are not squeezed. One exception that the list didn't name: the row for `CLAUDE.md` (092 open-items C-5) stays with the owner.
- Standing (082, 085, 090): requirements that arrive in the inbox while this bundle runs are folded into it without asking, as long as the release hasn't started. Older faults found late (from about the third review round) go into the inbox for the next bundle.
- Standing design decisions of the owner for kit 4 (from the concept, 2026-12), which every change keeps: structure "Ebenen" (levels) · a hairline around cards · corners 12 px for controls and 20 px for cards · messages with an icon box · accents and one head surface in every app · compact, 42 px per row (button 36, touch 44) · a collapsed side navigation shows icons only (66 px) · system font · light frame · only Angular 22 · dark mode petrol blue and deep (page `#0d2e3c`, card `#1c3f4f`), no black and no brown · lists load on scrolling · more colour · `warning` and accents 2 and 4 are never grey · `lc-area-map` is gone · `lc-assignment` keeps its 4.0 look, because the owner disliked the old one · lists on phones must not look squeezed · tabs keep distance to their content · the hero ground with light tiles is liked · section heads that nobody needs can go.
- 2026-12-28 01:32: fifteen wishes of finance-intelligence (inbox, 01:25) → folded into this request as item 3, FI-1 to FI-15, under the standing decision above.

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-12-28 01:05 | dispatcher → spec-writer | – | the owner started the bundle ("Alles erledigen") | Write the spec for this request: one row per single point with the outcome `build`, `design` or `close`, work packages that share no component folder, kit-wide decisions in one package, the list of changed default renderings against 4.1.0, all 42 backlog rows folded in, semver with its reason |
| 2026-12-28 01:33 | spec-writer → ui-ux-designer, web-developer | done | all points are classified; the build rows have tried rules and the design rows are one block, so designer and developers can start together | Design AC-93 to AC-114 (AC-93 and AC-113 first); build every row marked build in WP1 to WP4 at once, WP5 and WP6 with whoever is free first; AC-92 and AC-91 last. The dispatcher starts two designers: *frame* (AC-93, 94, 102 to 109 → `design-frame.md`) and *records* (AC-113, 95 to 101, 110 to 112, 114 → `design-records.md`) |
| 2026-12-28 01:33 | dispatcher → spec-writer | – | item 3 arrived during the run | Add FI-1 to FI-15 as rows AC-115 and on, without moving or renumbering the rows that are already in work |
