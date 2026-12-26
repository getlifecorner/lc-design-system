# Log 092: Gaps found while moving to 4.0, and everything still open from 3.65

## Owner decisions

- 2026-12-26 15:04: The owner saw the whole inbox with the state of each point in 4.0.0 and started the bundle: "Setze bitte alles direkt um" (implement everything directly).
- How the dispatcher reads that decision: all ten items go into one version, and nothing goes back into the inbox because of the size. Where the bundle is too big for one pass, split the design, the build and the review into packages. The order shown to the owner: K4-3 and the other K4 points first, because the conversion of the LifeCorner app to 4.0 runs right now; then CC-6, DP-18, DP-17.
- Standing (082, 085, 090): new requirements that arrive while this request runs are taken in directly, without asking.
- Standing (decided for 4.0, see requests/091-version-4/design.md; 4.1 keeps it): hairline around cards; 12 px on controls, 20 px on cards; messages as a card with an icon box; density `compact` with 42 px rows and 36 px controls, 44 px to touch; the system's font; a petrol blue dark theme without black and brown; a `warning` band and the accents 2 and 4 are amber and orange, never grey; the collapsed sidebar shows icons only; long lists load on scroll. The owner disliked the look `lc-assignment` had in 3.65 and accepted the one of 4.0, so changes there stay close to it. Lists on phones must not look squeezed, and tabs need room above their content.

## Handoffs

Times come from `date '+%Y-%m-%d %H:%M'` when the row is written, never estimated.

| Time | From → to | Status | Reason | Task |
|---|---|---|---|---|
| 2026-12-26 15:04 | dispatcher → spec-writer | new | A bundle always starts with the spec. | Write the spec for this request. |
| 2026-12-26 15:15 | spec-writer → ui-ux-designer | done | Every point is now testable and grouped into packages; the owner decided one version and no cut line, so nothing needs the owner and the normal route is the designer. | Design the API and visuals for AC-10…75 of spec.md, package by package. Start with round 1 (K4: AC-10, 11, 12, 52, 21, 24, 20, 33), then CC-6 (AC-28…30), DP-18 (AC-34…37) and DP-17 (AC-45), then the rest. Take baselines at 4.0.0 first for the AC-6 hash comparison. Measure before deciding where the spec says so (AC-24 K4-6, AC-37, AC-53, AC-59, AC-60, AC-61, AC-67), and record the measured values in design.md. Confirm the Resolution table in the browser (AC-74). |
| 2026-12-26 17:32 | ui-ux-designer → ui-ux-designer | changes-requested | Sections must not change after the handoff, and this step may still change. | Measure what importing OVERLAY_DEFAULT_CONFIG adds to the first load of an app that uses only lc-modal, lc-drawer or lc-toast-outlet, and correct step 1 of AC-28…30 in design.md (A3). Then hand Part A (AC-10, 11, 12, 20, 21, 24, 28…30, 33…37, 45, 52) to web-developer. |
| 2026-12-26 17:32 | dispatcher → ui-ux-designer (four, side by side) | split | Round 3 touches other components than Part A, and one designer needed about 1 h 30 min for the first 16 criteria (15:17 to 17:30, the Mac slept from 16:42 to 17:28). | Design round 3 in four files: `design-b1.md` (AC-13…19, 31, 32, 59…61), `design-b2.md` (AC-22, 23, 25…27, 38…44), `design-b3.md` (AC-46…51, 53…58), `design-b4.md` (AC-62…75). |
| 2026-12-26 17:42 | ui-ux-designer → web-developer | done | Part A is complete, measured and frozen, and its last open point (step 1 of AC-28…30) is settled. | Implement Part A (sections A1–A9) of requests/092-cards-table-dialog-fields/design.md: AC-10, 11, 12, 20, 21, 24, 28…30, 33…37, 45 and 52. Leave out round 3 (design-b1.md … design-b4.md) until those files are handed off. |
