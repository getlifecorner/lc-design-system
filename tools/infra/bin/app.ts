#!/usr/bin/env node
// Run by the CDK CLI through `cdk.json` (ts-node maps stack traces itself).
// Every package imported here and in lib/ is a dependency of tools/infra:
// the old-host job of deploy-docs.yml installs only this folder.
import { createDocsApp } from '../lib/app';

createDocsApp();
