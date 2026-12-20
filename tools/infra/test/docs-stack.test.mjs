/**
 * Synth test of the docs stacks (request 089, AC-16 to AC-22), without AWS
 * access: a fake account, zone lookup and demo route list, `aws-cdk-lib/assertions`
 * on the templates, and the three CloudFront Functions run in Node on sample
 * requests. Needs `cd tools/infra && npm ci` (CI installs it before
 * `npm run test:tools`).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const HERE = dirname(fileURLToPath(import.meta.url));
const INFRA = resolve(HERE, '..');
const require = createRequire(import.meta.url);

if (!existsSync(join(INFRA, 'node_modules/aws-cdk-lib'))) {
  throw new Error('tools/infra has no node_modules: run `cd tools/infra && npm ci` first');
}
require('ts-node').register({
  transpileOnly: true,
  project: join(INFRA, 'tsconfig.json'),
  compiler: require.resolve('typescript', { paths: [INFRA] }),
});
const { createDocsApp, readDemoRoutes } = require(join(INFRA, 'lib/app.ts'));
const { functionSource } = require(join(INFRA, 'lib/docs-stack.ts'));
const { Template } = require(require.resolve('aws-cdk-lib/assertions', { paths: [INFRA] }));

const ZONE = 'Z0000000000TESTZONE';
const ROUTES = ['/', '/overview', '/projects', '/projects/ostkai-courtyard', '/settings', '/components', '/not-found'];
const work = mkdtempSync(join(tmpdir(), 'docs-synth-'));
const mcp = join(work, 'mcp');
mkdirSync(mcp);
writeFileSync(join(mcp, 'index.js'), 'exports.lambdaHandler = async () => ({});');

/** Where the CDK CLI puts the result of the zone lookup before it runs the app again. */
const LOOKUP = 'hosted-zone:account=123456789012:domainName=lifecorner.de:region=us-east-1';
const createApp = (outdir, context) =>
  createDocsApp({
    context: { '@aws-cdk/core:stackRelativeExports': true, ...context },
    outdir: join(work, outdir),
    account: '123456789012',
    region: 'eu-central-1',
    demoRoutes: ROUTES,
    mcpCodePath: mcp,
  });
const { app, certificateStack, docsStack } = createApp('cdk.out', { [LOOKUP]: { Id: `/hostedzone/${ZONE}`, Name: 'lifecorner.de.' } });
const docs = Template.fromStack(docsStack);
const cert = Template.fromStack(certificateStack);
const resources = docs.toJSON().Resources;
const ofType = (type) => Object.entries(resources).filter(([, r]) => r.Type === type);
const distributionWithAlias = (alias) => {
  const found = ofType('AWS::CloudFront::Distribution').filter(([, r]) => r.Properties.DistributionConfig.Aliases?.includes(alias));
  assert.equal(found.length, 1, `one distribution with the alias ${alias}`);
  return { id: found[0][0], config: found[0][1].Properties.DistributionConfig };
};

/** A CloudFront Function file run in Node; returns its handler. */
const handler = (file, replacements) => vm.runInNewContext(`${functionSource(file, replacements)}\n;handler`, {});
const request = (uri, querystring = {}) => ({ request: { method: 'GET', uri, querystring, headers: {} } });

test('the existing bucket, MCP function and old distribution keep their logical IDs (AC-20)', () => {
  for (const [id, type] of [
    ['DocsBucketECEA003F', 'AWS::S3::Bucket'],
    ['DocsBucketPolicy7BCF1FB7', 'AWS::S3::BucketPolicy'],
    ['McpFunctionF370A1F8', 'AWS::Lambda::Function'],
    ['McpFunctionFunctionUrl5385C13A', 'AWS::Lambda::Url'],
    ['DocsDistributionOrigin1S3OriginAccessControl7C323020', 'AWS::CloudFront::OriginAccessControl'],
    ['DocsDistribution84433329', 'AWS::CloudFront::Distribution'],
    ['AliasRecord851000D2', 'AWS::Route53::RecordSet'],
  ]) {
    assert.equal(resources[id]?.Type, type, `${id} is still a ${type}`);
  }
  assert.equal(ofType('AWS::S3::Bucket').length, 1, 'one bucket for both hosts');
  assert.equal(ofType('AWS::Lambda::Function').filter(([id]) => id.startsWith('McpFunction')).length, 1, 'one MCP function');
});

