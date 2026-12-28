#!/usr/bin/env node
/**
 * Screenshots and measurements of Storybook stories in headless Chromium, for
 * the design reviews of the agent pipeline (.claude/agents/). No dependency:
 * the script serves the static Storybook build itself and drives Playwright's
 * cached chrome-headless-shell over the DevTools protocol (Node's built-in
 * WebSocket). Animations are off (prefers-reduced-motion), so shots are stable;
 * the page is painted in `--lc-sheet`, as an app would. A shot is taken
 * when Storybook has finished the story, the end of its `play` included; a `play`
 * that throws is an error (request 090, story-state.mjs). The blinking text caret
 * is hidden.
 *
 * Prerequisite: `npx nx build-storybook angular-ui-kit` (reads dist/storybook/angular-ui-kit).
 *
 * Usage:
 *   node tools/agents/story-shots.mjs --list=hero
 *   node tools/agents/story-shots.mjs --stories=layout-hero--page-band[,…]
 *        [--widths=360,1024,1280] [--themes=light,dark] [--height=900] [--full]
 *        [--forced-colors] [--touch]
 *        [--measure='<JS expression, may use await; result must be JSON>']
 *        [--axe[=<tags>]]
 *        [--out=tmp/story-shots] [--compare=<baseline dir>]
 *
 * --full shoots the whole page: the viewport grows to the content height before
 * a plain capture (no captureBeyondViewport, request 082 T-1), and the shot is
 * clipped to the content height.
 *
 * --forced-colors also emulates `forced-colors: active` (Windows high
 * contrast), for the forced-colors rules of a component (request 021). The
 * file names stay the same, so give such a run its own --out directory. --axe
 * leaves out the contrast rule in this mode (axe-options.mjs says why).
 *
 * --touch emulates a touch screen (request 090): `(pointer: coarse)` and
 * `(hover: none)` match at every width, and the page gets touch events. Without
 * it the headless browser reports a mouse, also at 360 px. The file names stay
 * the same here too. For --demo as well.
 *
 * Prints one JSON line per shot: { story, width, theme, file, measure, axe }. With
 * --compare, each shot is compared by hash with the file of the same name in the
 * baseline directory; only shots that differ or have no baseline are printed,
 * then a summary line { identical, different, missing }.
 * --axe runs axe-core (the devDependency, node_modules/axe-core/axe.min.js) on
 * the whole page after --measure and the screenshot, so a measure can open a
 * menu first and the shot is untouched. Tags: comma-separated, default
 * wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa. Each shot's line gets
 * "axe": { version, violations: [{ id, targets }], incomplete: ["id:n"] }, a
 * summary line { axe: { shots, violations } } follows, and any violation
 * makes the exit code 1 (request 014).
 * Refuses a Storybook build that is older than the library source (rebuild it).
 * CHROME_PATH overrides the browser. STORYBOOK_DIR names another static Storybook,
 * for example a frozen one; its age is not checked.
 *
 * Demo app (since 3.64, after `npx nx run demo:build`):
 *   node tools/agents/story-shots.mjs --demo [--routes=/,/overview,/projects/<slug>,/no-such-page]
 *        [--langs=en,de] [--widths] [--themes] [--height] [--full] [--forced-colors] [--touch]
 *        [--measure='<JS>'] [--axe[=<tags>]] [--net] [--out] [--compare]
 * serves dist/demo/browser under /demo/ with the mapping of the docs host
 * (tools/infra/functions/demo-request.js and demo-response.js: a route serves
 * its prerendered index.html, a missing file the not-found page with status
 * 404), sets the theme by emulating prefers-color-scheme and the
 * language by `?lang=`. Default routes: every prerendered route; default
 * language: en. Files are `demo-<route>--<width>-<theme>-<lang>.png` (`/` is
 * `start`). Each line has the document's `status`; --net adds `net`: requests to
 * another origin, responses of 400 and more (besides the document) and console
 * errors and uncaught exceptions, and any of them makes the exit code 1.
 * Refuses a demo build older than apps/demo/src or dist/libs/angular-ui-kit.
 */
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { axeOptions } from './axe-options.mjs';
import { storyState } from './story-state.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const STORYBOOK = process.env.STORYBOOK_DIR ? resolve(process.env.STORYBOOK_DIR) : join(ROOT, 'dist/storybook/angular-ui-kit');
const DEMO_DIR = join(ROOT, 'dist/demo/browser');

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, '').split('=');
    return [k, v.length ? v.join('=') : true];
  }),
);
const list = (v, fallback) => (typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : fallback);

