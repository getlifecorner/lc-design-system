# Log 095: Long names in the bar chart, the closed combobox, long field labels, and the whole backlog of 4.3

## Owner decisions

- 2027-01-01 22:30: the status of 4.3.0 („Für das nächste Paket liegen weiterhin bereit: die langen Namen im Balkendiagramm … die sieben Kleinigkeiten 094-n1 bis 094-n7 … Wenn du das Paket starten willst, reicht „alles umsetzen“.“) → **"alles umsetzen"**. Read as: the bundle starts now; all seven rows of `requests/BACKLOG.md` and the inbox item are in scope, one request and one version.
- Standing (082, 085, 090): requirements that arrive in the inbox while this bundle runs are folded into it without asking, as long as the release hasn't started. Older faults found late (from about the third review round) go into the inbox for the next bundle.
- 2027-01-02 00:23, routing by the dispatcher, no new answer of the owner: all seven findings of review round 1 (R-1-1 to R-1-7) go into 4.3.1. Basis is what the owner decided each time in the early review rounds of 074 to 090 (findings of a running bundle are fixed in the same version) and "alles umsetzen" for this one. From the third round on, older faults go into the inbox.
- Standing design decisions of the owner for kit 4 (from the concept, 2026-12), which every change keeps: structure "Ebenen" (levels) · a hairline around cards · corners 12 px for controls and 20 px for cards · messages with an icon box · accents and one head surface in every app · compact, 42 px per row (button 36, touch 44) · a collapsed side navigation shows icons only (66 px) · system font · light frame · only Angular 22 · dark mode petrol blue and deep (page `#0d2e3c`, card `#1c3f4f`), no black and no brown · lists load on scrolling · more colour · `warning` and accents 2 and 4 are never grey · `lc-area-map` is gone · `lc-assignment` keeps its 4.0 look, because the owner disliked the old one · lists on phones must not look squeezed · tabs keep distance to their content · the hero ground with light tiles is liked · section heads that nobody needs can go.

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2027-01-01 22:30 | dispatcher → spec-writer | open | New bundle, started by the owner | Write the spec for this request |
| 2027-01-01 22:32 | spec-writer → web-developer | done | No item needs a new API or visual design; each follows an existing rule of the kit | Implement AC-1 to AC-19 of requests/095-long-names-combobox-labels/spec.md on a branch (4.3.1, patch), comparing against the frozen 4.3.0 builds and tmp/story-shots/094/all |
| 2027-01-02 00:06 | web-developer → ui-ux-designer | done | AC-1 to AC-19 are built on `fix/4.3.1-long-names-combobox-labels` (`2108cd12`), all gates green, no design question open | Review request 095 (stories `charts-bar-chart--many-long-names`, `-de`; combobox, field labels at 200 %, collapse button, docs page *Surfaces* at 360 px) |
| 2027-01-02 00:23 | ui-ux-designer → dispatcher | done | AC-1 to AC-19 pass, no must-fix; R-1-1 to R-1-4 should-fix, R-1-5 to R-1-7 nits | Release 4.3.1 with R-1-1 to R-1-4 as queue and R-1-5 to R-1-7 as backlog |
| 2027-01-02 00:23 | dispatcher → web-developer | changes-requested | R-1-1 comes from this version (2 values instead of 5 at 360 px), the others are folded in by the standing rule | Fix R-1-1 to R-1-7 on the same branch, then back to the review |
| 2027-01-02 02:03 | web-developer → ui-ux-designer | done | R-1-1 to R-1-7 are built (`8295ab6f`), all gates green; two decisions are open in `build.md`: 24 states with fewer values, and stacked totals covered by a higher column (fault of 4.3.0) | Review AC-20 to AC-26 (stories `charts-bar-chart--many-long-names`, `charts-stacked-bar-chart--many-long-names`, `navigation-sidenav--item-size-sm`, docs pages at 320 px) and decide the two |