test('the old distribution keeps its alias and certificate and redirects its default behaviour (AC-18, AC-20)', () => {
  const { id, config } = distributionWithAlias('design.life-cockpit.de');
  assert.equal(id, 'DocsDistribution84433329');
  assert.equal(config.ViewerCertificate.AcmCertificateArn, 'arn:aws:acm:us-east-1:066452446040:certificate/f6dc8443-780d-4ae4-9d9f-6731e0afc91c');
  const fns = config.DefaultCacheBehavior.FunctionAssociations;
  assert.equal(fns.length, 1);
  assert.equal(fns[0].EventType, 'viewer-request');
  const fnId = fns[0].FunctionARN['Fn::GetAtt'][0];
  assert.match(resources[fnId].Properties.FunctionCode, /var TARGET = "https:\/\/design\.lifecorner\.de";/);
  assert.equal(resources[fnId].Properties.FunctionConfig.Runtime, 'cloudfront-js-2.0');
});

test('/mcp answers on both hosts without a function, caching off, all methods (AC-17, AC-19)', () => {
  for (const alias of ['design.life-cockpit.de', 'design.lifecorner.de']) {
    const { config } = distributionWithAlias(alias);
    const mcpBehaviour = config.CacheBehaviors.find((b) => b.PathPattern === '/mcp');
    assert.ok(mcpBehaviour, `${alias} has a /mcp behaviour`);
    assert.equal(mcpBehaviour.FunctionAssociations, undefined, `${alias} /mcp is not redirected`);
    assert.deepEqual(mcpBehaviour.AllowedMethods.sort(), ['DELETE', 'GET', 'HEAD', 'OPTIONS', 'PATCH', 'POST', 'PUT']);
    assert.equal(mcpBehaviour.CachePolicyId, '4135ea2d-6df8-44a3-9df3-4b5a84be39ad', 'CachingDisabled');
  }
  docs.hasResourceProperties('AWS::Lambda::Function', {
    Handler: 'index.lambdaHandler',
    Environment: { Variables: { STORYBOOK_URL: 'https://design.lifecorner.de' } },
  });
});

test('the new distribution: its alias, the us-east-1 certificate, both demo functions, no 404 -> index.html (AC-16, AC-22)', () => {
  const { config } = distributionWithAlias('design.lifecorner.de');
  assert.equal(config.CustomErrorResponses, undefined, 'no global error page (it would serve Storybook under /demo/)');
  assert.equal(config.DefaultRootObject, 'index.html');
  const events = config.DefaultCacheBehavior.FunctionAssociations.map((f) => f.EventType).sort();
  assert.deepEqual(events, ['viewer-request', 'viewer-response']);
  // The certificate comes from the us-east-1 stack through a cross-region reference.
  assert.ok(JSON.stringify(config.ViewerCertificate.AcmCertificateArn).includes('Fn::GetAtt'), 'a cross-region reference, not a literal ARN');
  assert.equal(config.ViewerCertificate.SslSupportMethod, 'sni-only');
  cert.hasResourceProperties('AWS::CertificateManager::Certificate', {
    DomainName: 'design.lifecorner.de',
    ValidationMethod: 'DNS',
    DomainValidationOptions: [{ DomainName: 'design.lifecorner.de', HostedZoneId: ZONE }],
  });
  assert.equal(certificateStack.region, 'us-east-1');
  assert.equal(docsStack.region, 'eu-central-1');
});