function fail(message) {
  console.error(`story-shots: ${message}`);
  process.exit(1);
}

/** Newest modification time of the files below `dir`, in ms. */
function newestMtime(dir) {
  let newest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    newest = Math.max(newest, entry.isDirectory() ? newestMtime(path) : statSync(path).mtimeMs);
  }
  return newest;
}
const DEMO = Boolean(args.demo);
let stories = [];

if (!DEMO) {
  if (!existsSync(join(STORYBOOK, 'index.json'))) {
    fail(`no Storybook build in ${process.env.STORYBOOK_DIR ?? 'dist/storybook/angular-ui-kit'} - run \`npx nx build-storybook angular-ui-kit\` first`);
  }
  const sourceChanged = process.env.STORYBOOK_DIR ? 0 : Math.max(
    newestMtime(join(ROOT, 'libs/angular-ui-kit/src')),
    newestMtime(join(ROOT, 'libs/angular-ui-kit/.storybook')),
  );
  if (sourceChanged > statSync(join(STORYBOOK, 'index.json')).mtimeMs) {
    fail('the Storybook build is older than libs/angular-ui-kit/src - run `npx nx run angular-ui-kit:build-storybook` first');
  }

  const storyIds = Object.values(JSON.parse(readFileSync(join(STORYBOOK, 'index.json'), 'utf8')).entries)
    .filter((e) => e.type === 'story')
    .map((e) => e.id);

  if (args.list) {
    const filter = typeof args.list === 'string' ? args.list : '';
    for (const id of storyIds.filter((id) => id.includes(filter))) console.log(id);
    process.exit(0);
  }

  stories = list(args.stories, []);
  if (!stories.length) fail('pass --stories=<id>[,<id>] (find ids with --list=<filter>)');
  const unknown = stories.filter((id) => !storyIds.includes(id));
  if (unknown.length) {
    const hints = unknown.flatMap((id) => storyIds.filter((s) => s.startsWith(id.split('--')[0]))).slice(0, 15);
    fail(`unknown story id(s): ${unknown.join(', ')}${hints.length ? `\nsame component: ${hints.join(', ')}` : ''}\n(is the Storybook build older than the story?)`);
  }
}

// --- Demo app (since 3.64) ---

/** The demo's prerendered routes below /demo ("/", "/overview", …). */
let demoRoutes = [];
let demoRequest;
let demoResponse;
if (DEMO) {
  if (!existsSync(join(DEMO_DIR, 'index.html'))) fail('no demo build in dist/demo/browser - run `npx nx run demo:build` first');
  const built = statSync(join(DEMO_DIR, 'index.html')).mtimeMs;
  if (Math.max(newestMtime(join(ROOT, 'apps/demo/src')), newestMtime(join(ROOT, 'dist/libs/angular-ui-kit'))) > built) {
    fail('the demo build is older than apps/demo/src or dist/libs/angular-ui-kit - run `npx nx run demo:build` first');
  }
  demoRoutes = Object.keys(JSON.parse(readFileSync(join(ROOT, 'dist/demo/prerendered-routes.json'), 'utf8')).routes ?? {})
    .map((route) => route.replace(/^\/demo/, '') || '/');
  /** A CloudFront function of the docs host, run as it runs there. */
  const cloudFrontFunction = (file) => runInNewContext(`${readFileSync(join(ROOT, 'tools/infra/functions', file), 'utf8')}\n;handler`, {});
  demoRequest = cloudFrontFunction('demo-request.js');
  demoResponse = cloudFrontFunction('demo-response.js');
}
const routes = list(args.routes, demoRoutes);
const langs = list(args.langs, ['en']);
const routeSlug = (route) => route.replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9]+/gi, '-') || 'start';
const widths = list(args.widths, ['360', '1024', '1280']).map(Number);
const themes = list(args.themes, ['light', 'dark']);
const height = Number(args.height ?? 900);
const out = resolve(ROOT, typeof args.out === 'string' ? args.out : 'tmp/story-shots');
mkdirSync(out, { recursive: true });
const baseline = typeof args.compare === 'string' ? resolve(ROOT, args.compare) : null;
if (baseline && !existsSync(baseline)) fail(`no baseline directory ${args.compare}`);
const counts = { identical: 0, different: 0, missing: 0 };
const sha = (buffer) => createHash('sha256').update(buffer).digest('hex');

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const axeTags = args.axe ? list(args.axe === true ? undefined : args.axe, AXE_TAGS) : null;
const axeFile = join(ROOT, 'node_modules/axe-core/axe.min.js');
if (axeTags && !existsSync(axeFile)) fail('--axe needs the axe-core devDependency (node_modules/axe-core) - run `npm ci`');
const axeSource = axeTags ? readFileSync(axeFile, 'utf8') : null;
const axeCounts = { shots: 0, violations: 0 };

