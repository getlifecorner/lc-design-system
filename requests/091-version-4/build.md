# Build 091: Version 4.0

- **Branch:** `feat/4.0-prototype`, on `main` 1506d82a, linear
- **Built with the owner** in one session, not by the agent pipeline, so there is no spec.md and no review.md. What was decided is in `design.md` and `log.md`, what changed for consumers in the changelog (4.0.0) and in *Guides/Moving to 4.0*.

## What was looked at

| What | How | Result |
|---|---|---|
| All 1,567 stories | pictures at 360 and 1024 px, light and dark (4,700), looked at in contact sheets; axe on each | findings fixed in the commits after `bf359d8f`; at the end no violation, no page wider than 360 px |
| Changed components after the fixes | photographed again and compared with the pictures before | only the differences that were meant |
| Touch targets | every story at 360 px with touch, the area around the middle of each control | open rows: backlog 090-n5 |
| Language | every story: German text without `lang`, English text in German parts | marked with `parameters.lang` or rewritten |
| Demo app | all pages at 360, 768 and 1440 px, both themes, both languages (228) | no axe violation |
| Migration | the command on copies of two applications | 129 and 465 files, 21 and 27 points left |

## Gates

All gates ran on commit `5eae1e1c86f860bad4088510348a83f764eaf73d` or on the commit before it, which differs only in `tools/compat` and the changelog.

| Gate | Result |
|---|---|
| `npx nx run angular-ui-kit:test` | 541 suites, 9,112 tests, 8 skipped. In the last two full runs one Jest worker died with SIGSEGV (Node 24.21 on macOS), each time in another file; that file passed on its own |
| `npx nx run angular-ui-kit:lint` | 0 errors |
| `npx nx run angular-ui-kit:build` | ok |
| `npm run test:tools` | 92 of 92; migration 39 of 39 |
| `npx nx run angular-ui-kit:build-storybook` | ok |
| `node tools/compat/check-angular-majors.mjs` | Angular 22.0.8: 184 of 184, 22.3.4: 185 of 185 |
| `node tools/compat/check-trusted-types.mjs` | 194 of 194 |
| `node tools/compat/check-entries.mjs` | 30 of 30 |
| `npm pack --dry-run` | 4.0.0, 432 files, 2.0 MB |

**Demo:** `demo:build` 16 pages, guard ok: 122 of 124 components, 180 places.

## Not checked

A screen reader with real speech, and the pages with people who use them. The owner tries VoiceOver before the npm approval.
