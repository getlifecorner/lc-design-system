import * as cdk from 'aws-cdk-lib';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as route53 from 'aws-cdk-lib/aws-route53';
import { Construct } from 'constructs';
import { lookUpHostedZone } from './hosted-zone';

/** CloudFront takes certificates from us-east-1 only. */
export const CERTIFICATE_REGION = 'us-east-1';

export interface DocsCertificateStackProps extends cdk.StackProps {
  /** The docs host, e.g. `design.lifecorner.de`. */
  readonly domainName: string;
  /** The Route 53 zone the host lives in, looked up by name; the DNS validation record goes there. */
  readonly zoneName: string;
}

/**
 * `LifeCockpitDocsCertificate` (us-east-1): the certificate of the docs host
 * for CloudFront, validated through its Route 53 zone (DNS validation, the
 * record is written by the stack). It reaches the docs stack in eu-central-1
 * as a cross-region reference, like the owner's other projects.
 */
export class DocsCertificateStack extends cdk.Stack {
  readonly certificate: acm.ICertificate;
  /** The zone of `zoneName`; the docs stack writes its alias record there. */
  readonly zone: route53.IHostedZone;

  constructor(scope: Construct, id: string, props: DocsCertificateStackProps) {
    super(scope, id, {
      ...props,
      description: `The certificate of ${props.domainName} for the docs distribution (CloudFront).`,
      crossRegionReferences: true,
    });
    if (!cdk.Token.isUnresolved(this.region) && this.region !== CERTIFICATE_REGION) {
      throw new Error(`the certificate stack must be in ${CERTIFICATE_REGION}, not ${this.region}`);
    }

    this.zone = lookUpHostedZone(this, 'Zone', props.zoneName);

    this.certificate = new acm.Certificate(this, 'Certificate', {
      domainName: props.domainName,
      validation: acm.CertificateValidation.fromDns(this.zone),
    });

    new cdk.CfnOutput(this, 'CertificateArn', { value: this.certificate.certificateArn });
  }
}
