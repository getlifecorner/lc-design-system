/**
 * Synth test of the old docs host's stack (request 089, AC-18 to AC-20), without
 * AWS access: `aws-cdk-lib/assertions` on the template of both modes, and the
 * redirect function run in Node on sample requests. The new host is a template
 * of its own (new-host.test.mjs). Needs `cd tools/infra && npm ci`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { functionSource, handler, request, require } from './helpers.mjs';

const { createDocsApp } = require('./lib/app.ts');
const { Template } = require('aws-cdk-lib/assertions');

const work = mkdtempSync(join(tmpdir(), 'docs-synth-'));
const mcp = join(work, 'mcp');
mkdirSync(mcp);
writeFileSync(join(mcp, 'index.js'), 'exports.lambdaHandler = async () => ({});');

const synth = (name, context = {}) => {
  const { app, docsStack } = createDocsApp({
    context: { '@aws-cdk/core:stackRelativeExports': true, ...context },
    outdir: join(work, name),
    account: '123456789012',
    region: 'eu-central-1',
    mcpCodePath: mcp,
  });
  return { app, docsStack, template: Template.fromStack(docsStack) };
};
const redirecting = synth('redirect');
const serving = synth('serve', { oldHost: 'serve' });
const resourcesOf = ({ template }) => template.toJSON().Resources;
const distributionOf = (mode) => resourcesOf(mode)['DocsDistribution84433329'].Properties.DistributionConfig;
const storybookUrlOf = (mode) => resourcesOf(mode)['McpFunctionF370A1F8'].Properties.Environment.Variables.STORYBOOK_URL;

test('both modes keep the logical IDs of the deployed stack, and nothing else holds state (AC-20)', () => {
  for (const [name, mode] of Object.entries({ redirecting, serving })) {
    const resources = resourcesOf(mode);
    for (const [id, type] of [
      ['DocsBucketECEA003F', 'AWS::S3::Bucket'],
      ['DocsBucketPolicy7BCF1FB7', 'AWS::S3::BucketPolicy'],
      ['McpFunctionF370A1F8', 'AWS::Lambda::Function'],
      ['McpFunctionFunctionUrl5385C13A', 'AWS::Lambda::Url'],
      ['DocsDistributionOrigin1S3OriginAccessControl7C323020', 'AWS::CloudFront::OriginAccessControl'],
      ['DocsDistribution84433329', 'AWS::CloudFront::Distribution'],
      ['AliasRecord851000D2', 'AWS::Route53::RecordSet'],
    ]) {
      assert.equal(resources[id]?.Type, type, `${name}: ${id} is still a ${type}`);
    }
    for (const type of ['AWS::S3::Bucket', 'AWS::CloudFront::Distribution', 'AWS::Route53::RecordSet']) {
      assert.equal(Object.values(resources).filter((r) => r.Type === type).length, 1, `${name}: one ${type}`);
    }
    assert.deepEqual(Object.keys(mode.template.toJSON().Outputs).sort(), ['DistributionId', 'DocsBucketName', 'DocsUrl', 'McpUrl']);
  }
});

test('the stack holds nothing of the new host and needs no lookup', () => {
  for (const { app, template } of [redirecting, serving]) {
    const manifest = app.synth().manifest;
    assert.equal(manifest.missing, undefined, 'no lookup, so no ID can reach the public log');
    assert.deepEqual(Object.keys(manifest.artifacts).filter((id) => manifest.artifacts[id].type === 'aws:cloudformation:stack'), ['LifeCockpitDocs']);
    const { Aliases } = template.toJSON().Resources['DocsDistribution84433329'].Properties.DistributionConfig;
    assert.deepEqual(Aliases, ['design.life-cockpit.de']);
    template.hasResourceProperties('AWS::Route53::RecordSet', { Name: 'design.life-cockpit.de.', Type: 'A', HostedZoneId: 'Z0892259UOQ10N7JM5BT' });
    assert.equal(
      template.toJSON().Resources['DocsDistribution84433329'].Properties.DistributionConfig.ViewerCertificate.AcmCertificateArn,
      'arn:aws:acm:us-east-1:066452446040:certificate/f6dc8443-780d-4ae4-9d9f-6731e0afc91c'
    );
  }
});

test('redirect (the default): the pages answer 301, the MCP server reads the new host (AC-17, AC-18)', () => {
  const associations = distributionOf(redirecting).DefaultCacheBehavior.FunctionAssociations;
  assert.equal(associations.length, 1);
  assert.equal(associations[0].EventType, 'viewer-request');
  const { FunctionCode, FunctionConfig } = resourcesOf(redirecting)[associations[0].FunctionARN['Fn::GetAtt'][0]].Properties;
  assert.match(FunctionCode, /var TARGET = "https:\/\/design\.lifecorner\.de";/);
  assert.equal(FunctionConfig.Runtime, 'cloudfront-js-2.0');
  assert.equal(storybookUrlOf(redirecting), 'https://design.lifecorner.de');
  assert.deepEqual(resourcesOf(synth('explicit', { oldHost: 'redirect' })), resourcesOf(redirecting));
});

test('serve: no function on the distribution, the MCP server reads the old host itself', () => {
  assert.equal(distributionOf(serving).DefaultCacheBehavior.FunctionAssociations, undefined);
  assert.equal(Object.values(resourcesOf(serving)).some((r) => r.Type === 'AWS::CloudFront::Function'), false);
  assert.equal(storybookUrlOf(serving), 'https://design.life-cockpit.de');
  assert.throws(() => synth('typo', { oldHost: 'off' }), /only "redirect" or "serve"/);
});

test('/mcp has no function in either mode, caching off, all methods, a supported runtime (AC-19)', () => {
  for (const mode of [redirecting, serving]) {
    const mcpBehaviour = distributionOf(mode).CacheBehaviors.find((b) => b.PathPattern === '/mcp');
    assert.ok(mcpBehaviour);
    assert.equal(mcpBehaviour.FunctionAssociations, undefined, '/mcp is not redirected');
    assert.deepEqual(mcpBehaviour.AllowedMethods.sort(), ['DELETE', 'GET', 'HEAD', 'OPTIONS', 'PATCH', 'POST', 'PUT']);
    assert.equal(mcpBehaviour.CachePolicyId, '4135ea2d-6df8-44a3-9df3-4b5a84be39ad', 'CachingDisabled');
    mode.template.hasResourceProperties('AWS::Lambda::Function', { Handler: 'index.lambdaHandler', Runtime: 'nodejs24.x' });
  }
});

test('redirect function: 301 to the new host with the same path and query, kept 5 minutes (AC-18)', () => {
  const redirect = handler('redirect-to-new-host.js', { __TARGET__: 'https://design.lifecorner.de' });
  const cases = [
    [request('/'), 'https://design.lifecorner.de/'],
    [request('/index.json'), 'https://design.lifecorner.de/index.json'],
    [request('/demo/'), 'https://design.lifecorner.de/demo/'],
    [request('/iframe.html', { id: { value: 'components-button--primary' }, viewMode: { value: 'story' } }), 'https://design.lifecorner.de/iframe.html?id=components-button--primary&viewMode=story'],
    [request('/', { path: { value: '/docs/components-button--docs' } }), 'https://design.lifecorner.de/?path=/docs/components-button--docs'],
    [request('/', { tag: { value: 'a', multiValue: [{ value: 'a' }, { value: 'b' }] }, flag: { value: '' } }), 'https://design.lifecorner.de/?tag=a&tag=b&flag'],
  ];
  for (const [event, location] of cases) {
    const response = redirect(event);
    assert.equal(response.statusCode, 301);
    assert.equal(response.headers.location.value, location);
    assert.equal(response.headers['cache-control'].value, 'max-age=300');
  }
  assert.throws(() => functionSource('redirect-to-new-host.js'), /placeholder/);
});