// --- Static server for the Storybook build ---

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.map': 'application/json',
};
/** The demo under /demo/, mapped by the docs host's CloudFront functions; nothing else. */
function serveDemo(req, res) {
  const uri = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  const mapped = demoRequest({ request: { uri, method: req.method, headers: {}, querystring: {} } }).uri;
  const file = join(DEMO_DIR, mapped.replace(/^\/demo(?=\/|$)/, ''));
  if (!mapped.startsWith('/demo') || !file.startsWith(DEMO_DIR) || !existsSync(file) || statSync(file).isDirectory()) {
    // The distribution's error page (tools/infra/new-host/docs-host.yaml, CustomErrorResponses).
    res.writeHead(404, { 'content-type': 'text/html' }).end(readFileSync(join(DEMO_DIR, 'not-found/index.html')));
    return;
  }
  const { statusCode } = demoResponse({ request: { uri: mapped }, response: { statusCode: 200, headers: {} } });
  res.writeHead(statusCode, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
}

const server = createServer((req, res) => {
  if (DEMO) {
    serveDemo(req, res);
    return;
  }
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(STORYBOOK, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!file.startsWith(STORYBOOK) || !existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

// --- Browser ---

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const caches = [join(homedir(), 'Library/Caches/ms-playwright'), join(homedir(), '.cache/ms-playwright')];
  for (const cache of caches.filter(existsSync)) {
    const shells = readdirSync(cache)
      .filter((d) => d.startsWith('chromium_headless_shell-'))
      .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
    for (const shell of shells) {
      for (const platform of readdirSync(join(cache, shell))) {
        const bin = join(cache, shell, platform, 'chrome-headless-shell');
        if (existsSync(bin)) return bin;
      }
    }
  }
  fail('no chrome-headless-shell in the Playwright cache - run `npx -y playwright@1.64.0 install chromium-headless-shell` or set CHROME_PATH');
}

const profile = mkdtempSync(join(tmpdir(), 'story-shots-'));
const chrome = spawn(findChrome(), [
  '--headless', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
  '--no-default-browser-check', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
const browserWs = await new Promise((res, rej) => {
  let buffer = '';
  const timer = setTimeout(() => rej(new Error('chrome did not start within 15 s')), 15000);
  chrome.stderr.on('data', (chunk) => {
    buffer += chunk;
    const match = buffer.match(/DevTools listening on (ws:\/\/\S+)/);
    if (match) {
      clearTimeout(timer);
      res(match[1]);
    }
  });
  chrome.on('exit', (code) => rej(new Error(`chrome exited with ${code}: ${buffer.slice(-500)}`)));
});

/** A minimal DevTools protocol client on one WebSocket. */
async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = () => rej(new Error(`cannot connect to ${url}`));
  });
  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  ws.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.method) {
      for (const fn of listeners.get(msg.method) ?? []) fn(msg.params);
      return;
    }
    const p = pending.get(msg.id);
    if (!p) return;
    pending.delete(msg.id);
    msg.error ? p.rej(new Error(`${p.method}: ${msg.error.message}`)) : p.res(msg.result);
  };
  return {
    send: (method, params = {}) =>
      new Promise((res, rej) => {
        pending.set(++id, { res, rej, method });
        ws.send(JSON.stringify({ id, method, params }));
      }),
    on: (method, fn) => listeners.set(method, [...(listeners.get(method) ?? []), fn]),
    close: () => ws.close(),
  };
}

