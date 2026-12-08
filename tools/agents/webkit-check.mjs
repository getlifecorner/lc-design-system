#!/usr/bin/env node
/**
 * Behaviour checks of Storybook stories (or any static site) in real WebKit,
 * with Chromium as the control, for the agent pipeline (.claude/agents/).
 * Request 082 (backlog 054-n2, AC-21/22; AC-8/9 of item B).
 *
 * No dependency of the repository: Playwright 1.64.0 comes from the npx cache
 * (the script runs `npx -y playwright@1.64.0 --version` once if it is not
 * there and then imports `~/.npm/_npx/<hash>/node_modules/playwright-core`
 * whose package.json says 1.64.0), and the browsers from the Playwright cache
 * (`~/Library/Caches/ms-playwright` or `~/.cache/ms-playwright`: WebKit 2370,
 * Chromium 1248). A missing browser prints the install command
 * (`npx -y playwright@1.64.0 install webkit`) and exits with 2.
 *
 * Prerequisite for stories: the static Storybook build
 * (`npx nx run angular-ui-kit:build-storybook` → dist/storybook/angular-ui-kit);
 * the script serves it itself and refuses a build older than the source.
 *
 * Usage:
 *   node tools/agents/webkit-check.mjs --check=focus
 *        [--stories=feedback-modal--return-focus-to,…] [--browsers=webkit,chromium]
 *   node tools/agents/webkit-check.mjs --check=load
 *        [--stories=layout-hero--settled-on-load] [--widths=360,1280] [--themes=light,dark]
 *        [--browsers=webkit,chromium]
 *   node tools/agents/webkit-check.mjs --check=load --serve=<static dir> --path=/de/
 *   node tools/agents/webkit-check.mjs --check=details --serve=<prerendered dir> [--path=/]
 *        [--widths=360,1280] [--browsers=webkit,chromium]
 *
 * --check=focus (dialogs): for every story, at 1280 px (mouse click) and at
 *   360 px (a phone: touch, tap), every trigger (`lc-button` outside the
 *   dialogs) opens its dialog and every close path closes it: ×
 *   (`.lc-modal__close`), Escape, the backdrop, and each footer button. After
 *   close `document.activeElement` must be the trigger's `<button>`. The
 *   element focused when the dialog opens is recorded; with `--expect-initial=<text>`
 *   (default for stories whose id contains `initial-focus`: "Abbrechen") it
 *   must be a `<button>` with that text. A dialog the story's play function
 *   opened on load is checked first (initial focus, Escape, return).
 * --check=load: a `transitionrun` listener is installed before navigation
 *   (`addInitScript`); after `load`, Angular stability (when testabilities
 *   exist), two frames and 1 s, the count must be 0. Then the control: hover
 *   the first visible `.btn-primary`; at least one transition must start (the
 *   listener works, hover transitions are kept). `colorScheme` follows the
 *   theme, `reducedMotion` is `no-preference`. For stories the theme class
 *   (`light` / `dark`) is put on `<html>` before the story renders, as in an
 *   app that writes it into its HTML (`--theme-class=early`, the default).
 *   `--theme-class=late` leaves it to Storybook's theme decorator, which sets
 *   it about 100 ms after the story rendered: in light the colours then change
 *   once and their transitions run (request 082: 6 on
 *   `layout-hero--settled-on-load` in light, 0 in dark, the default look).
 *
 * --check=details (lc-disclosure, request 082 G, G-OP28, AC-23): the page
 *   (`--serve` + `--path`, e.g. the prerendered compat app; or `--stories`)
 *   opens with JavaScript disabled (`javaScriptEnabled: false`). For every
 *   `details.lc-disclosure`: a click on its summary, Enter and Space must each
 *   flip `open` and flip it back. Before the keys the summary is focused and
 *   proven to be in the tab order (Shift+Tab, then Tab returns to it).
 *
 * Prints one JSON line per check and a summary line per browser
 * ({ summary, browser, version, checks, failed }); exit code 1 when any check
 * failed, 2 when a browser or the build is missing.
 */
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const STORYBOOK = join(ROOT, 'dist/storybook/angular-ui-kit');
const PLAYWRIGHT = '1.64.0';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, '').split('=');
    return [k, v.length ? v.join('=') : true];
  }),
);
const list = (v, fallback) => (typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : fallback);

function fail(message, code = 2) {
  console.error(`webkit-check: ${message}`);
  process.exit(code);
}

