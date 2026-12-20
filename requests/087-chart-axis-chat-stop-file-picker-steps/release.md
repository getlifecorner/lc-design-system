# Release 087: @lifecorner/angular-ui-kit 3.63.0

- **Version:** 3.63.0 (minor, previous 3.62.0)
- **Release commit:** see `git log` (`release: 3.63.0 — …`) on `feat/3.63-chart-axis-chat-stop-file-picker-steps`, fast-forwarded to `main` on top of the feature commit `fae7b47`; `origin/main` is at `69c6af9` (the 086 log commit), so no rebase

## Gates

The code (`libs`, `tools`) is unchanged since the developer's gate commit `47c464d` (round 2; `git diff --stat 47c464d -- libs tools` shows only `CHANGELOG.md` and `package.json`, the release itself), so the gates of `build.md` → *Gates r2* stand. This step ran the build and the pack check with the new version, `test:tools`, and the compat matrix on all four majors: the developer ran compat on Angular 22 only, and not after the last two chat rounds (browser-only change; the matrix also checks the three new prerender rows for attribute serialisation, 3.59.0 lesson).

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 481 suites, 8,746 passed, 8 skipped (on `47c464d`; `avatar.status-dot` and `file-upload.image` lost to a worker SIGSEGV in the full run and pass alone: 18 and 24 tests) |
| Lint | 0 errors, 159 warnings (= 3.62 baseline) |
| Production build | green; `dist/libs/angular-ui-kit/package.json` says 3.63.0 (this step, `tmp/087/build.log`, 15.8 s critical path) |
| Tool tests | 26 of 26 (this step, `tmp/087/test-tools.log`) |
| Storybook build | green, no preview error (round 2) |
| Consumer check Angular 21.0 · 21 · 22.0 · 22 | 4 of 4 PASS, 0 failures (21.0.9, 21.2.28, 22.0.8, 22.3.4; this step, `tmp/087/compat.log`): install, AOT build and prerender ok; the three new rows (chart tick band x = 92, picker host, pipeline `aria-current`) are ok on each major, the 22 run also the Trusted Types build |
| Package contents (`npm pack --dry-run`) | 454 files, 1.76 MB packed, 8.48 MB unpacked (3.62.0: 454 files, 8.40 MB; `tmp/087/pack.log`). 0 `.spec.ts` / stories; 41 asset files, 17 style files and `icon-names.json` in; no new entry |

## Open items

| ID | Finding | Source | Route |
|---|---|---|---|
| 087-s1 | `lc-pipeline`, story *All Statuses* at 360 px: „Complete“ ends at 81.2 px, „Current“ starts at 83.2 px, 2 px apart, read as „CompleteCurrent“ (also in the 087 baseline, pre-existing). Shorter labels or `size="sm"` in the story, or a minimum gap between labels. Older than 087 and found after the owner's cut-off (2026-12-20 00:52), so it goes to the inbox | review r2 finding 2, r3 | queue |
| 087-s2 | `lc-chat` with overflowing turns ends 16 px early: the thread is clamped (`min-height: 0`), so the history's 16 px bottom padding is not part of the scroll range (*Default* 360 px: scroll height 581 = 16 top + 565 of turns, no bottom padding). Pre-existing; the owner kept it out of this round (2026-12-20 00:52) | build.md §Round 2 fix, review r3 | queue |

