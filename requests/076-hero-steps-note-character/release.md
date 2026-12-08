# Release 076: @lifecorner/angular-ui-kit 3.55.0

- **Version:** 3.55.0 (minor, previous 3.54.0)
- **Release commit:** on `feat/3.55-hero-steps-note-character` (hash in the commit log); code gate commit f96f917, `git diff --stat f96f917 -- libs tools` empty

## Gates

| Gate | Result |
|---|---|
| Unit tests (`--ci`) | 425 suites, 7986 passed, 8 skipped (build.md round 4, f96f917; not rerun, code unchanged) |
| Lint | 0 errors (build.md round 4) |
| Production build | ok, 129 entries, `dist` version 3.55.0 (rerun, 14.1 s, Node 24.21) |
| Tool tests | 22/22 in round 2; `tools/` unchanged since (not rerun) |
| Storybook build | ok (build.md round 4) |
| Consumer check Angular 22 | 158 checks PASS (round 3, 119afbe; the round-4 change is a browser-only key listener, prerendered HTML unchanged); 21 / 21.0 / 22.0 not run: CI runs the matrix on `main` before the tag |
| check-entries | 31/31; header-only app 407.5 kB raw / 125.0 kB gzip / 110.25 kB CLI (3.54: 510.2 / 148.1 / 127.57) |
| Package contents (`npm pack --dry-run`) | 454 files, 1.7 MB packed, 8.2 MB unpacked (3.54.0: 444 files, 1.7 MB / 8.1 MB); no specs or stories except the known `src/styles/*.spec.ts`; assets (41) and `icon-names.json` present |

## Open items

None. Review round 4: F-1 … F-5 closed (F-2 and F-3 shipped as D-21 / D-22). No `queue` or `backlog` rows.

## Release through the pipeline

1. `git switch main && git merge --ff-only <branch>`, then `git push origin main` (also pushes the log commit 5e9fac4 of 075), and wait for CI
2. The annotated tag `v3.55.0` on the release commit, pushed alone: starts `publish-npm.yml`
3. Public once the npm stage is approved with 2FA (`npm stage approve <id>`)

## For the requester

- **Install:** `npm install @lifecorner/angular-ui-kit@3.55.0` (public after the owner's approval)
- **Closes:** life-os G-OP1, G-OP4, G-OP8, G-OP11, G-OP12, kit-gap-header-menu (cockpit initial bundle: header-only app 148.1 → 125.0 kB gzip); P-1 and P-2 (no host tooltip)
- **Use it:**

```html
<lc-hero color="aurora" [grid]="true" edge="curve" title="…">
  <lc-device-frame-notes>
    <lc-device-frame>…</lc-device-frame>
    <lc-note frame-notes title="…" detail="…" example="true" />
  </lc-device-frame-notes>
</lc-hero>
<lc-steps [steps]="steps" [headingLevel]="3" />
```

  Set `--lc-hero-edge-color` to the next section's colour. In unit tests that open the header's user menu, render the defer blocks first (see the changelog, Compatibility).

- **Stories:** `layout-hero--aurora`, `--aurora-grid`, `--curved-edge`, `data-display-steps--default`, `components-note--default`, `data-display-device-frame-notes--default`, `components-character--website-poses`, `navigation-header--default`, `layout-hero--aurora-band`
