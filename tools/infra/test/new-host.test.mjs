/**
 * The owner's templates of the new host (tools/infra/new-host; request 089,
 * AC-16, AC-17, AC-21, AC-22): what they create, and what the public
 * repository's role may do in an account that also runs another product. The
 * role's rights are pinned word for word: a change of the list is a change of
 * the owner's decision.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { INFRA, functionSource, handler, request, require } from './helpers.mjs';

const cdk = require('aws-cdk-lib');
const { CfnInclude } = require('aws-cdk-lib/cloudformation-include');
const { Template } = require('aws-cdk-lib/assertions');

/** CfnInclude parses the short forms and refuses unknown resource types and dangling references. */
const load = (file) => {
  const stack = new cdk.Stack(new cdk.App(), file.replace('.yaml', ''));
  new CfnInclude(stack, 'Template', { templateFile: join(INFRA, 'new-host', file) });
  // Inside policy documents it leaves `!GetAtt A.Arn` as one string; the array form everywhere compares better.
  return JSON.parse(JSON.stringify(Template.fromStack(stack).toJSON()), (key, value) => (key === 'Fn::GetAtt' && typeof value === 'string' ? value.split('.') : value));
};
const host = load('docs-host.yaml');
const certificate = load('certificate.yaml');
const properties = (id) => host.Resources[id].Properties;
const distribution = properties('Distribution').DistributionConfig;

test('the certificate: DNS validation in the zone of the account (AC-16)', () => {
  assert.deepEqual(Object.values(certificate.Resources).map((r) => r.Type), ['AWS::CertificateManager::Certificate']);
  assert.deepEqual(certificate.Resources.Certificate.Properties, {
    DomainName: 'design.lifecorner.de',
    ValidationMethod: 'DNS',
    DomainValidationOptions: [{ DomainName: 'design.lifecorner.de', HostedZoneId: { Ref: 'HostedZoneId' } }],
  });
});

test('no account ID and no zone ID in the templates; the zone ID is hidden in the stack too', () => {
  for (const file of ['docs-host.yaml', 'certificate.yaml']) {
    const text = readFileSync(join(INFRA, 'new-host', file), 'utf8');
    assert.doesNotMatch(text, /(?<![0-9])[0-9]{12}(?![0-9])/, `${file}: an account ID`);
    // The one fixed zone is CloudFront's own, the same for everybody.
    assert.deepEqual(text.match(/\bZ[0-9A-Z]{8,}\b/g) ?? [], file === 'docs-host.yaml' ? ['Z2FDTNDATAQYW2'] : []);
  }
  for (const template of [host, certificate]) assert.equal(template.Parameters.HostedZoneId.NoEcho, true);
});

test('the deploy role trusts deploy-docs.yml on main of this repository and nothing else', () => {
  const { AssumeRolePolicyDocument: trust, ManagedPolicyArns } = properties('DeployRole');
  assert.equal(ManagedPolicyArns, undefined);
  assert.equal(trust.Statement.length, 1);
  const [statement] = trust.Statement;
  assert.deepEqual(Object.keys(statement.Principal), ['Federated']);
  assert.match(JSON.stringify(statement.Principal), /oidc-provider\/token\.actions\.githubusercontent\.com/);
  assert.deepEqual(statement.Action, ['sts:AssumeRoleWithWebIdentity', 'sts:TagSession']);
  assert.deepEqual(Object.keys(statement.Condition), ['StringEquals'], 'no wildcard operator');
  const claim = (name) => `token.actions.githubusercontent.com:${name}`;
  assert.deepEqual(statement.Condition.StringEquals, {
    [claim('aud')]: 'sts.amazonaws.com',
    [claim('sub')]: 'repo:getlifecorner@203073882/lc-design-system@1222020698:ref:refs/heads/main',
    [claim('repository_id')]: '1222020698',
    [claim('repository_owner_id')]: '203073882',
    [claim('ref')]: 'refs/heads/main',
    [claim('job_workflow_ref')]: 'getlifecorner/lc-design-system/.github/workflows/deploy-docs.yml@refs/heads/main',
  });
});

