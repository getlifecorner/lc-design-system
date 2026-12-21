/** Shared by the tests of tools/infra: the CDK modules (TypeScript through ts-node) and the CloudFront Functions in Node. */
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const INFRA = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = resolve(INFRA, '../..');
if (!existsSync(join(INFRA, 'node_modules/aws-cdk-lib'))) {
  throw new Error('tools/infra has no node_modules: run `cd tools/infra && npm ci` first');
}
/** `require` as from a file of tools/infra. */
export const require = createRequire(join(INFRA, 'package.json'));
require('ts-node').register({
  transpileOnly: true,
  project: join(INFRA, 'tsconfig.json'),
  compiler: require.resolve('typescript'),
});
export const { functionSource } = require('./lib/docs-stack.ts');
/** The YAML parser that aws-cdk-lib brings along. */
export const yaml = createRequire(require.resolve('aws-cdk-lib'))('yaml');

/** A CloudFront Function file run in Node; returns its handler. */
export const handler = (file, replacements) => vm.runInNewContext(`${functionSource(file, replacements)}\n;handler`, {});
export const request = (uri, querystring = {}) => ({ request: { method: 'GET', uri, querystring, headers: {} } });
