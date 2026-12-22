/** Shared by the tests of tools/infra: aws-cdk-lib, which reads the templates, and the CloudFront Functions in Node. */
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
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
/** The YAML parser that aws-cdk-lib brings along. */
export const yaml = createRequire(require.resolve('aws-cdk-lib'))('yaml');

/** The source of a CloudFront Function in `tools/infra/functions` as the template holds it: without its comment lines. */
export const functionSource = (file) => readFileSync(join(INFRA, 'functions', file), 'utf8').replace(/^\s*\/\/.*\n/gm, '');
/** A CloudFront Function file run in Node; returns its handler. */
export const handler = (file) => vm.runInNewContext(`${functionSource(file)}\n;handler`, {});
export const request = (uri, querystring = {}) => ({ request: { method: 'GET', uri, querystring, headers: {} } });
