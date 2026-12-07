# Log 076: lc-hero aurora and curved edge, lc-steps, lc-note, lc-character poses

## Owner decisions

2026-12-07 15:37: (from the bundle) the 5 life-os items ship together as one request and one version (3.55.0), after 3.54.0 (decision of 2026-12-07 ~15:10).

(Dispatcher note, as in 074 and 075: for every gate that needs Node 24 (tests, build, Storybook, compat), prefix the command with `PATH=$HOME/.nvm/versions/node/v24.21.0/bin:$PATH`; this interactive session can approve it, so a Node version is no reason to stop.)

2026-12-07 16:14: P-1 of design.md (a static `title="…"` on `<lc-hero>` stays on the host as a native tooltip over the whole band, pre-existing) also ships in 3.55.0: fix it in this request instead of the backlog.

2026-12-07 16:27: P-2 of design.md D-13 (the 11 other components with a `title` input: accordion, alert, button, callout, card and six more) is checked in the review of 076: wherever a static `title` stays on the host as a native tooltip, it is fixed in this request and ships in 3.55.0, not in the backlog.

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-12-07 15:38 | spec-writer → ui-ux-designer | done | Normal route: the spec is ready and nothing needs the owner. | Design the API and visuals for AC-1…22 in requests/076-hero-steps-note-character/spec.md. For `lc-hero`, design the aurora colour, the grid input and the curved edge. For `lc-steps`, design the data shape and the breakpoint mechanism. For `lc-note`, design the anatomy and the device-frame overlap placement, which is CSS only and never covers the screen content. Check the two new Edu SVGs against the brand rules. Take baselines for the existing hero stories. |
| 2026-12-07 16:03 | ui-ux-designer → web-developer | done | Normal route: design.md is ready (D-1…D-12, prototypes and baselines in tmp/story-shots/076), nothing needs the owner. | Implement design.md. |
| 2026-12-07 16:16 | ui-ux-designer → web-developer | done | Owner decision 2026-12-07 16:14: P-1 ships in 3.55.0, added to design.md as D-13; nothing else changed. | Implement design.md, including D-13 (lc-hero host binding `[attr.title]` null; unit test, compat row, 65 → 0 title hosts with hash-identical hero shots). |
| 2026-12-07 18:33 | web-developer → owner | blocked | The build stopped three times on "API Error: No response from API" (server_error, 16:5x, 18:0x, 18:2x). Nothing is committed: the work is uncommitted on feat/3.55-hero-steps-note-character (hero aurora/curve/D-13, character poses, lc-steps, lc-note, lc-device-frame-notes; unit tests of steps 2, note 10, device-frame-notes 40, hero 121, character 138 green in tmp/076/t-*.log); build.md, the full gates and the stories check are still missing. | Resume the web-developer when the API answers again: `/lc-request --resume 076` in this repository; it continues from the working tree, finishes design.md (D-13 included), runs the gates with the Node 24 prefix and writes build.md. |