test('an alias record for design.lifecorner.de in the lifecorner.de zone; the old record stays (AC-16, AC-20)', () => {
  docs.hasResourceProperties('AWS::Route53::RecordSet', { Name: 'design.lifecorner.de.', Type: 'A', HostedZoneId: ZONE });
  docs.hasResourceProperties('AWS::Route53::RecordSet', { Name: 'design.life-cockpit.de.', Type: 'A', HostedZoneId: 'Z0892259UOQ10N7JM5BT' });
});

test('the outputs the workflow reads (bucket, both distribution IDs) and the URLs on the new host (AC-21)', () => {
  const outputs = docs.toJSON().Outputs;
  for (const name of ['DocsBucketName', 'DistributionId', 'DesignDistributionId', 'DocsUrl', 'McpUrl', 'DemoUrl']) {
    assert.ok(outputs[name], `output ${name}`);
  }
  assert.equal(outputs.DocsUrl.Value, 'https://design.lifecorner.de');
  assert.equal(outputs.McpUrl.Value, 'https://design.lifecorner.de/mcp');
  assert.equal(outputs.DemoUrl.Value, 'https://design.lifecorner.de/demo/');
});

test('the first synth asks the CLI for the public zone by name, once, with the lookup role; then nothing is missing', () => {
  const missing = createApp('first-pass', {}).app.synth().manifest.missing;
  assert.equal(missing.length, 1, 'one lookup for both stacks');
  assert.equal(missing[0].key, LOOKUP);
  assert.equal(missing[0].provider, 'hosted-zone');
  const { account, region, domainName, privateZone, lookupRoleArn } = missing[0].props;
  assert.deepEqual({ account, region, domainName, privateZone }, { account: '123456789012', region: 'us-east-1', domainName: 'lifecorner.de', privateZone: undefined });
  assert.match(lookupRoleArn, /:role\/cdk-hnb659fds-lookup-role-123456789012-us-east-1$/);
  assert.equal(app.synth().manifest.missing, undefined);
});

test('a zone that is missing, ambiguous or not readable fails the synth, says what to do and prints no zone ID', () => {
  // The texts of the CDK CLI (HostedZoneContextProviderPlugin) for a failed lookup.
  const zones = (...ids) => `Found zones: ${JSON.stringify(ids.map((id) => ({ Id: `/hostedzone/${id}`, Name: 'lifecorner.de.', CallerReference: 'caller-ref' })))} for dns:lifecorner.de, privateZone:undefined, vpcId:undefined, but wanted exactly 1 zone`;
  const fail = (outdir, error) => {
    try {
      createApp(outdir, { [LOOKUP]: { $providerError: error, $dontSaveContext: true } });
    } catch (e) {
      assert.doesNotMatch(e.message, /Z0{6,}|caller-ref|deploy-role-name/, 'no zone data and no role name in the public log');
      assert.match(e.message, /\blifecorner\.de\b/);
      assert.match(e.message, /\b123456789012\b/);
      assert.match(e.message, /"Deploy Docs" again\. Nothing was deployed\.$/);
      return e.message;
    }
    return assert.fail('the synth went through');
  };
  assert.match(fail('none', zones()), /There is no public Route 53 zone lifecorner\.de.*Create it there/);
  assert.match(fail('two', zones(ZONE, 'Z0000000001TESTZONE')), /^2 public Route 53 zones.*dig NS lifecorner\.de/);
  assert.match(
    fail('denied', `User: arn:aws:sts::123456789012:assumed-role/deploy-role-name/GitHubActions is not authorized to perform: route53:ListHostedZonesByName on arn:aws:route53:::hostedzone/${ZONE}`),
    /could not be looked up.*not authorized.*hostedzone\/<zone ID>.*assume cdk-hnb659fds-lookup-role-123456789012-us-east-1/
  );
});

