# Release 074: @lifecorner/angular-ui-kit 3.53.0

- **Version:** 3.53.0 (minor, previous 3.52.0; npm and tags end at 3.52.0)
- **Release commit:** on `feat/3.53-select-count-backlog` (fast-forward onto `main`; `origin/main` has not moved). Includes 074-s1 and X-7.

## Gates

| Gate | Result |
|---|---|
| Unit tests, lint, tools, Storybook build | developer, Node 24, commit 8f4d082: 414 suites, 7786 passed, 8 skipped; lint 0 errors; tools 22/22; Storybook green. `git diff --quiet 8f4d082 -- libs/angular-ui-kit/src tools` holds |
| Production build | green, 11.1 s, 127 entries; `dist/…/package.json` = 3.53.0 |
| Consumer check Angular 22 | pass on 8f4d082 (Node 24): 144/144 prerendered-HTML checks (`tmp/074/s2/compat22.log`); 21.x left to CI |
| Package contents (`npm pack --dry-run`) | 444 files, 1.7 MB packed / 8.1 MB unpacked (3.52.0: 444, 1.7 MB / 8.0 MB); no stories, 9 `src/styles/*.spec.ts` (known), `icon-names.json` present |

## Open items

| ID | Finding | Source | Route |
|---|---|---|---|
| 054-n2 | WebKit/Safari focus-return check of the modal and confirm-dialog stories (now also *initialFocus*), not run: no WebKit driver in the agents' environment. Row kept in `BACKLOG.md` | review AC-13 | backlog |
| S1.13 | `lc-diff-viewer`: the pane header scrolls with its pane. Pre-existing known limit, named in the changelog | design §S1.13 | none (owner 2026-12-06: nothing else to backlog) |

Closed in this release: review S-1 (074-s1, chat history) and X-7 (diff viewer).

## Release through the pipeline

1. Release commit
2. `git switch main && git merge --ff-only feat/3.53-select-count-backlog`, `git push origin main`, wait for CI
3. The annotated tag `v3.53.0` on the release commit, pushed alone: starts `publish-npm.yml`
4. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.53.0` (public after the owner's approval)
- **Closes:** 073-F1; backlog 072-n1…n5, 073-n1…n4; finance-intelligence investitionen-prove-2026-11-28 row 1, app-shell-prove-2026-11-29 rows 1–2, fragen-2026-12-04 rows 1–3, benutzer-2026-12-04 row 1, massnahmen-2026-12-04 row 1, designsprache-2-2026-12-05 rows 1–6
- **Use it:**

```html
<lc-select [options]="options" [multiple]="true" selectedCountLabel="{n} ausgewählt" />
<lc-combobox label="Kostenstelle" [required]="true" />
<lc-chat [maxLength]="500" [sendDisabled]="busy" sendDisabledLabel="Bitte warten" />
<lc-money [amountMinor]="52253000" currency="EUR" precision="whole" />
<lc-progress-bar [value]="40" color="neutral" />
<lc-table [columns]="cols" [data]="rows" headStyle="sentence" />
```

- **Stories:** the stories named in `build.md` (e.g. *Multiple (DE)*, *Required (DE)*, *Character Limit (DE)*, *Focus From Outside*, *Total With Value Lines (DE)*, *Status Tones (DE)*, *Whole Units (DE)*, *Sentence Head (DE)*, *Legend at the Start (DE)*, *Collapsed Rail (DE)*)
