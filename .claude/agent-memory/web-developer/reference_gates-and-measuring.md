---
name: reference-gates-and-measuring
description: Gate order, baselines, Jest/compat/story-shots quirks, compare noise and measuring recipes for this repo
metadata:
  type: reference
---
- **Baselines after 085 (2026-12-16):** lint 159 warnings (count with `--output-style=static --skip-nx-cache`, errors via `--quiet`); test:tools 26; pack 454 files; Jest/compat counts in `requests/085-*/build.md`.
- **Order:** edits → lib build → `build-storybook --skip-nx-cache` (grep `Failed to build the preview`; type-checks stories) → shots → commit → full Jest `--maxWorkers=4` → compat `--only=22 --work=<scratchpad>/compat-<NNN>` (fresh dir, never beside Jest). Never build the lib after Storybook (story-shots refuses older builds). Bash calls > 180 s go to the background.
- **Jest:** `tmp/085/t.sh <testFile substrings>` (static output, counts + failing names). Full runs may lose 1–2 suites to worker SIGSEGV: rerun alone, add counts. Lint: unescaped backticks in template-literal story text = parse error (test:tools reports it as "description ends before …"); test-only components need an `lc-` selector.
- **story-shots:** `--compare` prints differing shots only; batches ≤ 25 ids; hung job: kill it and its `chrome-headless-shell`; `ENOTEMPTY` at exit after all shots is harmless; plays run before `--measure`; `--forced-colors` needs its own `--out`; keep compare runs measure-free. Lanes `tmp/085/shots.sh <batch files>` (828 shots ≈ 10 min, 3 lanes), tally hash + bbox `python3 -I tmp/085/tally.py <dir>`, side-by-side crops `tmp/085/sbs.py`.
- **Known compare noise:** chat timestamps + caret (every run), sidenav 360, app-shell *Full Height Nav*/*Toasts*/*Wide Page* (1 px), table Full Featured/Filtering/Pagination 1280, icon *All Icons*, popover *Placement* 360, drawer close ring; a dark baseline "light" shot is a theme race.
- **Measures:** free-form jobs (id, w, text %, css, async js, browser) `node tmp/story-shots/084/page.mjs <jobs.mjs>` (examples `tmp/085/*-jobs.mjs`, `tmp/084/r2-jobs.mjs`); large text `tmp/084/measure.mjs`, focus rings `tmp/084/focus.mjs`, axe `tmp/084/r4-axe3.mjs` (paints `--color-background`). Judge hyphens on story-shots or WebKit.
- **Manifest:** `node tools/generate-components-manifest.mjs` → `dist/storybook/angular-ui-kit/manifests/components.json` `{components: {<title-id>: …}}`.
- **Compat:** not needed after story/mdx-only rounds. Rows: component CSS carries `[_ngcontent-…]` (button, toolbar, markdown are global), CSS may be minified, media queries may become range syntax. Node scripts importing repo packages live in repo `tmp/`.
Related: [[feedback-build-pitfalls]]
