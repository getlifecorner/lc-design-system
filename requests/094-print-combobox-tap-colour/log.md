# Log 094: A light form for print, the plain combobox, the colour of a tap, and the whole backlog of 4.2

## Owner decisions

- 2026-12-28 16:38: the status of 4.2.0 („Fürs nächste Paket liegen 27 kleinere Punkte im Backlog und der Wunsch von Finligence zur Farbe beim Antippen in der Inbox. Das startet erst, wenn du es sagst.“) → **"alles umsetzen"**. Read as: the bundle starts now; all 27 rows of `requests/BACKLOG.md` **and** the inbox item go into one request and one version. Every point ends built or closed with a reason. The rows that say "waits for a major version", "accepted limit" or "needs a decision" (093-n5 third part, 093-n16, 093-n7) are included: find the compatible way (what is right today stays as it is; else an optional input whose default changes nothing). Only a real API break goes back to the owner.
- Standing (082, 085, 090): requirements that arrive in the inbox while this bundle runs are folded into it without asking, as long as the release hasn't started. Older faults found late (from about the third review round) go into the inbox for the next bundle.
- Standing design decisions of the owner for kit 4 (from the concept, 2026-12), which every change keeps: structure "Ebenen" (levels) · a hairline around cards · corners 12 px for controls and 20 px for cards · messages with an icon box · accents and one head surface in every app · compact, 42 px per row (button 36, touch 44) · a collapsed side navigation shows icons only (66 px) · system font · light frame · only Angular 22 · dark mode petrol blue and deep (page `#0d2e3c`, card `#1c3f4f`), no black and no brown · lists load on scrolling · more colour · `warning` and accents 2 and 4 are never grey · `lc-area-map` is gone · `lc-assignment` keeps its 4.0 look, because the owner disliked the old one · lists on phones must not look squeezed · tabs keep distance to their content · the hero ground with light tiles is liked · section heads that nobody needs can go.

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-12-28 16:40 | dispatcher → spec-writer | new | Bundle of 2 items, started by the owner | Write the spec for this request |
| 2026-12-28 17:26 | spec-writer → ui-ux-designer, web-developer (WP2, WP3, WP4) | done | 50 criteria, minor 4.3.0, no owner question; 36 build or docs rows don't need the design | Designer: design rows (AC-9, 10, 11, 14, 15, 17, 20, 22, 26, 27, 28, 35) and the split; developers of WP2 to WP4: their build rows at the same time; WP1 starts with the design |
| 2026-12-28 22:33 | ui-ux-designer → web-developer (WP1 new; WP2, WP3, WP4 running) | done | Every design row decided, AC-26 and AC-28 closed with measurements, no owner question | Implement design.md: WP1 §3.1 to 3.3 (plus five extra folders and the `@property` lines for WP2), WP2 §3.1 (its rows) and §3.5 to 3.9 with the 4 px of the tile row, WP3 §3.4, WP4 the gallery's print rule in §3.1 |
| 2026-12-28 23:57 | web-developer (WP3) → ui-ux-designer | done | AC-34 to AC-40 built on `feat/4.3-wp3` (`c29d3455`), gates green | Review WP3 in `tmp/094/storybook-wp3`; decide on the shorter line between steps, the label below the circle at 200 % text and the `queryChange` consequence |
| 2026-12-31 23:48 | web-developer (WP1) → ui-ux-designer | done | AC-9 to AC-16 built on `feat/4.3-wp1` (`10afaf83`), gates green (interrupted 2026-12-29 00:20 to 2026-12-31 23:40, the Mac slept) | Review WP1 in `tmp/094/storybook-wp1`; agree to three deviations, decide four open points of `build-wp1.md`, the shadow line first |
| 2026-12-31 23:49 | ui-ux-designer (review WP3) → web-developer | changes-requested | AC-34, AC-36 to AC-40 pass; the plain combobox loses text that works in 4.2.0 (a mistake of the design, corrected), and the emitted label breaks pages that filter `options` themselves | Fix R-3-1 to R-3-4 on `feat/4.3-wp3`, then a second round on the combobox only |