const check = args.check;
if (!['focus', 'load', 'details'].includes(check)) fail('pass --check=focus, --check=load or --check=details');
const browsers = list(args.browsers, ['webkit', 'chromium']);
const FOCUS_STORIES = [
  'feedback-modal--return-focus-to',
  'feedback-modal--initial-focus',
  'feedback-confirmdialog--return-focus-to',
  'feedback-confirmdialog--initial-focus-cancel-de',
];
const serveDir = typeof args.serve === 'string' ? resolve(ROOT, args.serve) : null;
const sitePath = typeof args.path === 'string' ? args.path : '/';
const stories = list(
  args.stories,
  check === 'focus' ? FOCUS_STORIES : serveDir ? [] : check === 'details' ? ['components-disclosure--faq-group'] : ['layout-hero--settled-on-load'],
);
const widths = list(args.widths, ['360', '1280']).map(Number);
const themes = list(args.themes, ['light', 'dark']);

// --- Playwright from the npx cache ---

function findPlaywrightCore() {
  const npx = join(homedir(), '.npm/_npx');
  if (!existsSync(npx)) return null;
  for (const hash of readdirSync(npx)) {
    const pkg = join(npx, hash, 'node_modules/playwright-core/package.json');
    if (existsSync(pkg) && JSON.parse(readFileSync(pkg, 'utf8')).version === PLAYWRIGHT) return dirname(pkg);
  }
  return null;
}
let core = findPlaywrightCore();
if (!core) {
  spawnSync('npx', ['-y', `playwright@${PLAYWRIGHT}`, '--version'], { stdio: 'ignore' });
  core = findPlaywrightCore();
}
if (!core) fail(`no playwright-core ${PLAYWRIGHT} in ~/.npm/_npx - run \`npx -y playwright@${PLAYWRIGHT} --version\``);
const pw = await import(pathToFileURL(join(core, 'index.mjs')).href);

for (const name of browsers) {
  if (!pw[name]) fail(`unknown browser ${name} (webkit, chromium, firefox)`);
  if (!existsSync(pw[name].executablePath())) fail(`${name} is not in the Playwright cache - run \`npx -y playwright@${PLAYWRIGHT} install ${name}\``);
}

// --- Static server: the Storybook build or --serve ---

