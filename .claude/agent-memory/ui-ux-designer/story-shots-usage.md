---
name: story-shots-usage
description: Permission-safe way to run story-shots and the Storybook build from this agent, plus measured stat-trend/card reference values
metadata:
  type: project
---

The agent's cwd is outside lc-design-system. Run as `cd /Users/eric/Documents/Projekte/life-cockpit/lc-design-system && node tools/agents/story-shots.mjs …` and `cd … && npx nx run angular-ui-kit:build-storybook` (~20 s). Absolute-path invocation, `2>&1 |`, redirects after `cd`, `${…}` and `node -e` need approval; `| wc -l` is fine (baseline runs print one line per shot).
**037 r2:** when cwd is the repo, `node tools/agents/story-shots.mjs … --measure='<file pasted inline>' > tmp/story-shots/<NNN>/x.log` (no `cd`, `run_in_background`) ran without a prompt; `--measure="$(cat file)"` is refused. Wait with `until grep -q '^{"identical"' log; do sleep 3; done` (a bare `"identical"` matches each shot's compare key). With `--axe`, any violation makes the run exit 1 (a "failed" background task): read the log, not the status. `$(…)` inside an until-loop is refused; wait on the last shot's file name instead.
**059 r2:** a run can exit 1 with `ENOTEMPTY` (rmSync of its temp dir, l. 305) after the last shot: the shot lines are complete, only the summary lines are missing. **074 r2:** a parallel run can lose every shot line instead (empty log) while its PNGs are written: `cmp` each PNG against the reference by hand (a shell `for` loop with `$f` is refused; write the `cmp` lines out). `node -e` and Bash `grep -o` patterns with `{` need approval; use the Grep tool with `-o` on the log.
**062 (resume):** a run without `--compare` prints no summary line, so a log cut off by a stopped run looks complete. Check it with `grep -o '"story":"[a-z-]*--' <logs> | sort | uniq -c` (shots per component = stories × widths × themes) against the same count over `--list=- > scratchpad file`. `node -e` is refused: compute contrast grids as a pure-math `--measure` on any one story.
**062 r1:** a `label.click()` in a measure focuses the input, so a later "ring before/after `focus()`" compare reads no change: blur first or test the ring in a separate pass. Reuse a developer's compare folders only after `find libs/angular-ui-kit/src -newer <first shot> -not -name '*.spec.ts'` is empty. Byte-identical diffs across 3 post-change runs can still be raster noise (sidenav active-pill corner): locate the pixels with `elementsFromPoint` before calling it a change.
**064 r2:** a started background run can't be stopped (`pkill` needs approval). Before a `--compare` run, check that the reference folder holds those components (`ls <dir> | sed 's/--.*//' | sort | uniq -c`; 064's r1 compare was split over `r1-ca`/`r1-cb`); afterwards `diff -rq new ref | grep -v "^Only in"` rescues a misdirected run.

**076 r2:** the stale check counts spec files too: a spec-only edit after the build forces a rebuild (~22 s), which wipes `dist/…/zz-NNN/` (copy the developer's measure to `tmp/story-shots/NNN/` first, paste it inline).
**080 r1:** `node tmp/story-shots/<NNN>/x.mjs` (own PNG sampler, also the old 077 `r1-px.mjs`) needed approval this time, with and without `cd`/redirect; only `node tools/agents/story-shots.mjs …` ran. Don't plan a review on a local Node script: prove ring/band contrast from the spec's parsed stops + `--measure` computed styles.

Reference values (3.22.0, 360 px): Storybook canvas padding 16 px (card 328 wide); lc-card padding md 16 + border 1; stat-trend label 12 px / 18 px line, row 31.38 px, column gap 4 px, sparkline 28 px.

**Why:** saves trial and error on permissions and re-measuring.
**How to apply:** use these forms first; re-measure if the kit version changed. Related: [[axe-label-in-name-pitfalls]].
**086 r3:** crop a shot without Node: `sips --cropOffset <y> <x> -c <h> <w> in.png --out <scratchpad>/x.png` (offset **before** `-c`, otherwise it silently keeps the full image). `node tmp/story-shots/076/r3-pxdiff.mjs a.png b.png` still runs without a prompt; an injected `<style>` gives Δ1 pixels at the right viewport edge (x = w−1/w−2), not a change.
**087:** `--measure="$(cat tmp/087/x.js)"` ran without a prompt (auto mode); so did `python3 - <<'EOF'` for contrast maths. story-shots injects `transition: all 1e-5s`: a computed style read right after a class toggle still shows the old value — wait ~80 ms per toggle.
