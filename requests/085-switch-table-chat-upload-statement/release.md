# Release 085: @lifecorner/angular-ui-kit 3.61.0

- **Version:** 3.61.0 (minor, previous 3.60.1)
- **Release commit:** see `git log` (`release: 3.61.0 — …`) on `feat/3.61-switch-table-chat-upload-statement`, then fast-forwarded to `main` together with the 084 log commit `01111da`

## Gates

The code (`libs`, `tools`) is unchanged since the developer's gate commit `fc459ba` (`git diff --stat fc459ba -- libs tools` shows only `CHANGELOG.md` and `package.json`), so the gates of `build.md` → *Gates* (round 4) stand. This step ran the build and the pack check with the new version, and the full compat matrix, because the developer ran it on Angular 22 only and the five new prerender rows (month grid, current row, asideFill, flush toolbar, stacked order) match attribute serialisation (3.59.0 lesson).

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 465 suites, 8,598 passed, 8 skipped, 0 failed (on `fc459ba`) |
| Lint | 0 errors, 159 warnings (= baseline) |
| Production build | green, 13 s; `dist/libs/angular-ui-kit/package.json` says 3.61.0 (this step) |
| Tool tests | 26 of 26 (`tools/` unchanged since round 1) |
| Storybook build | green (round 4) |
| Consumer check Angular 21.0 · 21 · 22.0 · 22 | 4 of 4 PASS, 0 failures (21.0.9, 21.2.27, 22.0.8, 22.3.3; this step, `tmp/085/compat.log`); the month grid, `asideFill` and stacked-order rows are ok on each |
| Package contents (`npm pack --dry-run`) | 454 files, 1.74 MB packed, 8.39 MB unpacked (3.60.1: 462 files, 8.44 MB). 0 `.spec.ts` / stories; assets, styles, `icon-names.json` and the 3 `month-grid` files in. 462 − 11 style specs (233 kB) + 3 = 454 (084-B3 holds) |

## Open items

| ID | Finding | Source | Route |
|---|---|---|---|
| 085-s1 (FU-1) | `lc-markdown`: a flat `- a` directly followed by `1. b` leaves „1. b“ as a text line instead of closing the `ul` and opening an `ol`. Predates 085 | review round 4, build.md round 4 | queue |
| 085-s2 (FU-2) | `lc-markdown`: a list right after a paragraph line (no blank line) gets `<br>` elements inside the `<ul>` (invalid content model). Predates 085 | review round 4, build.md round 4 | queue |

No `backlog` row: review r1 nits N-1…N-4, r2 N-5, N-6 and all must-fix findings (F-1…F-5) are fixed in this release; design.md and build.md list no further limit. `requests/BACKLOG.md` is unchanged (084-B1…B3 were folded and shipped). Both `queue` items are in the changelog under *Known* (blank line before a list and between two list types as the workaround). The spec pins well-formed samples only, so the dispatcher should name both parser cases in the inbox item.

## Release through the pipeline

1. `git switch main && git merge --ff-only <branch>`, then `git push origin main` (carries `01111da`), and wait for CI
2. The annotated tag `v3.61.0` on the release commit, pushed alone: starts `publish-npm.yml` (tests, build, `npm stage publish` with OIDC and provenance)
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.61.0` (public after the owner's approval)
- **Closes:** datenlandkarte-prove-2026-12-12 rows 1–2 (`ICON_ARROW_UP`, `lc-switch describedBy`), kosten-prove-2026-12-14 row 1 (`currentRowKey`), fragen-2026-12-15 rows 2–9 (agent window), ST-1…ST-9 (statement import), 084-B1…B3

**finance-intelligence (agent window, supplier costs):**

```html
<lc-app-page asideFill asideLabelledby="fragen-chat">
  <lc-chat page-aside [messages]="messages()" [isStreaming]="streaming()" stoppable stopLabel="Antwort stoppen"
           actionSize="touch" [maxLength]="4000" [characterCountFrom]="0.9" (stopRequest)="stop()">
    <ng-template #messageFooter let-message><!-- link buttons per answer --></ng-template>
  </lc-chat>
</lc-app-page>
<lc-table [data]="rows()" [columns]="columns" idKey="key" currentRowKey="100620" />
```

**life-os (statement import):**

```html
<lc-file-upload [fileStates]="states()" [maxFiles]="5" rejectEmptyFiles showRejections [showRestrictions]="false"
                (fileRetry)="retry($event)" #upload />
<lc-month-grid [year]="2026" [months]="months()" locale="de" ariaLabel="Auszüge 2026" (monthClick)="open($event)" />
<lc-next-step-card actionsLayout="stacked" primaryLabel="Importieren" secondaryLabel="Später"
                    [secondaryDisabled]="true" secondaryDisabledReason="Erst nach dem Import" />
```

**finligence (source precedence):** `<lc-switch describedBy="quellen-grund" />` beside `<p id="quellen-grund">…</p>`, and `ICON_ARROW_UP` in `provideLcIcons`.

- **Stories (design.life-cockpit.de):** `components-chat--stop-streaming-de`, `components-chat--message-footer-de`, `layout-app-shell--aside-fill-with-chat-de`, `layout-app-shell--bottom-bar-de`, `data-display-table--current-row-de`, `form-file-upload--file-states-de`, `form-file-upload--rejections-de`, `form-file-upload--own-open-button-de`, `data-display-month-grid--default`, `data-display-month-grid--german`, `form-switch--described-by-reason-de`, `components-markdown--nested-lists`, `feedback-next-step-card--stacked-built-in-actions-de`