test('the deploy role replaces content: exactly these actions, each on a resource of this stack', () => {
  const { Policies } = properties('DeployRole');
  assert.equal(Policies.length, 1);
  const statements = Policies[0].PolicyDocument.Statement;
  assert.ok(statements.every((s) => s.Effect === 'Allow' && s.NotAction === undefined && s.NotResource === undefined));
  const granted = Object.fromEntries(statements.map((s) => [s.Sid, [[s.Action].flat(), s.Resource]]));
  const arn = (rest) => ({ 'Fn::Sub': `arn:\${AWS::Partition}:${rest}` });
  assert.deepEqual(granted, {
    ListTheBucket: [['s3:ListBucket'], { 'Fn::GetAtt': ['DocsBucket', 'Arn'] }],
    ReplaceItsObjects: [['s3:PutObject', 's3:DeleteObject', 's3:AbortMultipartUpload'], { 'Fn::Sub': '${DocsBucket.Arn}/*' }],
    ReplaceTheMcpCode: [['lambda:UpdateFunctionCode', 'lambda:GetFunctionConfiguration'], { 'Fn::GetAtt': ['McpFunction', 'Arn'] }],
    ClearTheCache: [['cloudfront:CreateInvalidation', 'cloudfront:GetInvalidation'], arn('cloudfront::${AWS::AccountId}:distribution/${Distribution}')],
    ReadThisStacksOutputs: [['cloudformation:DescribeStacks'], arn('cloudformation:${AWS::Region}:${AWS::AccountId}:stack/${AWS::StackName}/*')],
  });
});

test('the MCP function may write its own log only, is capped and answers without a login (AC-17)', () => {
  const [policy, ...others] = properties('McpRole').Policies;
  assert.deepEqual(others, []);
  assert.equal(properties('McpRole').ManagedPolicyArns, undefined);
  assert.deepEqual(policy.PolicyDocument.Statement, [
    { Effect: 'Allow', Action: ['logs:CreateLogStream', 'logs:PutLogEvents'], Resource: { 'Fn::GetAtt': ['McpLogGroup', 'Arn'] } },
  ]);
  const mcp = properties('McpFunction');
  assert.equal(mcp.Handler, 'index.lambdaHandler');
  assert.equal(mcp.Runtime, 'nodejs24.x');
  assert.deepEqual(mcp.Environment.Variables, { STORYBOOK_URL: 'https://design.lifecorner.de' });
  assert.deepEqual(mcp.ReservedConcurrentExecutions, { 'Fn::If': ['LimitMcp', { Ref: 'McpConcurrency' }, { Ref: 'AWS::NoValue' }] });
  assert.equal(properties('McpUrl').AuthType, 'NONE');
  // Both permissions, or a new function URL answers 403.
  assert.deepEqual([properties('McpUrlPermission').Action, properties('McpInvokePermission').Action], ['lambda:InvokeFunctionUrl', 'lambda:InvokeFunction']);
  assert.equal(properties('McpInvokePermission').InvokedViaFunctionUrl, true);
});

test('the names stay clear of the other product: no resource looks like one of its own', () => {
  const names = Object.values(host.Resources).flatMap(({ Properties: p }) =>
    [p.RoleName, p.FunctionName, p.Name, p.LogGroupName, p.OriginAccessControlConfig?.Name, p.ResponseHeadersPolicyConfig?.Name].filter((n) => typeof n === 'string')
  );
  assert.ok(names.length >= 8);
  for (const name of names) assert.match(name, /^(\/aws\/lambda\/)?lc-design-docs|^design\.lifecorner\.de\.$/);
});

test('the distribution: alias, certificate, private bucket, both demo functions, 404 pages (AC-16, AC-22)', () => {
  assert.deepEqual(distribution.Aliases, ['design.lifecorner.de']);
  assert.deepEqual(distribution.ViewerCertificate.AcmCertificateArn, { Ref: 'CertificateArn' });
  assert.equal(distribution.DefaultRootObject, 'index.html');
  assert.deepEqual(Object.values(properties('DocsBucket').PublicAccessBlockConfiguration), [true, true, true, true]);
  const [read, ...others] = properties('DocsBucketPolicy').PolicyDocument.Statement;
  assert.deepEqual(others, []);
  assert.deepEqual(read.Principal, { Service: 'cloudfront.amazonaws.com' });
  assert.match(JSON.stringify(read.Condition), /distribution\/\$\{Distribution\}/);
  assert.deepEqual(
    distribution.DefaultCacheBehavior.FunctionAssociations.map((f) => [f.EventType, f.FunctionARN['Fn::GetAtt'][0]]),
    [['viewer-request', 'DemoRequestFunction'], ['viewer-response', 'DemoResponseFunction']]
  );
  // Never Storybook's index.html with 200 under /demo/: a missing file is the demo's not-found page with 404.
  assert.deepEqual(distribution.CustomErrorResponses.map(({ ErrorCode, ResponseCode, ResponsePagePath }) => [ErrorCode, ResponseCode, ResponsePagePath]), [
    [404, 404, '/demo/not-found/index.html'],
  ]);
  assert.deepEqual(properties('AliasRecord').HostedZoneId, { Ref: 'HostedZoneId' });
  assert.equal(properties('AliasRecord').Name, 'design.lifecorner.de.');
});

