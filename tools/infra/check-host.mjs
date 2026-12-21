/**
 * Checks a docs host from outside, as a browser and an MCP client see it.
 * `deploy-docs.yml` runs it after each half of the deploy; the redirect on the
 * old host waits until the new host has passed. No dependencies, no AWS access.
 *
 *   node tools/infra/check-host.mjs new        design.lifecorner.de serves this build
 *   node tools/infra/check-host.mjs redirect   design.life-cockpit.de redirects its pages, /mcp answers
 *   node tools/infra/check-host.mjs serve      design.life-cockpit.de serves its own pages, /mcp answers
 *
 * Options: --dist=<dir> (default dist; only `new` reads it), --host=<url>
 * (default: the host above), --wait=<seconds> to keep trying (default 300).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const NEW_HOST = 'https://design.lifecorner.de';
export const OLD_HOST = 'https://design.life-cockpit.de';

const MCP_TOOLS = ['get-documentation', 'get_changelog', 'list-all-documentation', 'search_component'];

/** A check that failed: the message says what came instead. */
function expect(condition, message) {
  if (!condition) throw new Error(message);
}

const get = (host, path) => fetch(host + path, { redirect: 'manual', signal: AbortSignal.timeout(20_000) });

/** The page of `path` with this status, and byte for byte the `file` of the build. */
async function page(host, path, status, file) {
  const response = await get(host, path);
  expect(response.status === status, `status ${response.status} instead of ${status}`);
  if (file === undefined) return response;
  expect(Buffer.from(await response.arrayBuffer()).equals(readFileSync(file)), `not the content of ${file}`);
  return response;
}

async function mcpCall(host, method, params) {
  const response = await fetch(`${host}/mcp`, {
    method: 'POST',
    redirect: 'manual',
    signal: AbortSignal.timeout(35_000),
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  expect(response.status === 200, `status ${response.status} instead of 200`);
  const text = await response.text();
  // One JSON object, or server-sent events with it in a `data:` line.
  const data = text.trimStart().startsWith('{') ? text : text.split(/\r?\n/).find((line) => line.startsWith('data:') && line.includes('"id"'))?.slice(5);
  expect(data !== undefined, 'no JSON-RPC answer');
  const { result, error } = JSON.parse(data);
  expect(result !== undefined, `error ${JSON.stringify(error)}`);
  return result;
}

/** `/mcp` answers POST without a redirect, has its tools and reaches the documentation. */
const mcpChecks = (host) => [
  ['POST /mcp initialize', () =>
    mcpCall(host, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'check-host', version: '1.0.0' } })],
  ['POST /mcp tools/list', async () => {
    const names = (await mcpCall(host, 'tools/list', {})).tools.map((tool) => tool.name);
    const missing = MCP_TOOLS.filter((name) => !names.includes(name));
    expect(missing.length === 0, `without ${missing.join(', ')}`);
  }],
  ['POST /mcp search_component', async () => {
    const { content } = await mcpCall(host, 'tools/call', { name: 'search_component', arguments: { query: 'button' } });
    expect(content?.[0]?.text?.includes('### Stories'), `no documentation: ${String(content?.[0]?.text).slice(0, 120)}`);
  }],
];

/** The demo's prerendered routes without the base (`/`, `/projects`, …). */
export function demoRoutes(dist) {
  const file = join(dist, 'demo', 'prerendered-routes.json');
  const routes = Object.keys(JSON.parse(readFileSync(file, 'utf8')).routes ?? {}).map((route) => route.replace(/^\/demo(?=\/|$)/, '') || '/');
  if (!routes.includes('/')) throw new Error(`${file} lists no start page`);
  return routes;
}

function newHostChecks(host, dist) {
  const storybook = join(dist, 'storybook', 'angular-ui-kit');
  const demo = join(dist, 'demo', 'browser');
  const notFound = join(demo, 'not-found', 'index.html');
  const checks = [
    ['GET / forbids passkey requests', async () => {
      const response = await page(host, '/', 200, join(storybook, 'index.html'));
      expect(response.headers.get('permissions-policy')?.includes('publickey-credentials-get=()'), 'no Permissions-Policy header');
    }],
    ['GET /index.json', () => page(host, '/index.json', 200, join(storybook, 'index.json'))],
    ['GET /manifests/components.json', () => page(host, '/manifests/components.json', 200, join(storybook, 'manifests', 'components.json'))],
  ];
  for (const route of demoRoutes(dist)) {
    const base = `/demo${route === '/' ? '' : route}`;
    const [status, file] = route === '/not-found' ? [404, notFound] : [200, join(demo, route, 'index.html')];
    for (const path of [base, `${base}/`]) {
      checks.push([`GET ${path}`, async () => {
        const response = await page(host, path, status, file);
        expect(response.headers.get('content-type')?.startsWith('text/html'), `content-type ${response.headers.get('content-type')}`);
      }]);
    }
  }
  checks.push(['GET /demo/no-such-page', () => page(host, '/demo/no-such-page', 404, notFound)]);
  return [...checks, ...mcpChecks(host)];
}

const redirectChecks = (host) => [
  ...['/', '/index.json', '/demo/', '/iframe.html?id=components-button--primary&viewMode=story'].map((path) => [
    `GET ${path} redirects`,
    async () => {
      const response = await page(host, path, 301);
      expect(response.headers.get('location') === NEW_HOST + path, `location ${response.headers.get('location')}`);
    },
  ]),
  ...mcpChecks(host),
];

const serveChecks = (host) => [
  ['GET /', () => page(host, '/', 200)],
  ['GET /index.json', () => page(host, '/index.json', 200)],
  ...mcpChecks(host),
];

/** The checks of a mode as `[name, run]`; `run` rejects with what came instead. */
export function checksFor(mode, { host, dist = 'dist' } = {}) {
  if (mode === 'new') return newHostChecks(host ?? NEW_HOST, dist);
  if (mode === 'redirect') return redirectChecks(host ?? OLD_HOST);
  if (mode === 'serve') return serveChecks(host ?? OLD_HOST);
  throw new Error(`unknown mode ${mode}: new, redirect or serve`);
}

/** Runs the checks until they all pass or the time is up; a passed check isn't repeated. Returns the open ones. */
export async function runChecks(checks, { wait = 300, pause = 10, log = console.log } = {}) {
  const deadline = Date.now() + wait * 1000;
  let open = checks;
  for (;;) {
    const failed = [];
    for (const [name, run] of open) {
      try {
        await run();
        log(`ok    ${name}`);
      } catch (error) {
        failed.push([name, run, error.cause?.code ? `${error.message} (${error.cause.code})` : error.message]);
      }
    }
    if (failed.length === 0) return [];
    if (Date.now() + pause * 1000 > deadline) {
      for (const [name, , reason] of failed) log(`FAIL  ${name}: ${reason}`);
      return failed.map(([name]) => name);
    }
    log(`      ${failed.length} open, first ${failed[0][0]}: ${failed[0][2]}; again in ${pause} s`);
    await new Promise((done) => setTimeout(done, pause * 1000));
    open = failed;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, ...rest] = process.argv.slice(2);
  const options = Object.fromEntries(rest.map((arg) => arg.replace(/^--/, '').split(/=(.*)/s).slice(0, 2)));
  const open = await runChecks(checksFor(mode, options), { wait: Number(options.wait ?? 300) });
  if (open.length > 0) {
    console.log(`::error::${open.length} of the "${mode}" checks failed: ${open.join('; ')}`);
    process.exitCode = 1;
  }
}
