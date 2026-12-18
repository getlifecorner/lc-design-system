# Release 086: @lifecorner/angular-ui-kit 3.62.0

- **Version:** 3.62.0 (minor, previous 3.61.0)
- **Release commit:** see `git log` (`release: 3.62.0 — …`) on `feat/3.62-markdown-lists-alert-chat-padding`, then fast-forwarded to `main` together with the 085 log commit `29822a7`

## Gates

The code (`libs`, `tools`) is unchanged since the developer's gate commit `e2af722` (`git diff --stat e2af722 -- libs tools` is empty before the version bump; afterwards it shows only `CHANGELOG.md` and `package.json`), so the gates of `build.md` → *Gates* (round 4) stand. This step ran the build and the pack check with the new version, and the compat matrix on all four majors, because the developer ran it on Angular 22 only and the three new prerender rows (lists, solid alert, `iconLabel`) match attribute serialisation (3.59.0 lesson).

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 472 suites, 8,665 passed, 8 skipped, 0 failed (on `e2af722`; `header.axe` and `menu.backlog-072` hit the 5 s axe timeout under machine load in the full run and pass alone) |
| Lint | 0 errors, 159 warnings (= baseline) |
| Production build | green; `dist/libs/angular-ui-kit/package.json` says 3.62.0 (this step, `tmp/086/build.log`; 15 min wall time uncached on this machine) |
| Tool tests | 26 of 26 (on `e2af722`) |
| Storybook build | green, no preview error (round 4) |
| Consumer check Angular 21.0 · 21 · 22.0 · 22 | 4 of 4 PASS, 0 failures (21.0.9, 21.2.28, 22.0.8, 22.3.4; this step, `tmp/086/compat.log`; install, AOT build and prerender ok, 182–183 prerendered-HTML checks per major); the lists, solid-alert and `iconLabel` rows are ok on each. About 50 min wall time on a machine at load 21 |
| Package contents (`npm pack --dry-run`) | 454 files, 1.7 MB packed, 8.4 MB unpacked (3.61.0: 454 files, 8.39 MB; `tmp/086/pack.log`). 0 `.spec.ts` / stories; 41 asset files, styles and `icon-names.json` in; no new entry |

## Open items

| ID | Finding | Source | Route |
|---|---|---|---|
| 086-s1 | *Five Destinations* story frame (`navigation-bottom-nav--five-destinations`) at 320 and 360 px: the bottom nav's right edge overhangs the bordered demo frame by about 14 px. Story only (the component is unaffected), identical in `baseline-nav` before 086; older than this release, found in round 4 after the owner's cut-off (2026-12-18 01:14), so it goes to the inbox | review r4 #7 | queue |
| 086-n1 | EN five items at 360 px: „Household“ / „Documents“ 2.8 px of ink apart (accepted limit) | design §10/§11, review r3 | backlog |
| 086-n2 | EN five items at 320 px without a hyphenation dictionary breaks „Househol\|d“ mid-word (legible, no overlap) | design §10/§11, review r3 | backlog |
| 086-n3 | A raw compound without a soft hyphen that is wider than its column breaks anywhere the dictionary lacks it; neighbours 2–4 px apart (lazy German raw labels 4.3 / 2.2 / 3.6), never overlapping | design §11, review r3 | backlog |
| 086-n4 | Forced colours: the current bottom-nav label is bold again (the UA drops `text-shadow`), so its width may change there; measured only at 360 | design §11 | backlog |

`086-s1` is not a `must-fix` or `should-fix`; it is routed `queue` because of the owner's cut-off rule (older faults found late go to the inbox), as the dispatcher instructed. The four `backlog` rows are appended to `requests/BACKLOG.md`; 086-n1…n3 are also in the changelog under *Known*. All other findings of `review.md` (r1 #1–#3, r2 #4, r3 #5/#6) are fixed in this release; `design.md` and `build.md` list no further limit. Not a finding: the 3.61.0 *Known* entry on lists stays in the 3.61.0 section as history; the 3.62.0 *Fixed* entry closes it.

## Release through the pipeline

1. `git switch main && git merge --ff-only <branch>`, then `git push origin main` (carries `29822a7`), and wait for CI
2. The annotated tag `v3.62.0` on the release commit, pushed alone: starts `publish-npm.yml` (tests, build, `npm stage publish` with OIDC and provenance)
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.62.0` (public after the owner's approval)
- **Closes:** 085-s1, 085-s2 (Markdown lists), finance-intelligence fragen-2026-12-15 rows 10–14 (floating alert, chat padding, status connector, aside padding, labelled icon); review findings: chat plain-text leading space, bottom-nav label overlap, docked-window head, lazy German bottom-nav overlap

**finance-intelligence (fragen):**

```html
<!-- row 10: a bar above the bottom nav that nothing shows through -->
<lc-alert variant="info" surface="solid" title="Frage läuft" message="Die Antwort wird erstellt …" />

<!-- rows 11 and 13: a docked tool window that stands 16 px from the column's edge -->
<style>
  lc-app-page { --lc-app-page-aside-padding-inline: 16px; }
  lc-chat { --lc-chat-messages-pad-inline: 16px; --lc-chat-input-area-pad: 16px; }
</style>
<lc-chat [messages]="messages" [showAvatars]="false" />
```

```ts
// row 14: the calculator icon says what it means where it stands
const items: DescriptionListItem[] = [
  { term: 'Abweichung zum Plan', value: '+12.345,00 €', icon: 'calculator', iconLabel: 'von der KI berechnet' },
];
```

Row 12 needs no change: with `[showAvatars]="false"` a status message no longer draws a connector line. Remove the −12 px margin and the `overflow-x: hidden` workaround of the agent window, and the wrapper on `--color-floating-bar-surface` around the alert.

**Owner / life-os / any chat or legal page (085-s1, 085-s2):** no change in your code. `- a` followed by `1. b` is a bulleted list and then a numbered one, and a list right after a paragraph line ends the paragraph; text after a list and a blank line is a `<p>` (16 px margin, chat 6 px).

**Every bottom-nav consumer:** the current label is painted semibold instead of bold (the bar never changes height when you select an item), and in items under 67 px labels are 11 px and stay inside their item. Keep labels to one short word; give a long German compound a soft hyphen (`'Haushalts­übersicht'`).

- **Stories:** `feedback-alert--solid-surface`, `feedback-alert--floating-over-a-scrolling-page(-de)`, `components-chat--status-without-avatars-de`, `components-chat--padding-hooks-de`, `layout-app-shell--docked-agent-window-de`, `layout-app-shell--aside-padding-de`, `components-description-list--icon-with-a-label`, `components-markdown--lists-without-blank-lines(-de)`, `navigation-bottom-nav--five-destinations`, `layout-app-shell--lazy-side-navigation-german`
