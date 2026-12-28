import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { axeOptions } from './axe-options.mjs';

const TAGS = ['wcag2a', 'wcag2aa'];

test('axe checks the contrast, but not with forced colours', () => {
  assert.deepEqual(axeOptions(TAGS), { runOnly: { type: 'tag', values: TAGS } });
  assert.deepEqual(axeOptions(TAGS, { forcedColors: true }), {
    runOnly: { type: 'tag', values: TAGS },
    rules: { 'color-contrast': { enabled: false } },
  });
});

// --- The tool itself on a Storybook of one story. It needs the browser of story-shots.mjs and is
// skipped where there is none.

const TOOL = join(dirname(fileURLToPath(import.meta.url)), 'story-shots.mjs');
const storybook = mkdtempSync(join(tmpdir(), 'story-shots-test-'));
after(() => rmSync(storybook, { recursive: true, force: true }));

const STORY = 'text--inks';
writeFileSync(join(storybook, 'index.json'), JSON.stringify({ v: 5, entries: { [STORY]: { type: 'story', id: STORY } } }));
writeFileSync(
  join(storybook, 'iframe.html'),
  `<!doctype html>
<html lang="en" style="--lc-sheet: #fff">
  <head><title>Inks</title></head>
  <body class="sb-show-main">
    <div id="storybook-root">
      <p id="faint" style="color: #d3d3d3">Light grey on white, 1.5:1</p>
      <p id="band" style="color: #e6f2f5; -webkit-text-fill-color: #e6f2f5; background: #0d2e3c">Light ink on a dark band, 12.5:1</p>
      <img id="picture" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="24" height="24">
    </div>
    <script>window.__STORYBOOK_PREVIEW__ = { currentRender: { phase: 'finished' } };</script>
  </body>
</html>
`,
);

/** What `--axe` reports on the story: `rule target` for each fault, or null without a browser. */
const faults = (...options) =>
  new Promise((done, failed) => {
    const args = [TOOL, `--stories=${STORY}`, '--widths=360', '--themes=light', '--axe', `--out=${storybook}`, ...options];
    execFile(process.execPath, args, { env: { ...process.env, STORYBOOK_DIR: storybook } }, (_, stdout, stderr) => {
      if (stderr.includes('no chrome-headless-shell')) return done(null);
      const { axe, error } = JSON.parse(stdout.split('\n')[0] || '{"error":"no output"}');
      if (!axe) return failed(new Error(`${error} ${stderr}`));
      done(axe.violations.flatMap(({ id, targets }) => targets.map((target) => `${id} ${target}`)).sort());
    });
  });

test('a faint text in a story is reported, a light one on a dark band is not', async (t) => {
  const found = await faults();
  if (!found) return t.skip('no chrome-headless-shell');
  assert.deepEqual(found, ['color-contrast #faint', 'image-alt #picture']);
});

test('with forced colours the ink of the sheet is no fault, and the other rules still run', async (t) => {
  const found = await faults('--forced-colors');
  if (!found) return t.skip('no chrome-headless-shell');
  assert.deepEqual(found, ['image-alt #picture']);
});
