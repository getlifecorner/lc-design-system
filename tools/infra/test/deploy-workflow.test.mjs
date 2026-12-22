/** The order and the rights of deploy-docs.yml (request 089, AC-21): the new host first, the redirect only after its check. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { join } from 'node:path';
import { INFRA, ROOT, yaml } from './helpers.mjs';

const text = readFileSync(join(ROOT, '.github/workflows/deploy-docs.yml'), 'utf8');
const workflow = yaml.parse(text);
const { build, 'new-host': newHost, 'old-host': oldHost } = workflow.jobs;
const step = (job, name) => {
  const index = job.steps.findIndex((s) => (s.name ?? s.uses ?? s.run).includes(name));
  assert.notEqual(index, -1, `a step "${name}"`);
  return { index, ...job.steps[index] };
};

test('only main deploys; only the two deploy jobs can get AWS credentials', () => {
  assert.deepEqual(workflow.on.push, { branches: ['main'] });
  assert.deepEqual(Object.keys(workflow.on).sort(), ['push', 'workflow_dispatch']);
  assert.deepEqual(workflow.permissions, {});
  assert.equal(build.if, "github.ref == 'refs/heads/main'");
  assert.deepEqual(build.permissions, { contents: 'read' });
  for (const job of [newHost, oldHost]) assert.deepEqual(job.permissions, { contents: 'read', 'id-token': 'write' });
});

test('the job with the new host\'s credentials installs no package and runs no unpinned action', () => {
  assert.doesNotMatch(JSON.stringify(newHost.steps.map((s) => s.run ?? '')), /\bnpm\b|\bnpx\b|\bcdk\b/);
  for (const job of [build, newHost, oldHost]) {
    for (const { uses } of job.steps) if (uses) assert.match(uses, /@[0-9a-f]{40}$/);
  }
});

test('the account is masked before anything can print it; no ID in the workflow', () => {
  const mask = step(newHost, 'mask its account');
  assert.equal(mask.index, 0);
  assert.match(mask.run, /::error::.*AWS_DESIGN_HOST_ROLE_ARN[\s\S]*exit 1[\s\S]*::add-mask::/);
  const credentials = step(newHost, 'Configure AWS credentials');
  assert.equal(credentials.with['mask-aws-account-id'], true);
  assert.equal(credentials.with['role-to-assume'], '${{ secrets.AWS_DESIGN_HOST_ROLE_ARN }}');
  assert.doesNotMatch(text, /(?<![0-9a-f])[0-9]{12}(?![0-9a-f])|\bZ[0-9A-Z]{8,}\b/);
});

test('new host: content, MCP code, cache, then the check of this build (AC-21)', () => {
  const order = ['Unpack', 'Configure AWS', 'Sync Storybook', 'Sync the demo', 'Update the MCP', 'Invalidate', 'Check the pages'].map((name) => step(newHost, name).index);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.match(step(newHost, 'Sync Storybook').run, /--delete --exclude "demo\/\*"/);
  assert.match(step(newHost, 'Sync the demo').run, /dist\/demo\/browser\/ "s3:\/\/\$BUCKET\/demo\/" --delete/);
  assert.equal(step(newHost, 'Check the pages').run, 'node tools/infra/check-host.mjs new');
  assert.equal(step(newHost, 'Check the pages').index, newHost.steps.length - 1);
});

test('old host: after a green new host only, and the redirect goes back when its check fails', () => {
  assert.deepEqual(oldHost.needs, ['build', 'new-host']);
  assert.equal(oldHost.if, "${{ !cancelled() && needs.build.result == 'success' && (needs.new-host.result == 'success' || inputs.old-host == 'serve') }}");
  assert.equal(oldHost.env.MODE, "${{ inputs.old-host || 'redirect' }}");
  const [deploy, check, back] = ['Deploy the old host', 'Check the old host', 'Take the redirect back'].map((name) => step(oldHost, name));
  assert.ok(deploy.index < check.index && check.index < back.index);
  assert.match(deploy.run, /cdk deploy LifeCockpitDocs -c "oldHost=\$MODE" --require-approval never/);
  assert.equal(back.if, "${{ failure() && steps.deploy.outcome == 'success' && env.MODE == 'redirect' }}");
  assert.match(back.run, /-c oldHost=serve [\s\S]*check-host\.mjs serve/);
});

test('old host: tools/infra alone installs what its CDK app and CLI need (the job has no root npm ci)', () => {
  // Run 51025080811: the app compiled only with the root's ts-node and @types/node, which this job lacks.
  const runs = oldHost.steps.map((s) => s.run ?? '');
  assert.deepEqual(runs.filter((run) => /\bnpm (ci|install|i)\b/.test(run)), ['cd tools/infra && npm ci']);
  const manifest = JSON.parse(readFileSync(join(INFRA, 'package.json'), 'utf8'));
  const declared = { ...manifest.dependencies, ...manifest.devDependencies };
  const { packages } = JSON.parse(readFileSync(join(INFRA, 'package-lock.json'), 'utf8'));
  const installed = (name) => packages[`node_modules/${name}`] !== undefined && declared[name] !== undefined;

  // Every binary npx calls here (cdk, and ts-node from cdk.json) comes from the lock, never from the registry.
  const app = JSON.parse(readFileSync(join(INFRA, 'cdk.json'), 'utf8')).app;
  const binaries = [...[app, ...runs].join('\n').matchAll(/\bnpx (?!--)(\S+)/g)].map(([, bin]) => bin);
  assert.deepEqual([...new Set(binaries)].sort(), ['cdk', 'ts-node']);
  for (const bin of binaries) {
    const owner = Object.entries(packages).find(([key, entry]) => key.startsWith('node_modules/') && !key.includes('/node_modules/', 1) && entry.bin?.[bin]);
    assert.ok(owner && installed(owner[0].slice('node_modules/'.length)), `npx ${bin} is installed by tools/infra`);
  }

  // ts-node type-checks: every package the app imports, and the Node types, are its own dependencies.
  const sources = ['bin', 'lib'].flatMap((dir) => readdirSync(join(INFRA, dir)).filter((f) => f.endsWith('.ts')).map((f) => join(INFRA, dir, f)));
  const imported = sources.flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/^import\s(?:[^'"]*\sfrom\s)?['"]([^'"]+)['"]/gm)].map(([, spec]) => spec));
  const external = new Set(imported.filter((spec) => !spec.startsWith('.') && !builtinModules.includes(spec) && !spec.startsWith('node:')).map((spec) => spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/')));
  assert.ok(external.has('aws-cdk-lib') && external.has('constructs'));
  for (const name of [...external, '@types/node', 'typescript']) assert.ok(installed(name), `${name} is a dependency of tools/infra`);
});