Neither is a `must-fix` or `should-fix` of 087; both are routed `queue` as the dispatcher instructed (the owner's cut-off rule: older faults found late go to the inbox for the next bundle). Both are also in the changelog under *Known*. No row goes to `requests/BACKLOG.md`: every other finding of `review.md` (r1 #1–#4, r2 #1) is fixed in this release, and `design.md` and `build.md` list no further limit. 086-n1…n4 and 086-s1 are closed by this release (folded into the spec, AC-1…AC-4).

## Release through the pipeline

1. `git switch main && git merge --ff-only <branch>`, then `git push origin main`, and wait for CI
2. The annotated tag `v3.63.0` on the release commit, pushed alone: starts `publish-npm.yml` (tests, build, `npm stage publish` with OIDC and provenance)
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.63.0` (public after the owner's approval)
- **Closes:** finance-intelligence ki-prove-2026-12-19 row 1 (chart y ticks), fragen-2026-12-15 rows 15–19 (stop with a locked field, aside block padding, plain drawer, plain sheet, aside under a scrolling header); life-os ST-10 (picker without a zone), ST-11 (read-only steps); 086-s1 and 086-n1…n4 (bottom-nav story frame and limits); review findings: pending pipeline labels 6 px low, pipeline connectors in forced colours, chat history not at the latest message

**life-os (ST-10, ST-11):**

```html
<!-- ST-10: „Auszüge wählen“ opens the native picker in the same tap -->
<lc-button variant="primary" size="lg" (clicked)="upload.open()">Auszüge wählen</lc-button>
<lc-file-upload #upload variant="picker" accept=".pdf" [multiple]="true" [maxFiles]="12" [maxSizeBytes]="5242880"
                [rejectEmptyFiles]="true" [rejectionLabels]="labelsDe"
                (filesSelected)="picked.set($event)" (fileRejected)="rejected.update((r) => [...r, $event])" />
<!-- each rejection has a message: <li>{{ r.file.name }}: {{ r.message }}</li> -->

<!-- ST-11: the system moves activeStep on; no buttons, aria-current on the current step -->
<lc-pipeline [steps]="steps" [activeStep]="step()" [statusLabels]="{ complete: 'erledigt', current: 'läuft' }" />
```

```ts
const steps = ['Wählen', 'Lesen', 'Prüfen', 'Fertig'].map((label) => ({ label, status: 'pending' as const }));
```

`filesSelected` carries only this pick's accepted files: keep the list in your store. Remove your text-line interim for the steps; labels stay on one row at 320 px, and stack below 16 rem.

**finance-intelligence (ki-prove row 1, fragen rows 15–19):**

```html
<!-- ki-prove: no change in your code; the y ticks „3 Mio. Tokens“ now fit (left band 76 px) and the plot narrows -->
<lc-bar-chart [data]="tokensPerDay" [formatValue]="formatTokens" />

<!-- fragen 15: a run with its own working message that the user can stop while the field is locked -->
<lc-chat [messages]="messages" [stoppable]="true" [stopActive]="running()" [disabled]="running()" actionSize="touch"
         (stopRequest)="cancelRun()" />

<!-- fragen 16, 19: a docked window that ends at the viewport edge, also after the header scrolled away -->
<style>lc-app-page { --lc-app-page-aside-padding-block: 0px; --lc-app-page-aside-padding-inline: 0px; }</style>

<!-- fragen 17, 18: tool drawer and sheet on one ground, chat at a 16 px edge -->
<lc-drawer [open]="open()" heading="Fragen" surface="plain" style="--lc-drawer-header-padding-inline: 16px;"> … </lc-drawer>
<lc-modal [open]="open()" placement="sheet" surface="plain" bodyPadding="none"> … </lc-modal>
```

The recipe *Docked Agent Window DE* gives the window's head `--color-background-low`, so it meets the header's tinted column part. Chats inside set `--lc-chat-messages-pad-inline: 16px` and `--lc-chat-input-area-pad: 12px 16px`.

**Owner (086-s1, 086-n1…n4):** the *Five Destinations* story frame no longer overhangs at 320–375 px; the bottom nav's current label in forced colours is underlined, so the bar does not change height.

- **Stories:** `form-file-upload--headless-picker-de`, `components-pipeline--progress`, `components-pipeline--progress-de`, `components-pipeline--all-statuses`, `components-chat--stop-active-de`, `feedback-drawer--tool-drawer-with-chat`, `feedback-modal--sheet-with-chat-de`, `layout-app-shell--docked-agent-window-de`, `layout-app-shell--docked-agent-window-scrolled-de`, `layout-app-shell--aside-fill-with-chat-de`, `charts-{bar-chart,stacked-bar-chart,line-chart,area-chart,waterfall-chart,scatter-plot}--wide-axis-labels-de`, `navigation-bottom-nav--five-destinations`