test('the workflow synthesizes and masks the zone ID before it deploys that synth; no ID to supply', () => {
  const root = resolve(INFRA, '../..');
  const workflow = readFileSync(join(root, '.github/workflows/deploy-docs.yml'), 'utf8');
  const [synth, mask, deploy] = ['npx cdk synth LifeCockpitDocsCertificate LifeCockpitDocs --quiet', '::add-mask::$ZONE_ID', 'npx cdk deploy --app cdk.out '].map((text) => workflow.indexOf(text));
  assert.ok(synth > 0 && synth < mask && mask < deploy, 'synth, then mask, then deploy');
  assert.doesNotMatch(workflow, /vars\.|\bZ[0-9A-Z]{8,}\b/);
  assert.match(readFileSync(join(root, '.gitignore'), 'utf8'), /^cdk\.context\.json$/m);
});

test('the demo routes come from prerendered-routes.json without the /demo base', () => {
  const file = join(work, 'prerendered-routes.json');
  writeFileSync(file, JSON.stringify({ routes: { '/demo': {}, '/demo/overview': {}, '/demo/projects/ostkai-courtyard': {}, '/demonstration': {} } }));
  assert.deepEqual(readDemoRoutes(file), ['/', '/overview', '/projects/ostkai-courtyard', '/demonstration']);
  assert.throws(() => readDemoRoutes(join(work, 'missing.json')), /demo:build/);
});

test('redirect function: 301 to the new host with the same path and query (AC-18)', () => {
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
  }
});

test('demo request function: routes with and without a slash, files and Storybook untouched, unknown -> not-found (AC-22)', () => {
  const demo = handler('demo-request.js', { __ROUTES__: ROUTES });
  const uri = (u) => demo(request(u)).uri;
  assert.equal(uri('/demo'), '/demo/index.html');
  assert.equal(uri('/demo/'), '/demo/index.html');
  assert.equal(uri('/demo/projects'), '/demo/projects/index.html');
  assert.equal(uri('/demo/projects/'), '/demo/projects/index.html');
  assert.equal(uri('/demo/projects/ostkai-courtyard'), '/demo/projects/ostkai-courtyard/index.html');
  assert.equal(uri('/demo/projects/ostkai-courtyard/'), '/demo/projects/ostkai-courtyard/index.html');
  assert.equal(uri('/demo/unknown'), '/demo/not-found/index.html');
  assert.equal(uri('/demo/projects/unknown/'), '/demo/not-found/index.html');
  assert.equal(uri('/demo/main-ABC123.js'), '/demo/main-ABC123.js');
  assert.equal(uri('/demo/sample/logo.svg'), '/demo/sample/logo.svg');
  assert.equal(uri('/'), '/');
  assert.equal(uri('/iframe.html'), '/iframe.html');
  assert.equal(uri('/demonstration'), '/demonstration');
  assert.equal(uri('/sb-manager/runtime.js'), '/sb-manager/runtime.js');
});

test('demo response function: 404 for the not-found page only (AC-22)', () => {
  const respond = handler('demo-response.js');
  const event = (uri, statusCode) => ({ request: { uri }, response: { statusCode, statusDescription: 'OK', headers: {} } });
  assert.equal(respond(event('/demo/not-found/index.html', 200)).statusCode, 404);
  assert.equal(respond(event('/demo/index.html', 200)).statusCode, 200);
  assert.equal(respond(event('/index.html', 200)).statusCode, 200);
  assert.equal(respond(event('/demo/not-found/index.html', 304)).statusCode, 304);
});

test('the function sources fit CloudFront Functions (10 KB) and leave no placeholder', () => {
  for (const [file, rep] of [
    ['redirect-to-new-host.js', { __TARGET__: 'https://design.lifecorner.de' }],
    ['demo-request.js', { __ROUTES__: ROUTES }],
    ['demo-response.js', {}],
  ]) {
    assert.ok(Buffer.byteLength(functionSource(file, rep)) < 10240, file);
  }
  assert.throws(() => functionSource('demo-request.js'), /placeholder/);
});

