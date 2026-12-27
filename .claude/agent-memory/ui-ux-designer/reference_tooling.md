---
name: reference-tooling
description: Where the kit repo is and which shell forms run without approval (story-shots, nx, contrast via --measure)
metadata:
  type: reference
---

- Kit repo: /Users/eric/Documents/Projekte/life-cockpit/lc-design-system (the agent cwd may be a life-os worktree).
- Runs without approval: `cd <repo> && node tools/agents/story-shots.mjs …` and `cd <repo> && npx nx run angular-ui-kit:<target>` (use run_in_background for build-storybook, about 2–3 min).
- `build-storybook` must run from the repo root: from the `requests/` cwd it fails at once (`MainFileMissingError`, configDir is cwd-relative). Memory files go to the absolute `<repo>/.claude/agent-memory/ui-ux-designer/`; a relative path after a `cd` landed in `requests/.claude/` (032).
- Needs approval (avoid): `git -C`, `node -e`, `node <any other script>`, compound commands with `mkdir`/redirection, `md5`, `head` after `;`, `for … $f` loops. Byte-compare two shots with `diff -q a.png b.png && echo SAME` (runs free, 051).
- WCAG contrast: compute it inside `--measure` (a JS luminance function on computed colours), not with a separate node script.
- If story-shots says "build is older than src" after the developer amended a commit, `build-storybook` may be an Nx cache hit that leaves the old mtimes: use `npx nx run angular-ui-kit:build-storybook --skip-nx-cache` (about 20 s). The rebuild wipes the developer's `dist/storybook/angular-ui-kit/zz-<NNN>/` measure modules.
- story-shots measure runs before the screenshot, so a measure can click or scroll first (log-viewer search toggle, scroll up for jump-to-bottom).
- **Frozen builds of 4.0.0 for comparison (092):** Storybook `tmp/092/storybook-4.0.0`, demo in the sibling copy `lc-design-system-v4/dist/demo/browser`. `tmp/092/shots.mjs` is `story-shots.mjs` without the stale check (`SB_DIR`, `DEMO_DIR`). `tmp/092/pw.mjs` starts a server at import, so each script on it ends with `process.exit(0)` (`done()` of `lib.mjs`).
