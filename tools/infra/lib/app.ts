import * as cdk from 'aws-cdk-lib';
import { existsSync, readFileSync } from 'fs';
import * as path from 'path';
import { CERTIFICATE_REGION, DocsCertificateStack } from './certificate-stack';
import { DOCS_DOMAIN, DOCS_ZONE, DocsStack } from './docs-stack';

/**
 * The CDK app of the docs: two stacks in the docs account.
 *
 * | Stack                        | Region       | Holds                                                     |
 * | ---------------------------- | ------------ | --------------------------------------------------------- |
 * | `LifeCockpitDocsCertificate` | us-east-1    | the certificate of design.lifecorner.de for CloudFront    |
 * | `LifeCockpitDocs`            | eu-central-1 | bucket, MCP function, both distributions, the DNS records |
 *
 * The stack IDs keep their names (the deployed stack is updated in place).
 * The certificate stack finds the Route 53 zone of lifecorner.de by its name
 * (`hosted-zone.ts`) and hands it to the docs stack.
 */
export interface DocsAppOptions {
  /** Left out, the context the CDK CLI passes (cdk.json and `-c`). */
  readonly context?: Record<string, unknown>;
  readonly outdir?: string;
  readonly account?: string;
  /** The region of the docs stack (default eu-central-1). */
  readonly region?: string;
  /** The demo's prerendered routes; left out, read from `dist/demo/prerendered-routes.json`. */
  readonly demoRoutes?: readonly string[];
  /** The built MCP server; left out, `tools/mcp-lambda/dist`. */
  readonly mcpCodePath?: string;
}

const ROOT = path.join(__dirname, '..', '..', '..');

/** The routes Angular prerendered for the demo (`/`, `/projects`, …), without the `/demo` base. */
export function readDemoRoutes(file = path.join(ROOT, 'dist', 'demo', 'prerendered-routes.json')): string[] {
  if (!existsSync(file)) {
    throw new Error(`${file} is missing: build the demo first (npx nx run demo:build)`);
  }
  // Angular writes the routes with the base href ("/demo", "/demo/projects", …).
  const routes = Object.keys(JSON.parse(readFileSync(file, 'utf8')).routes ?? {}).map(
    (route) => route.replace(/^\/demo(?=\/|$)/, '') || '/'
  );
  if (!routes.includes('/')) throw new Error(`${file} lists no start page`);
  return routes;
}

export function createDocsApp(options: DocsAppOptions = {}) {
  const app = new cdk.App({
    ...(options.context === undefined ? {} : { context: options.context }),
    ...(options.outdir === undefined ? {} : { outdir: options.outdir }),
  });
  const account = options.account ?? process.env['CDK_DEFAULT_ACCOUNT'];
  const region = options.region ?? process.env['CDK_DEFAULT_REGION'] ?? 'eu-central-1';

  const certificateStack = new DocsCertificateStack(app, 'LifeCockpitDocsCertificate', {
    env: { account, region: CERTIFICATE_REGION },
    domainName: DOCS_DOMAIN,
    zoneName: DOCS_ZONE,
  });
  const docsStack = new DocsStack(app, 'LifeCockpitDocs', {
    env: { account, region },
    certificate: certificateStack.certificate,
    hostedZoneId: certificateStack.zone.hostedZoneId,
    demoRoutes: options.demoRoutes ?? readDemoRoutes(),
    mcpCodePath: options.mcpCodePath ?? path.join(ROOT, 'tools', 'mcp-lambda', 'dist'),
  });
  docsStack.addDependency(certificateStack);
  return { app, certificateStack, docsStack };
}
