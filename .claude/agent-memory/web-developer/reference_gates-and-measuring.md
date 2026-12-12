---
name: reference-gates-and-measuring
description: Gate order, baselines, Jest/compat/story-shots quirks, compare noise and measuring recipes for this repo
metadata:
  type: reference
---

- **Baselines after 084 (2026-12-12):** Jest 449 suites, 8418 passed, 8 skipped (38–70 s; a run that takes minutes was suspended with the machine: rerun); lint 159 warnings (count with `--output-style=static --skip-nx-cache`); compat 22 172 checks; test:tools 23.
- **Order:** all src/spec/story edits → lib build → `build-storybook --skip-nx-cache` (grep `Failed to build the preview`; it also type-checks stories) → shots → commit → full Jest `--maxWorkers=4` → compat `--only=22 --work=<scratchpad>/compat-<NNN>` (fresh dir; never beside Jest). Never run the lib build after the Storybook build (rewrites token mtimes; story-shots refuses older builds).
- **Jest:** one file `--testFile=<substring> --output-style=static --skip-nx-cache` (`--testPathPattern` is ignored). Full runs lose 1–2 suites to worker SIGSEGV: run those alone, add their counts. The counts appear in the log only with `--output-style=static`.
- **Lint:** errors via `--quiet`; unescaped backticks inside a template-literal story description = "Parsing error: ',' expected"; `\`` inside a double-quoted string = no-useless-escape. Test-only components need an `lc-` selector.
- **test:tools** parses story descriptions: a story parse error shows up there as "description ends before …".
- **story-shots:** prints only differing shots with `--compare`; progress = count files in `--out`. Jobs can hang mid-run (no new file for minutes): keep batches ≤ 25 ids, run in the background, kill the hung job and its `chrome-headless-shell`, rerun the rest. Whole tally by hash: `tmp/083/build/hashall.py`. There is no `timeout` command; Bash calls over 180 s go to the background, so wait in loops of ≤ 165 s. Parallel jobs may crash at exit (`ENOTEMPTY`) after writing all shots. Plays run before `--measure`: wait 2.5 s, then read `document.activeElement`. `--forced-colors` needs its own `--out`.
- **Large-text and density measures** (Chromium or WebKit, root % and `data-density` on `<html>`): `tmp/084/measure.mjs --jobs=<story>:<check> --text=100,200 --density=…`, focus rings `tmp/084/focus.mjs`. Every titled card and stat trend at once (past its box, overlaps, page scroll; three engines): `tmp/story-shots/084/q12.mjs` + `q-sum.mjs`, all 0 after 084. Free-form jobs (id, width, text %, css, js, browser): `node tmp/story-shots/084/page.mjs <jobs.mjs>`, examples `tmp/084/r2-jobs.mjs`, `r5-jobs.mjs` (lines of a text, ink past the box; a suspended machine aborts a run with a 30 s timeout: rerun the rest with `jobs.slice(n)`), axe `r4-axe3.mjs` (paints the page in `--color-background`; without it dark gives false `color-contrast` on a white page); its Chromium line breaks come before the hyphenation dictionary loads, so judge hyphens on story-shots or WebKit. Lanes of batches: `tmp/084/shots2.sh` (1,100 shots in about 5 min with 3 lanes).
- **Known compare noise:** sidenav at 360 (2–4 px, delta ≤ 4), app-shell *Full Height Nav* 1024/1280, *Toasts in the Shell*, *Wide Page* (1 px), table Full Featured/Filtering/Pagination 1280, chat/log timestamps, icon *All Icons*, popover *Placement* 360, drawer close ring. Recheck by reshooting into a new `--out` with `--compare`.
- **Pixel diff:** `python3 -I tmp/083/build/pdiff.py <dir> <shot names…>` (Pillow; bbox + count vs the 083 baseline dir; edit the baseline path). Side-by-side crop via PIL, then Read one PNG.
- **Manifest check:** `node tools/generate-components-manifest.mjs` → `dist/storybook/angular-ui-kit/manifests/components.json`, `{v, components: {<story-title-id>: …}}`.
- **Node scripts that import repo packages** (sass, …) must live in repo `tmp/`, not the scratchpad.
- **Compat after a round with stories or `.mdx` only:** not needed, they aren't in the package (two builds differ only in the line order of `.npmignore`).
- **Compat rows:** button CSS is global (`ViewEncapsulation.None`), other components' CSS carries `[_ngcontent-…]`; prerendered CSS may be minified (allow optional spaces, `::?`), media queries may become range syntax.
- **Measures that need focus/scroll** change the shot: keep `--compare` jobs measure-free.

Related: [[feedback-build-pitfalls]]
