---
name: reference-gates-and-measuring
description: Gate order, baselines, Jest/compat/story-shots quirks, compare noise and measuring recipes for this repo
metadata:
  type: reference
---

- **Baselines after 083 r2 (2026-12-11):** Jest 448 suites, 8378 passed, 8 skipped; lint 159 warnings; compat 22 172 checks; test:tools 23.
- **Order:** all src/spec/story edits → lib build → `build-storybook --skip-nx-cache` (grep `Failed to build the preview`; it also type-checks stories) → shots → commit → full Jest `--maxWorkers=4` → compat `--only=22 --work=<scratchpad>/compat-<NNN>` (fresh dir; never beside Jest). Never run the lib build after the Storybook build (rewrites token mtimes; story-shots refuses older builds).
- **Jest:** one file `--testFile=<substring> --output-style=static --skip-nx-cache` (`--testPathPattern` is ignored). Full runs lose 1–2 suites to worker SIGSEGV: run those alone, add their counts.
- **Lint:** errors via `--quiet`; unescaped backticks inside a template-literal story description = "Parsing error: ',' expected"; `\`` inside a double-quoted string = no-useless-escape. Test-only components need an `lc-` selector.
- **test:tools** parses story descriptions: a story parse error shows up there as "description ends before …".
- **story-shots:** prints only differing shots with `--compare`; progress = count files in `--out`. Jobs can hang mid-run (no new file for minutes): keep batches ≤ 25 ids, run in the background, kill the hung job and its `chrome-headless-shell`, rerun the rest. Whole tally by hash: `tmp/083/build/hashall.py`. There is no `timeout` command; Bash calls over 180 s go to the background, so wait in loops of ≤ 165 s. Parallel jobs may crash at exit (`ENOTEMPTY`) after writing all shots. Plays run before `--measure`: wait 2.5 s, then read `document.activeElement`. `--forced-colors` needs its own `--out`.
- **Known compare noise:** app-shell *Full Height Nav* 1024/1280, *Toasts in the Shell*, *Wide Page* (1 px), table Full Featured/Filtering/Pagination 1280, chat/log timestamps, icon *All Icons*, popover *Placement* 360, drawer close ring. Recheck by reshooting into a new `--out` with `--compare`.
- **Pixel diff:** `python3 -I tmp/083/build/pdiff.py <dir> <shot names…>` (Pillow; bbox + count vs the 083 baseline dir; edit the baseline path). Side-by-side crop via PIL, then Read one PNG.
- **Manifest check:** `node tools/generate-components-manifest.mjs` → `dist/storybook/angular-ui-kit/manifests/components.json`, `{v, components: {<story-title-id>: …}}`.
- **Node scripts that import repo packages** (sass, …) must live in repo `tmp/`, not the scratchpad.
- **Compat rows:** button CSS is global (`ViewEncapsulation.None`), other components' CSS carries `[_ngcontent-…]`; prerendered CSS may be minified (allow optional spaces, `::?`), media queries may become range syntax.
- **Measures that need focus/scroll** change the shot: keep `--compare` jobs measure-free.

Related: [[feedback-build-pitfalls]]
