import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as targets from 'aws-cdk-lib/aws-route53-targets';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { readFileSync } from 'fs';
import * as path from 'path';

/** The docs host since 3.64 (new-host/docs-host.yaml, another account): Storybook, `/mcp` and the demo under `/demo/`. */
export const DOCS_DOMAIN = 'design.lifecorner.de';
/** The host before 3.64, this stack: pages answer 301 to the new host, `/mcp` keeps answering. */
export const OLD_DOCS_DOMAIN = 'design.life-cockpit.de';

/**
 * What the old host does:
 * - `redirect`: every page answers 301 to the new host; `/mcp` answers and reads the new host's documentation.
 * - `serve`: as before 3.64, with the last content of its own bucket (3.63.1). The way back when the new host fails.
 */
export type OldHostMode = 'redirect' | 'serve';

const FUNCTIONS = path.join(__dirname, '..', 'functions');

/**
 * A CloudFront Function source of `tools/infra/functions`: its comment lines
 * dropped, its placeholders (`__TARGET__`) replaced by JSON.
 */
export function functionSource(file: string, replacements: Record<string, unknown> = {}): string {
  let code = readFileSync(path.join(FUNCTIONS, file), 'utf8').replace(/^\s*\/\/.*\n/gm, '');
  for (const [name, value] of Object.entries(replacements)) {
    code = code.split(name).join(JSON.stringify(value));
  }
  if (/__[A-Z]+__/.test(code)) {
    throw new Error(`${file}: a placeholder is left`);
  }
  return code;
}

export interface DocsStackProps extends cdk.StackProps {
  /** What the old host does with its pages. */
  readonly mode: OldHostMode;
  /** The built MCP server (`tools/mcp-lambda/dist`). */
  readonly mcpCodePath: string;
}

export class DocsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: DocsStackProps) {
    super(scope, id, props);

    // The old docs host. Its distribution keeps its alias, certificate,
    // construct and logical IDs (the CNAME at the old registrar points at it).
    // Its bucket keeps the last content of 3.63.1, so `serve` can bring the
    // pages back without the new host.
    const redirects = props.mode === 'redirect';

    const oldCertificate = acm.Certificate.fromCertificateArn(
      this,
      'Certificate',
      'arn:aws:acm:us-east-1:066452446040:certificate/f6dc8443-780d-4ae4-9d9f-6731e0afc91c'
    );

    const hostedZone = route53.HostedZone.fromHostedZoneAttributes(this, 'Zone', {
      hostedZoneId: 'Z0892259UOQ10N7JM5BT',
      zoneName: 'life-cockpit.de',
    });

    const bucket = new s3.Bucket(this, 'DocsBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
    });

    // MCP Lambda. Node 24 as on the new host: nodejs20.x is no longer a
    // supported Lambda runtime, and AWS blocks updates of retired ones.
    const mcpFunction = new lambda.Function(this, 'McpFunction', {
      runtime: lambda.Runtime.NODEJS_24_X,
      handler: 'index.lambdaHandler',
      code: lambda.Code.fromAsset(props.mcpCodePath),
      environment: {
        STORYBOOK_URL: `https://${redirects ? DOCS_DOMAIN : OLD_DOCS_DOMAIN}`,
      },
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
    });

    const mcpFunctionUrl = mcpFunction.addFunctionUrl({
      authType: lambda.FunctionUrlAuthType.NONE,
      cors: {
        allowedOrigins: ['*'],
        allowedMethods: [lambda.HttpMethod.GET, lambda.HttpMethod.POST],
        allowedHeaders: ['content-type', 'accept'],
      },
    });

    const mcpBehavior: cloudfront.BehaviorOptions = {
      origin: new origins.FunctionUrlOrigin(mcpFunctionUrl),
      viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      allowedMethods: cloudfront.AllowedMethods.ALLOW_ALL,
      cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
      originRequestPolicy: cloudfront.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
    };

    // 301 to the new host with path and query, except `/mcp` (its own behaviour).
    const functionAssociations = redirects
      ? [
          {
            function: new cloudfront.Function(this, 'RedirectToNewHostFunction', {
              runtime: cloudfront.FunctionRuntime.JS_2_0,
              comment: `301 from ${OLD_DOCS_DOMAIN} to ${DOCS_DOMAIN} (pages; /mcp is not redirected)`,
              code: cloudfront.FunctionCode.fromInline(functionSource('redirect-to-new-host.js', { __TARGET__: `https://${DOCS_DOMAIN}` })),
            }),
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
          },
        ]
      : undefined;

    const distribution = new cloudfront.Distribution(this, 'DocsDistribution', {
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        functionAssociations,
      },
      additionalBehaviors: {
        '/mcp': mcpBehavior,
      },
      domainNames: [OLD_DOCS_DOMAIN],
      certificate: oldCertificate,
      defaultRootObject: 'index.html',
      errorResponses: [
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: '/index.html',
        },
      ],
    });

    new route53.ARecord(this, 'AliasRecord', {
      zone: hostedZone,
      recordName: OLD_DOCS_DOMAIN,
      target: route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(distribution)),
    });

    new cdk.CfnOutput(this, 'DocsBucketName', {
      value: bucket.bucketName,
      description: 'S3 Bucket with the last Storybook of the old host (3.63.1)',
    });

    new cdk.CfnOutput(this, 'DocsUrl', {
      value: `https://${OLD_DOCS_DOMAIN}`,
      description: `URL of the old host (mode: ${props.mode})`,
    });

    new cdk.CfnOutput(this, 'McpUrl', {
      value: `https://${OLD_DOCS_DOMAIN}/mcp`,
      description: 'MCP Server URL of the old host',
    });

    new cdk.CfnOutput(this, 'DistributionId', {
      value: distribution.distributionId,
      description: 'CloudFront Distribution ID of the old host',
    });
  }
}