const SITE = serveDir ?? STORYBOOK;
if (serveDir) {
  if (!existsSync(serveDir)) fail(`no directory ${args.serve}`);
} else {
  if (!existsSync(join(STORYBOOK, 'index.json'))) fail('no Storybook build in dist/storybook/angular-ui-kit - run `npx nx run angular-ui-kit:build-storybook` first');
  const newest = (dir) =>
    readdirSync(dir, { withFileTypes: true }).reduce((n, e) => Math.max(n, e.isDirectory() ? newest(join(dir, e.name)) : statSync(join(dir, e.name)).mtimeMs), 0);
  const changed = Math.max(newest(join(ROOT, 'libs/angular-ui-kit/src')), newest(join(ROOT, 'libs/angular-ui-kit/.storybook')));
  if (changed > statSync(join(STORYBOOK, 'index.json')).mtimeMs) fail('the Storybook build is older than libs/angular-ui-kit/src - run `npx nx run angular-ui-kit:build-storybook` first');
  const ids = Object.values(JSON.parse(readFileSync(join(STORYBOOK, 'index.json'), 'utf8')).entries).map((e) => e.id);
  const unknown = stories.filter((id) => !ids.includes(id));
  if (unknown.length) fail(`unknown story id(s): ${unknown.join(', ')}`);
}
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.map': 'application/json',
};
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(SITE, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!file.startsWith(SITE) || !existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const storyUrl = (id, theme) => `${base}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story&globals=theme:${theme}`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Short description of the focused element. */
const ACTIVE = `(() => {
  const a = document.activeElement;
  if (!a || a === document.body) return { tag: a ? 'body' : null };
  return { tag: a.tagName.toLowerCase(), text: (a.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40), label: a.getAttribute('aria-label') };
})()`;

// --- Checks ---

const results = [];
function report(line) {
  results.push(line);
  console.log(JSON.stringify(line));
}

async function settle(page) {
  await page.evaluate(async () => {
    const t = globalThis.getAllAngularTestabilities?.();
    if (t?.length) await Promise.race([Promise.all(t.map((x) => new Promise((r) => x.whenStable(r)))), new Promise((r) => setTimeout(r, 3000))]);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

async function loadCheck(browser, name, version) {
  const targets = serveDir ? [{ label: sitePath, url: `${base}${sitePath}` }] : stories.map((id) => ({ label: id, id }));
  for (const target of targets) {
    for (const width of widths) {
      for (const theme of themes) {
        const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'no-preference' });
        if (target.id && args['theme-class'] !== 'late') {
          await context.addInitScript((cls) => {
            const set = () => document.documentElement?.classList.add(cls);
            if (document.documentElement) set();
            else document.addEventListener('readystatechange', set, { once: true });
          }, theme);
        }
        await context.addInitScript(() => {
          globalThis.__lcTransitions = [];
          document.addEventListener(
            'transitionrun',
            (e) => {
              const el = e.target;
              const cls = typeof el.className === 'string' ? el.className.split(' ').filter(Boolean).slice(0, 2).join('.') : '';
              globalThis.__lcTransitions.push(`${el.tagName?.toLowerCase()}${cls ? '.' + cls : ''} ${e.propertyName}`);
            },
            true,
          );
        });
        const page = await context.newPage();
        await page.goto(target.url ?? storyUrl(target.id, theme), { waitUntil: 'load' });
        if (target.id) await page.waitForFunction(() => document.querySelector('#storybook-root')?.children.length > 0, null, { timeout: 20000 });
        await settle(page);
        await wait(1000);
        const onLoad = await page.evaluate(() => globalThis.__lcTransitions.slice());
        let control = null;
        const cta = page.locator('.btn-primary:visible').first();
        if (await cta.count()) {
          await cta.hover();
          await wait(400);
          const after = await page.evaluate(() => globalThis.__lcTransitions.slice());
          const duration = await cta.evaluate((el) => getComputedStyle(el).transitionDuration);
          control = { transitions: after.length - onLoad.length, started: after.slice(onLoad.length, onLoad.length + 6), duration };
        }
        const pass = onLoad.length === 0 && (control === null || control.transitions >= 1);
        report({ check: 'load', browser: name, version, target: target.label, width, theme, themeClass: target.id ? (args['theme-class'] === 'late' ? 'late' : 'early') : 'site', transitions: onLoad.length, first: onLoad.slice(0, 10), control, pass });
        await context.close();
      }
    }
  }
}

async function detailsCheck(browser, name, version) {
  const targets = serveDir ? [{ label: sitePath, url: `${base}${sitePath}` }] : stories.map((id) => ({ label: id, url: storyUrl(id, 'light') }));
  for (const target of targets) {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(target.url, { waitUntil: 'load' });
      const items = page.locator('details.lc-disclosure');
      const count = await items.count();
      if (!count) report({ check: 'details', browser: name, version, target: target.label, width, items: 0, pass: false });
      for (let i = 0; i < count; i++) {
        const details = items.nth(i);
        const summary = details.locator(':scope > summary');
        const text = (await summary.innerText()).trim().replace(/\s+/g, ' ').slice(0, 40);
        const isOpen = () => details.evaluate((d) => d.open);
        const focused = () => summary.evaluate((s) => document.activeElement === s);
        for (const how of ['click', 'Enter', 'Space']) {
          const before = await isOpen();
          let tabbable = null;
          if (how !== 'click') {
            await summary.focus();
            await page.keyboard.press('Shift+Tab');
            await page.keyboard.press('Tab');
            tabbable = await focused();
          }
          const act = () => (how === 'click' ? summary.click() : page.keyboard.press(how));
          await act();
          await wait(100);
          const flipped = await isOpen();
          await act();
          await wait(100);
          const back = await isOpen();
          report({ check: 'details', browser: name, version, target: target.label, width, item: i, summary: text, how, before, flipped, back, tabbable, pass: flipped === !before && back === before && tabbable !== false });
        }
      }
      await context.close();
    }
  }
}

async function focusCheck(browser, name, version) {
  const modes = [
    { label: 'desktop-1280-click', viewport: { width: 1280, height: 900 }, touch: false },
    { label: 'phone-360-tap', viewport: { width: 360, height: 780 }, touch: true },
  ];
  for (const id of stories) {
    const expectInitial = typeof args['expect-initial'] === 'string' ? args['expect-initial'] : id.includes('initial-focus') ? 'Abbrechen' : null;
    for (const mode of modes) {
      const context = await browser.newContext({ viewport: mode.viewport, hasTouch: mode.touch, isMobile: mode.touch && name !== 'firefox', reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto(storyUrl(id, 'light'), { waitUntil: 'load' });
      await page.waitForFunction(() => document.querySelector('#storybook-root')?.children.length > 0, null, { timeout: 20000 });
      await settle(page);
      await wait(800);
      const dialog = page.locator('[role="dialog"]:visible');
      // Triggers: the lc-button hosts outside the dialogs, marked once so locators can find them.
      const triggerCount = await page.evaluate(() => {
        const hosts = [...document.querySelectorAll('#storybook-root lc-button')].filter((h) => !h.closest('lc-modal, lc-confirm-dialog'));
        hosts.forEach((h, i) => h.setAttribute('data-wkc-trigger', String(i)));
        return hosts.length;
      });
      const triggers = { nth: (i) => page.locator(`[data-wkc-trigger="${i}"]`) };
      const isTrigger = (i) =>
        triggers.nth(i).evaluate((host) => document.activeElement === host.querySelector('button'));
      const initialOk = (initial) => !expectInitial || (initial.tag === 'button' && initial.text === expectInitial);

      // A dialog the play function opened (keyboard): initial focus, Escape, return to the first trigger.
      if (await dialog.count()) {
        const initial = await page.evaluate(ACTIVE);
        await page.keyboard.press('Escape');
        await dialog.first().waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
        await wait(300);
        const active = await page.evaluate(ACTIVE);
        const returned = await isTrigger(0);
        report({ check: 'focus', browser: name, version, story: id, mode: `play-keyboard (${mode.label})`, trigger: 0, path: 'Escape', initial, active, pass: returned && initialOk(initial) });
      }

      for (let t = 0; t < triggerCount; t++) {
        const trigger = triggers.nth(t);
        const triggerText = (await trigger.innerText()).trim();
        const open = async () => {
          if (mode.touch) await trigger.locator('button').tap();
          else await trigger.locator('button').click();
          await dialog.first().waitFor({ state: 'visible', timeout: 3000 });
          await wait(300);
          return page.evaluate(ACTIVE);
        };
        // Close paths: ×, Escape, backdrop, then every footer button (read from the open dialog).
        await open();
        const footer = await dialog.first().locator('button:not(.lc-modal__close)').evaluateAll((bs) => bs.map((b) => (b.textContent || '').trim()).filter(Boolean));
        await page.keyboard.press('Escape');
        await dialog.first().waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
        await wait(300);
        const paths = ['×', 'Escape', 'backdrop', ...footer.map((f) => `footer:${f}`)];
        for (const path of paths) {
          const initial = await open();
          if (path === '×') {
            const close = dialog.first().locator('.lc-modal__close');
            if (mode.touch) await close.tap();
            else await close.click();
          } else if (path === 'Escape') {
            await page.keyboard.press('Escape');
          } else if (path === 'backdrop') {
            if (mode.touch) await page.touchscreen.tap(4, 4);
            else await page.mouse.click(4, 4);
          } else {
            const button = dialog.first().locator('button:not(.lc-modal__close)', { hasText: path.slice('footer:'.length) }).first();
            if (mode.touch) await button.tap();
            else await button.click();
          }
          let closed = await dialog.first().waitFor({ state: 'hidden', timeout: 3000 }).then(() => true, () => false);
          // A dialog that doesn't close on the backdrop (lc-confirm-dialog) is not a failure: close it with Escape.
          const stays = !closed && path === 'backdrop';
          if (stays) {
            await page.keyboard.press('Escape');
            closed = await dialog.first().waitFor({ state: 'hidden', timeout: 3000 }).then(() => true, () => false);
          }
          await wait(300);
          const active = await page.evaluate(ACTIVE);
          const returned = await isTrigger(t);
          report({ check: 'focus', browser: name, version, story: id, mode: mode.label, trigger: triggerText, path: stays ? 'backdrop (stays open), Escape' : path, initial, active, pass: closed && returned && initialOk(initial) });
          if (!closed) {
            await page.keyboard.press('Escape');
            await wait(300);
          }
        }
      }
      await context.close();
    }
  }
}

let failed = 0;
for (const name of browsers) {
  const browser = await pw[name].launch();
  const version = browser.version();
  const start = results.length;
  try {
    if (check === 'load') await loadCheck(browser, name, version);
    else if (check === 'details') await detailsCheck(browser, name, version);
    else await focusCheck(browser, name, version);
  } finally {
    await browser.close();
  }
  const mine = results.slice(start);
  const bad = mine.filter((r) => !r.pass).length;
  failed += bad;
  console.log(JSON.stringify({ summary: check, browser: name, version, checks: mine.length, failed: bad }));
}
server.close();
process.exit(failed ? 1 : 0);
