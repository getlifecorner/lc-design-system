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

/** The docs host since 3.64 (ADR-0035): Storybook, `/mcp` and the demo under `/demo/`. */
export const DOCS_DOMAIN = 'design.lifecorner.de';
export const DOCS_ZONE = 'lifecorner.de';
/** The host before 3.64: pages answer 301 to the new host, `/mcp` keeps answering. */
export const OLD_DOCS_DOMAIN = 'design.life-cockpit.de';

const FUNCTIONS = path.join(__dirname, '..', 'functions');

/**
 * A CloudFront Function source of `tools/infra/functions`: its comment lines
 * dropped, its placeholders (`__TARGET__`, `__ROUTES__`) replaced by JSON.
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
  /** The us-east-1 certificate of `DOCS_DOMAIN` (cross-region reference). */
  readonly certificate: acm.ICertificate;
  /** The Route 53 zone of `DOCS_ZONE` (the certificate stack looks it up). */
  readonly hostedZoneId: string;
  /** The demo's prerendered routes without the base (`/`, `/projects`, …). */
  readonly demoRoutes: readonly string[];
  /** The built MCP server (`tools/mcp-lambda/dist`). */
  readonly mcpCodePath: string;
}

export class DocsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: DocsStackProps) {
    super(scope, id, { ...props, crossRegionReferences: true });

    // Docs, MCP server and demo of the LifeCorner Design System. Since 3.64
    // they live on design.lifecorner.de (ADR-0035): a second distribution with
    // its own certificate (us-east-1 stack), the same bucket and MCP function.
    // The first distribution keeps its alias, certificate, construct and
    // logical IDs (its CNAME at the old registrar points at it) and redirects
    // every page to the new host; its `/mcp` keeps answering.

    const oldCertificate = acm.Certificate.fromCertificateArn(
      this,
      'Certificate',
      'arn:aws:acm:us-east-1:066452446040:certificate/f6dc8443-780d-4ae4-9d9f-6731e0afc91c'
    );

    const hostedZone = route53.HostedZone.fromHostedZoneAttributes(this, 'Zone', {
      hostedZoneId: 'Z0892259UOQ10N7JM5BT',
      zoneName: 'life-cockpit.de',
    });

    const lifecornerZone = route53.HostedZone.fromHostedZoneAttributes(this, 'LifecornerZone', {
      hostedZoneId: props.hostedZoneId,
      zoneName: DOCS_ZONE,
    });

    const bucket = new s3.Bucket(this, 'DocsBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
    });

    // MCP Lambda
    const mcpFunction = new lambda.Function(this, 'McpFunction', {
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'index.lambdaHandler',
      code: lambda.Code.fromAsset(props.mcpCodePath),
      environment: {
        STORYBOOK_URL: `https://${DOCS_DOMAIN}`,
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

    // The old host: 301 to the new host with path and query, except `/mcp`.
    const redirectFunction = new cloudfront.Function(this, 'RedirectToNewHostFunction', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      comment: `301 from ${OLD_DOCS_DOMAIN} to ${DOCS_DOMAIN} (pages; /mcp is not redirected)`,
      code: cloudfront.FunctionCode.fromInline(functionSource('redirect-to-new-host.js', { __TARGET__: `https://${DOCS_DOMAIN}` })),
    });

    const distribution = new cloudfront.Distribution(this, 'DocsDistribution', {
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        functionAssociations: [{ function: redirectFunction, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST }],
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

    // The new host: Storybook at the root, the prerendered demo under /demo/.
    const demoRequestFunction = new cloudfront.Function(this, 'DemoRequestFunction', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      comment: 'Demo routes to their prerendered index.html, unknown demo paths to the not-found page',
      code: cloudfront.FunctionCode.fromInline(functionSource('demo-request.js', { __ROUTES__: props.demoRoutes })),
    });
    const demoResponseFunction = new cloudfront.Function(this, 'DemoResponseFunction', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      comment: "The demo's not-found page answers 404",
      code: cloudfront.FunctionCode.fromInline(functionSource('demo-response.js')),
    });

    // No global 404 -> /index.html here: it would serve Storybook's shell under /demo/.
    const designDistribution = new cloudfront.Distribution(this, 'DesignDistribution', {
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        functionAssociations: [
          { function: demoRequestFunction, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST },
          { function: demoResponseFunction, eventType: cloudfront.FunctionEventType.VIEWER_RESPONSE },
        ],
      },
      additionalBehaviors: {
        '/mcp': mcpBehavior,
      },
      domainNames: [DOCS_DOMAIN],
      certificate: props.certificate,
      defaultRootObject: 'index.html',
    });

    new route53.ARecord(this, 'DesignAliasRecord', {
      zone: lifecornerZone,
      recordName: DOCS_DOMAIN,
      target: route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(designDistribution)),
    });

    new cdk.CfnOutput(this, 'DocsBucketName', {
      value: bucket.bucketName,
      description: 'S3 Bucket for Storybook files (the demo under demo/)',
    });

    new cdk.CfnOutput(this, 'DocsUrl', {
      value: `https://${DOCS_DOMAIN}`,
      description: 'Docs URL',
    });

    new cdk.CfnOutput(this, 'McpUrl', {
      value: `https://${DOCS_DOMAIN}/mcp`,
      description: 'MCP Server URL',
    });

    new cdk.CfnOutput(this, 'DemoUrl', {
      value: `https://${DOCS_DOMAIN}/demo/`,
      description: 'Demo app URL',
    });

    new cdk.CfnOutput(this, 'DistributionId', {
      value: distribution.distributionId,
      description: `CloudFront Distribution ID of ${OLD_DOCS_DOMAIN} (redirects)`,
    });

    new cdk.CfnOutput(this, 'DesignDistributionId', {
      value: designDistribution.distributionId,
      description: `CloudFront Distribution ID of ${DOCS_DOMAIN}`,
    });
  }
}