const browser = await connect(browserWs);
const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
const page = await connect(browserWs.replace(/\/devtools\/browser\/.*/, `/devtools/page/${targetId}`));
await page.send('Page.enable');
await page.send('Runtime.enable');

async function evaluate(expression) {
  const { result, exceptionDetails } = await page.send('Runtime.evaluate', {
    expression, awaitPromise: true, returnByValue: true,
  });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
}

/** Waits until Storybook has finished the story, its `play` included (or shows an error), the fonts are loaded and the layout settled. */
async function waitForStory(story) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    const state = await evaluate(`(${storyState})(window)`).catch(() => 'loading');
    if (state === 'ready') {
      // Storybook leaves the page transparent (white in a shot); an app paints it in the theme's background.
      // The text caret blinks, so a focused field would differ from shot to shot: hidden.
      await evaluate(`document.head.insertAdjacentHTML('beforeend', '<style>html { background: var(--lc-sheet); } * { caret-color: transparent !important; }</style>')`);
      await evaluate('document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))');
      await new Promise((r) => setTimeout(r, 300));
      return;
    }
    if (state.startsWith('error')) throw new Error(`${story}: ${state}`);
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`${story}: not finished within 20 s (rendering or its play)`);
}

/** axe-core on the whole page: violations with their targets, incomplete rules with their node count. */
async function runAxe() {
  await evaluate(axeSource);
  const options = axeOptions(axeTags, { forcedColors: Boolean(args['forced-colors']) });
  return evaluate(`axe.run(document, ${JSON.stringify(options)}).then((r) => ({
    version: axe.version,
    violations: r.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target.join(' ')) })),
    incomplete: r.incomplete.map((i) => i.id + ':' + i.nodes.length),
  }))`);
}

/** Waits until the demo page is hydrated in the wanted language, idle and painted (deferred blocks rendered). */
async function waitForDemo(route, lang) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    const ready = await evaluate(`document.readyState === 'complete' && !!document.querySelector('demo-root')?.childElementCount && document.documentElement.lang === ${JSON.stringify(lang)}`).catch(() => false);
    if (ready) {
      const idle = 'new Promise((r) => requestIdleCallback(() => r(), { timeout: 2000 }))';
      await evaluate(`${idle}.then(() => ${idle})`);
      await evaluate('document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))');
      await new Promise((r) => setTimeout(r, 300));
      return;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`${route} (${lang}): not ready within 20 s`);
}

// --- Network and console log of a demo shot (--net) ---

const net = { foreign: [], failed: [], console: [], status: 0, document: '' };
const origin = new URL(base).origin;
if (DEMO) {
  await page.send('Network.enable');
  await page.send('Log.enable');
  page.on('Network.requestWillBeSent', ({ request, type }) => {
    if (type === 'Document' && !net.document) net.document = request.url;
    if (!request.url.startsWith(origin) && !request.url.startsWith('data:') && !request.url.startsWith('blob:')) net.foreign.push(request.url);
  });
  page.on('Network.responseReceived', ({ response, type }) => {
    if (type === 'Document' && response.url === net.document) net.status = response.status;
    else if (response.status >= 400) net.failed.push(`${response.status} ${response.url.replace(origin, '')}`);
  });
  page.on('Runtime.consoleAPICalled', ({ type, args: values }) => {
    if (type === 'error' || type === 'assert') net.console.push(values.map((v) => v.value ?? v.description ?? '').join(' ').slice(0, 300));
  });
  page.on('Runtime.exceptionThrown', ({ exceptionDetails }) => {
    net.console.push((exceptionDetails.exception?.description ?? exceptionDetails.text).slice(0, 300));
  });
  page.on('Log.entryAdded', ({ entry }) => {
    // The document's own 404 (an unknown path) is reported as `status`, not as an error.
    if (entry.level === 'error' && !(entry.url === net.document && net.status === 404)) net.console.push(`${entry.source}: ${entry.text}`.slice(0, 300));
  });
}

