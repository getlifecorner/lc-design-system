# Build 091: Version 4.0

- **Branch:** `feat/4.0-prototype`, on `main` 1506d82a, linear
- **Built with the owner** in one session, not by the agent pipeline, so there is no spec.md and no review.md. What was decided is in `design.md` and `log.md`, what changed for consumers in the changelog (4.0.0) and in *Guides/Moving to 4.0*.

## What was looked at

| What | How | Result |
|---|---|---|
| All 1,563 stories | pictures at 360 and 1024 px, light and dark (4,689), looked at in contact sheets in several rounds and compared picture by picture after every change; axe on each | no violation, no page wider than 360 px, only the differences that were meant |
| States | every control of the stories under the pointer, pressed and focused, in both themes: about 2,300 looks, contrast measured | one look for hovered, pressed, chosen and locked; what was below 4.5:1 or 3:1 is fixed |
| Clicks | what a pointer hits in the middle of 22,771 controls, at 1280 px and by touch at 360 px, and of 1,402 on the pages of the demo | the menu button of `lc-header` lay under its own touch layer: fixed, with a test; every other control gets its click |
| Popups | every trigger of every story opened by a click at 1024 and 360 px: place, window, Escape, focus | the list of `lc-select` never opened upwards: fixed |
| Forced colours | every story in both modes, compared: marks that vanish, states that look the same | 29 kinds of marks and 2 states fixed; the rest is decoration beside a text |
| Right to left | a picture of every story, all components looked at, the arrow keys tested in 14 components | paddings, places, arrows and keys follow the line; what is left is backlog 091-n6 and 091-n10 |
| Text at 200 % | every story at 360 px | ten components take a second row now; what is left is backlog 091-n12 and sample layouts |
| Names | every name in templates, stories, docs, the demo and the samples checked against the built library | none left from 3.x |
| Documentation | 140 pages opened: errors, links, anchors | no error, no dead link |
| Demo app | 16 pages at 360, 768 and 1440 px, both themes, both languages (192) | no axe violation |
| Migration | the command on fresh copies of two applications, twice | 138 and 576 files, 23 and 31 points left; the second run changes nothing |
| Independent review | five reviewers with another view each, four who tried to refute what they found | 19 of 26 findings confirmed and one unclear: fixed or in the backlog |

## Gates

All gates ran on the content of commit `82409a32`.

| Gate | Result |
|---|---|
| `npx nx run angular-ui-kit:test` | 544 suites, 9,466 tests, 8 skipped. One Jest worker died with SIGSEGV (Node 24.21 on macOS, under load); that file passed on its own |
| `npx nx run angular-ui-kit:lint` | 0 errors |
| `npx nx run angular-ui-kit:build` | ok |
| `npm run test:tools` | 124 of 124, 71 of them for the command |
| `npx nx run angular-ui-kit:build-storybook` | ok |
| `node tools/compat/check-angular-majors.mjs` | Angular 22.0.8: 182 of 182, 22.3.4: 183 of 183 |
| `node tools/compat/check-trusted-types.mjs` | 194 of 194 |
| `node tools/compat/check-entries.mjs` | 30 of 30 |
| `npm pack --dry-run` | 4.0.0, 429 files, 2.1 MB |

**Demo:** `demo:build` 16 pages, guard ok: 121 of 123 components, 179 places.

## Not checked

A screen reader with real speech, and the pages with people who use them. The owner tries VoiceOver before the npm approval.
