#!/usr/bin/env node
import "source-map-support/register";
import { App } from "aws-cdk-lib";
import { CloudCleanrStack } from "../lib/stack";

const app = new App();
new CloudCleanrStack(app, "CloudCleanrStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION
  }
});
