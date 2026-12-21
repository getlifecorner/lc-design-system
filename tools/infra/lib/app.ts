import * as cdk from 'aws-cdk-lib';
import * as path from 'path';
import { DocsStack, type OldHostMode } from './docs-stack';

/**
 * The CDK app of the old docs host: one stack, `LifeCockpitDocs`, in the old
 * docs account. The stack ID keeps its name (the deployed stack is updated in
 * place). The new host is no part of this app: it lives in another account,
 * where the pipeline may not create or change resources
 * (`new-host/docs-host.yaml`, deployed once by the owner).
 *
 * `-c oldHost=serve` takes the redirect back; the default is `redirect`.
 */
export interface DocsAppOptions {
  /** Left out, the context the CDK CLI passes (cdk.json and `-c`). */
  readonly context?: Record<string, unknown>;
  readonly outdir?: string;
  readonly account?: string;
  /** The region of the docs stack (default eu-central-1). */
  readonly region?: string;
  /** The built MCP server; left out, `tools/mcp-lambda/dist`. */
  readonly mcpCodePath?: string;
}

const ROOT = path.join(__dirname, '..', '..', '..');

function oldHostMode(value: unknown): OldHostMode {
  if (value === undefined || value === 'redirect') return 'redirect';
  if (value === 'serve') return 'serve';
  throw new Error(`-c oldHost=${String(value)}: only "redirect" or "serve"`);
}

export function createDocsApp(options: DocsAppOptions = {}) {
  const app = new cdk.App({
    ...(options.context === undefined ? {} : { context: options.context }),
    ...(options.outdir === undefined ? {} : { outdir: options.outdir }),
  });
  const docsStack = new DocsStack(app, 'LifeCockpitDocs', {
    env: {
      account: options.account ?? process.env['CDK_DEFAULT_ACCOUNT'],
      region: options.region ?? process.env['CDK_DEFAULT_REGION'] ?? 'eu-central-1',
    },
    mode: oldHostMode(app.node.tryGetContext('oldHost')),
    mcpCodePath: options.mcpCodePath ?? path.join(ROOT, 'tools', 'mcp-lambda', 'dist'),
  });
  return { app, docsStack };
}
