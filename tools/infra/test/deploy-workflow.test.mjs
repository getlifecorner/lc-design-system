/** The order and the rights of deploy-docs.yml (requests 089, 090): one host, its content replaced and then checked from outside. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { INFRA, ROOT, yaml } from './helpers.mjs';

const text = readFileSync(join(ROOT, '.github/workflows/deploy-docs.yml'), 'utf8');
const workflow = yaml.parse(text);
const { build, 'new-host': newHost } = workflow.jobs;
const step = (job, name) => {
  const index = job.steps.findIndex((s) => (s.name ?? s.uses ?? s.run).includes(name));
  assert.notEqual(index, -1, `a step "${name}"`);
  return { index, ...job.steps[index] };
};

test('two jobs, no inputs; only main deploys, only the deploy job can get AWS credentials', () => {
  assert.deepEqual(Object.keys(workflow.jobs), ['build', 'new-host']);
  assert.deepEqual(workflow.on.push, { branches: ['main'] });
  assert.deepEqual(Object.keys(workflow.on).sort(), ['push', 'workflow_dispatch']);
  assert.equal(workflow.on.workflow_dispatch, null, 'a run by hand takes no input');
  assert.deepEqual([...new Set(text.match(/secrets\.\w+/g))], ['secrets.AWS_DESIGN_HOST_ROLE_ARN']);
  assert.deepEqual(workflow.permissions, {});
  assert.equal(build.if, "github.ref == 'refs/heads/main'");
  assert.deepEqual(build.permissions, { contents: 'read' });
  assert.deepEqual(newHost.permissions, { contents: 'read', 'id-token': 'write' });
});

test('the job with the new host\'s credentials installs no package and runs no unpinned action', () => {
  assert.doesNotMatch(JSON.stringify(newHost.steps.map((s) => s.run ?? '')), /\bnpm\b|\bnpx\b|\bcdk\b/);
  for (const job of [build, newHost]) {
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

test('a failure before the sync changes nothing: the site is replaced only with a built and packed one', () => {
  assert.equal(newHost.needs, 'build');
  assert.equal(newHost.if, undefined, 'runs only when the build is green');
  const sync = step(newHost, 'Sync Storybook').index;
  for (const name of ['mask its account', 'actions/download-artifact', 'Unpack', 'Read the names']) assert.ok(step(newHost, name).index < sync, name);
  assert.match(step(newHost, 'mask its account').run, /Nothing was deployed, the site is unchanged\./);
});

test('tools/infra installs what its tests need and no way to deploy', () => {
  const manifest = JSON.parse(readFileSync(join(INFRA, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(manifest.dependencies).sort(), ['aws-cdk-lib', 'constructs']);
  assert.equal(manifest.devDependencies, undefined);
  assert.equal(manifest.scripts, undefined);
  const { packages } = JSON.parse(readFileSync(join(INFRA, 'package-lock.json'), 'utf8'));
  for (const name of ['aws-cdk', 'ts-node', 'typescript']) assert.equal(packages[`node_modules/${name}`], undefined, name);
});
