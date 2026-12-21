/**
 * check-host.mjs against a local server that behaves like a docs host: every
 * mode passes on a healthy one and names what is wrong on a broken one.
 */
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checksFor, demoRoutes, runChecks } from '../check-host.mjs';

const dist = mkdtempSync(join(tmpdir(), 'check-host-'));
const put = (file, content) => {
  mkdirSync(dirname(join(dist, file)), { recursive: true });
  writeFileSync(join(dist, file), content);
  return content;
};
const files = {
  '/': put('storybook/angular-ui-kit/index.html', '<title>Storybook</title>'),
  '/index.json': put('storybook/angular-ui-kit/index.json', '{"v":5}'),
  '/manifests/components.json': put('storybook/angular-ui-kit/manifests/components.json', '{"components":{}}'),
  '/demo': put('demo/browser/index.html', '<title>Start</title>'),
  '/demo/projects/ostkai-courtyard': put('demo/browser/projects/ostkai-courtyard/index.html', '<title>Ostkai</title>'),
};
const notFound = put('demo/browser/not-found/index.html', '<title>Not found</title>');
put('demo/prerendered-routes.json', JSON.stringify({ routes: { '/demo': {}, '/demo/not-found': {}, '/demo/projects/ostkai-courtyard': {} } }));

const TOOLS = ['get-documentation', 'get_changelog', 'list-all-documentation', 'search_component'];
const mcpAnswer = ({ method }) => ({
  initialize: { serverInfo: { name: 'lc-design-system' } },
  'tools/list': { tools: TOOLS.map((name) => ({ name })) },
  'tools/call': { content: [{ type: 'text', text: '## lc-button\n### Stories\n' }] },
})[method];

const servers = [];
after(() => servers.forEach((server) => server.close()));
/** A host; `override(request)` may answer instead with `{ status, headers, body }`. */
async function host({ redirect = false, override = () => undefined } = {}) {
  const server = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    const answer = override({ method: req.method, url: req.url, body }) ?? normal(req, body);
    res.writeHead(answer.status, answer.headers).end(answer.body);
  });
  const normal = (req, body) => {
    if (req.url === '/mcp') {
      const result = mcpAnswer(JSON.parse(body));
      return { status: 200, headers: { 'content-type': 'text/event-stream' }, body: `event: message\ndata: ${JSON.stringify({ jsonrpc: '2.0', id: 1, result })}\n\n` };
    }
    if (redirect) return { status: 301, headers: { location: `https://design.lifecorner.de${req.url}` } };
    const file = files[req.url] ?? files[req.url.replace(/\/$/, '')];
    const headers = { 'content-type': req.url.endsWith('.json') ? 'application/json' : 'text/html', 'permissions-policy': 'publickey-credentials-get=(), publickey-credentials-create=()' };
    return file === undefined ? { status: 404, headers, body: notFound } : { status: 200, headers, body: file };
  };
  servers.push(server);
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return `http://127.0.0.1:${server.address().port}`;
}
const log = [];
const run = (mode, url) => runChecks(checksFor(mode, { host: url, dist }), { wait: 0, pause: 0.01, log: (line) => log.push(line) });

test('a healthy host passes in every mode', async () => {
  assert.deepEqual(await run('new', await host()), []);
  assert.deepEqual(await run('serve', await host()), []);
  assert.deepEqual(await run('redirect', await host({ redirect: true })), []);
  assert.deepEqual(demoRoutes(dist), ['/', '/not-found', '/projects/ostkai-courtyard']);
  assert.throws(() => checksFor('old'), /unknown mode/);
});

test('new: the previous build, a missing route, a soft 404 and a missing header are found', async () => {
  const stale = await host({ override: ({ url }) => (url === '/index.json' ? { status: 200, body: '{"v":4}' } : undefined) });
  assert.deepEqual(await run('new', stale), ['GET /index.json']);
  const missing = await host({ override: ({ url }) => (url.startsWith('/demo/projects/') ? { status: 404, body: notFound } : undefined) });
  assert.deepEqual(await run('new', missing), ['GET /demo/projects/ostkai-courtyard', 'GET /demo/projects/ostkai-courtyard/']);
  const soft = await host({ override: ({ url }) => (url === '/demo/no-such-page' ? { status: 200, body: files['/'] } : undefined) });
  assert.deepEqual(await run('new', soft), ['GET /demo/no-such-page']);
  const bare = await host({ override: ({ url }) => (url === '/' ? { status: 200, body: files['/'] } : undefined) });
  assert.deepEqual(await run('new', bare), ['GET / forbids passkey requests']);
});

test('redirect: an MCP server that redirects or a page that doesn\'t is found', async () => {
  const everything = await host({ redirect: true, override: ({ url }) => (url === '/mcp' ? { status: 301, headers: { location: 'https://design.lifecorner.de/mcp' } } : undefined) });
  assert.deepEqual(await run('redirect', everything), ['POST /mcp initialize', 'POST /mcp tools/list', 'POST /mcp search_component']);
  const noQuery = await host({ redirect: true, override: ({ url }) => (url.startsWith('/iframe.html') ? { status: 301, headers: { location: 'https://design.lifecorner.de/iframe.html' } } : undefined) });
  assert.equal((await run('redirect', noQuery)).length, 1);
  assert.match(log.at(-1), /FAIL {2}GET \/iframe\.html\?id=.* redirects: location https:\/\/design\.lifecorner\.de\/iframe\.html$/);
});

test('an MCP server without documentation behind it is found; a host that recovers passes', async () => {
  const empty = await host({ override: ({ url, body }) => (url === '/mcp' && body.includes('tools/call') ? { status: 200, body: JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: 'Error searching: 404' }] } }) } : undefined) });
  assert.deepEqual(await run('serve', empty), ['POST /mcp search_component']);
  let refused = 2;
  const slow = await host({ override: ({ url }) => (url === '/index.json' && refused-- > 0 ? { status: 503 } : undefined) });
  const calls = [];
  assert.deepEqual(await runChecks(checksFor('serve', { host: slow }), { wait: 5, pause: 0.01, log: (line) => calls.push(line) }), []);
  assert.equal(calls.filter((line) => line === 'ok    GET /').length, 1, 'a passed check is not repeated');
});
