import * as cdk from 'aws-cdk-lib';
import { ContextProvider } from 'aws-cdk-lib/cloud-assembly-schema';
import { PROVIDER_ERROR_KEY } from 'aws-cdk-lib/cx-api';
import * as route53 from 'aws-cdk-lib/aws-route53';
import { Construct } from 'constructs';

/**
 * The public Route 53 zone `zoneName` of the stack's account, found by its name.
 *
 * The CDK CLI looks it up while it synthesizes, with the lookup role of the CDK
 * bootstrap, so nobody has to supply an ID and no stack is touched when there
 * isn't exactly one zone. This repository and its Actions logs are public: the
 * ID stays in `cdk.context.json` (ignored by git), and since the CLI's own error
 * would print the IDs it found, a failed lookup throws our own message instead.
 */
export function lookUpHostedZone(scope: Construct, id: string, zoneName: string): route53.IHostedZone {
  const { key } = cdk.ContextProvider.getKey(scope, {
    provider: ContextProvider.HOSTED_ZONE_PROVIDER,
    props: { domainName: zoneName },
  });
  const error = scope.node.tryGetContext(key)?.[PROVIDER_ERROR_KEY];
  if (error !== undefined) {
    const { account, region } = cdk.Stack.of(scope);
    throw new Error(lookupErrorMessage(zoneName, account, region, String(error)));
  }
  return route53.HostedZone.fromLookup(scope, id, { domainName: zoneName });
}

function lookupErrorMessage(zoneName: string, account: string, region: string, error: string): string {
  const again = 'then run the workflow "Deploy Docs" again. Nothing was deployed.';
  // The CLI's message for any number of zones but one: `Found zones: [{"Id":…}] for …`.
  if (error.startsWith('Found zones:')) {
    const count = error.split('"Id":').length - 1;
    return count === 0
      ? `There is no public Route 53 zone ${zoneName} in the AWS account ${account}. ` +
          `Create it there, or let the secret AWS_ROLE_ARN name a role of the account that has it, ${again}`
      : `${count} public Route 53 zones in the AWS account ${account} are named ${zoneName}, so the right one is unclear. ` +
          `Keep the one whose name servers the domain uses (dig NS ${zoneName}), remove the others, ${again}`;
  }
  const reason = error
    .replace(/\bZ[0-9A-Z]{8,}\b/g, '<zone ID>')
    .replace(/assumed-role\/[^/\s]+/g, 'assumed-role/<role>');
  return (
    `The Route 53 zone ${zoneName} could not be looked up in the AWS account ${account} (${reason}). ` +
    `Allow the role of the secret AWS_ROLE_ARN to assume cdk-hnb659fds-lookup-role-${account}-${region} ` +
    `(part of the CDK bootstrap of ${region}), ${again}`
  );
}
