# Log 083: focus methods, list and card chevrons, responsive full-width button, horizon sun ring, 082 follow-ups

## Owner decisions

- 2026-12-11 14:55: start the bundle of all 9 inbox items as one request and one version → "Alle umsetzen" (all items ship in this version; 3.60.0 expected, minor).

- 2026-12-11 22:37: F-3 (form-datepicker--time-de time list placed differently on each load, already in 3.59.0) → "Mit in 3.60.0".

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-12-11 14:56 | spec-writer → ui-ux-designer | done | the spec is ready and nothing in it needs an owner decision. | Design the API and visuals for AC-1…26 of requests/083-focus-methods-chevrons-button-horizon/spec.md: the band-ink parts of the six components, the card-head wrap layout choice, the reserveChevron room, the flush height hook, where the termLines sit in the dt, the fullWidth 'mobile' type versus a separate input, the switch label side, the horizon height with its figure variants, and the three focus methods with stories. Take baseline screenshots before the build. |
| 2026-12-11 15:19 | ui-ux-designer → web-developer | done | The design covers every AC, the layout changes are proven by prototypes, the baseline is captured, and nothing needs an owner decision (pre-existing lc-switch defects D-4b RTL thumb, D-4c forced colours folded in under the owner's fix-it-now rule). | Implement design.md of requests/083-focus-methods-chevrons-button-horizon (D-1…D-14, the B1 parts table in §3, the stories in §8). The expected diffs against tmp/story-shots/083/baseline are listed in §9; record any other diff in build.md. |
| 2026-12-11 17:45 | web-developer → ui-ux-designer | done | All gates are green and the 10 stories are built and measured; one design value (D-9) needs the designer's call. | Review request 083 (the 10 stories in design §8, the switch, horizon and AC-3 diffs, deviations 1–3 in build.md). |
| 2026-12-11 22:20 | web-developer → ui-ux-designer | done | Every gate is green on the commit, the stories are built and measured, and the D-9 measurement needs the designer's decision (the first build run stalled for 600 s in the shot comparison and was resumed by the dispatcher). | Review request 083 (stories layout-hero--controls-on-the-band, components-card--header-action-wrap-chevron, components-card--focus-clickable-card-after-close, form-switch--label-side, data-display-timeline--focus-item-after-show-more, layout-page-header--focus-title-after-retry, data-display-list--reserve-chevron, components-button--flush-link-height, components-button--full-width-on-mobile, components-description-list--term-lines), plus the switch, horizon and AC-3 differences, and decide on deviation 1 (D-9) in build.md. |
| 2026-12-11 22:28 | ui-ux-designer → web-developer | changes-requested | AC-16 fails because the design was wrong (D-9, now corrected), and the owner wants every finding fixed in this version. | Fix findings F-1 to F-4 in requests/083-focus-methods-chevrons-button-horizon/review.md (round 1). F-1: three rows in the flush story (default, calc(2.09375rem + 2px), 0) and the equal-height values in the docs, see design §2; F-2: labelPosition JSDoc with @default; F-3: find why the time-de list is placed differently on each load and fix it; F-4: German datepicker placeholder. Then re-measure, record the results in build.md and hand back for review round 2. |