/** The shots to take: each with its URL, file name, label and how to wait for it. */
const targets = DEMO
  ? routes.flatMap((route) =>
      langs.map((lang) => ({
        label: { route, lang },
        url: () => `${base}/demo${route === '/' ? '/' : route}?lang=${lang}`,
        name: (width, theme) => `demo-${routeSlug(route)}--${width}-${theme}-${lang}.png`,
        wait: () => waitForDemo(route, lang),
      })),
    )
  : stories.map((story) => ({
      label: { story },
      url: (theme) => `${base}/iframe.html?id=${encodeURIComponent(story)}&viewMode=story&globals=theme:${theme}`,
      name: (width, theme) => `${story}--${width}-${theme}.png`,
      wait: () => waitForStory(story),
    }));

let failed = false;
try {
  if (args.touch) await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  for (const target of targets) {
    for (const theme of themes) {
      for (const width of widths) {
        await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
        await page.send('Emulation.setEmulatedMedia', {
          features: [
            { name: 'prefers-color-scheme', value: theme },
            { name: 'prefers-reduced-motion', value: 'reduce' },
            ...(args['forced-colors'] ? [{ name: 'forced-colors', value: 'active' }] : []),
          ],
        });
        Object.assign(net, { foreign: [], failed: [], console: [], status: 0, document: '' });
        try {
          await page.send('Page.navigate', { url: target.url(theme) });
          await target.wait();
          const measure = typeof args.measure === 'string' ? await evaluate(`(async () => (${args.measure}))()`) : undefined;
          let clip;
          if (args.full) {
            // Request 082 T-1: `captureBeyondViewport` resized the frame only for the capture and sometimes
            // painted text from a stale layout (the hero's inline link at 14 instead of 18 px). Grow the
            // viewport to the content height first, let the page lay out and paint, then take a plain
            // viewport capture, clipped to the content height (as before).
            const contentHeight = async () => Math.ceil((await page.send('Page.getLayoutMetrics')).cssContentSize.height);
            const fullHeight = await contentHeight();
            if (fullHeight > height) {
              await page.send('Emulation.setDeviceMetricsOverride', { width, height: fullHeight, deviceScaleFactor: 1, mobile: false });
              await evaluate('document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))');
              await new Promise((r) => setTimeout(r, 150));
            }
            clip = { x: 0, y: 0, width, height: Math.min(Math.max(fullHeight, height), await contentHeight()), scale: 1 };
          }
          const { data } = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, ...(clip && { clip }) });
          const name = target.name(width, theme);
          const file = join(out, name);
          const png = Buffer.from(data, 'base64');
          writeFileSync(file, png);
          let compare;
          if (baseline) {
            const before = join(baseline, name);
            compare = !existsSync(before) ? 'missing' : sha(readFileSync(before)) === sha(png) ? 'identical' : 'different';
            counts[compare]++;
          }
          const axe = axeSource ? await runAxe() : undefined;
          if (axe) {
            axeCounts.shots++;
            axeCounts.violations += axe.violations.length;
            if (axe.violations.length) failed = true;
          }
          const netLog = DEMO && args.net ? { foreign: net.foreign, failed: net.failed, console: net.console } : undefined;
          if (netLog && (netLog.foreign.length || netLog.failed.length || netLog.console.length)) failed = true;
          const status = DEMO ? { status: net.status } : {};
          if (DEMO || compare !== 'identical' || measure !== undefined || axe) {
            console.log(JSON.stringify({ ...target.label, width, theme, file: file.replace(`${ROOT}/`, ''), ...status, ...(compare && { compare }), ...(measure !== undefined && { measure }), ...(axe && { axe }), ...(netLog && { net: netLog }) }));
          }
        } catch (error) {
          failed = true;
          console.log(JSON.stringify({ ...target.label, width, theme, error: error.message }));
        }
      }
    }
  }
} finally {
  page.close();
  browser.close();
  chrome.kill();
  server.close();
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
if (baseline) console.log(JSON.stringify(counts));
if (axeSource) console.log(JSON.stringify({ axe: axeCounts }));
process.exit(failed ? 1 : 0);