test('/mcp: no function, caching off, all methods; no page of the host may ask for passkeys', () => {
  const [mcp, ...others] = distribution.CacheBehaviors;
  assert.deepEqual(others, []);
  assert.equal(mcp.PathPattern, '/mcp');
  assert.equal(mcp.FunctionAssociations, undefined);
  assert.deepEqual([...mcp.AllowedMethods].sort(), ['DELETE', 'GET', 'HEAD', 'OPTIONS', 'PATCH', 'POST', 'PUT']);
  assert.equal(mcp.CachePolicyId, '4135ea2d-6df8-44a3-9df3-4b5a84be39ad', 'CachingDisabled');
  for (const behaviour of [distribution.DefaultCacheBehavior, mcp]) assert.deepEqual(behaviour.ResponseHeadersPolicyId, { Ref: 'HeadersPolicy' });
  assert.deepEqual(properties('HeadersPolicy').ResponseHeadersPolicyConfig.CustomHeadersConfig.Items, [
    { Header: 'Permissions-Policy', Value: 'publickey-credentials-get=(), publickey-credentials-create=()', Override: true },
  ]);
});

test('the outputs the workflow and the owner read', () => {
  assert.deepEqual(Object.keys(host.Outputs).sort(), ['BucketName', 'DeployRoleArn', 'DistributionId', 'McpFunctionName']);
  assert.deepEqual(Object.keys(certificate.Outputs), ['CertificateArn']);
});

test('the functions in the template are the files in tools/infra/functions, below 10 KB', () => {
  for (const [id, file] of [['DemoRequestFunction', 'demo-request.js'], ['DemoResponseFunction', 'demo-response.js']]) {
    assert.equal(properties(id).FunctionCode, functionSource(file), `${id} is ${file}`);
    assert.equal(properties(id).AutoPublish, true);
    assert.ok(Buffer.byteLength(functionSource(file)) < 10240);
  }
});

test('demo request function: pages with and without a slash, files and Storybook untouched (AC-22)', () => {
  const demo = handler('demo-request.js');
  const uri = (u) => demo(request(u)).uri;
  assert.equal(uri('/demo'), '/demo/index.html');
  assert.equal(uri('/demo/'), '/demo/index.html');
  assert.equal(uri('/demo/projects'), '/demo/projects/index.html');
  assert.equal(uri('/demo/projects/'), '/demo/projects/index.html');
  assert.equal(uri('/demo/projects/ostkai-courtyard/'), '/demo/projects/ostkai-courtyard/index.html');
  // No such file: S3's 404, which the distribution turns into the not-found page.
  assert.equal(uri('/demo/unknown'), '/demo/unknown/index.html');
  assert.equal(uri('/demo/main-ABC123.js'), '/demo/main-ABC123.js');
  assert.equal(uri('/demo/sample/logo.svg'), '/demo/sample/logo.svg');
  assert.equal(uri('/'), '/');
  assert.equal(uri('/iframe.html'), '/iframe.html');
  assert.equal(uri('/demonstration'), '/demonstration');
  assert.equal(uri('/sb-manager/runtime.js'), '/sb-manager/runtime.js');
});

test('demo response function: 404 for the not-found page only (AC-22)', () => {
  const respond = handler('demo-response.js');
  const status = (uri, statusCode) => respond({ request: { uri }, response: { statusCode, statusDescription: 'OK', headers: {} } }).statusCode;
  for (const uri of ['/demo/not-found', '/demo/not-found/', '/demo/not-found/index.html']) assert.equal(status(uri, 200), 404, uri);
  assert.equal(status('/demo/index.html', 200), 200);
  assert.equal(status('/index.html', 200), 200);
  assert.equal(status('/demo/not-found/index.html', 304), 304);
});
