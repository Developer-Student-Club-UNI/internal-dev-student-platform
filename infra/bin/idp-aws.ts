#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { StorageSecurityStack } from '../lib/storage-security-stack';
import { AmplifyMonorepoStack } from '../lib/amplify-monorepo-stack';

const app = new cdk.App();

const stage = (app.node.tryGetContext('stage') as string) || process.env.IDP_STAGE || 'prod';
const githubOrg =
  (app.node.tryGetContext('githubOrg') as string) ||
  process.env.GITHUB_ORG ||
  'Developer-Student-Club-UNI';
const githubRepo =
  (app.node.tryGetContext('githubRepo') as string) ||
  process.env.GITHUB_REPO ||
  'internal-dev-student-platform';
const backendGithubRepo =
  (app.node.tryGetContext('backendGithubRepo') as string) ||
  process.env.BACKEND_GITHUB_REPO ||
  'dsc-web-backend';

const apiPublicUrl =
  process.env.NEXT_PUBLIC_API_URL || 'https://api.dsc-uni.org/api/v1';

const env: cdk.Environment = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION || process.env.AWS_REGION || 'us-east-1',
};

const storageSecurityStack = new StorageSecurityStack(
  app,
  `IdpStorageSecurityStack-${stage}`,
  {
    env,
    stage,
    githubOrg,
    githubRepo,
    backendGithubRepo,
    description:
      'IDP Zero-Trust AWS Stack: S3 Media + CloudFront OAC, S3 Postgres Backups, ECR, IAM OIDC & EC2 Instance Profile',
  }
);

const amplifyMonorepoStack = new AmplifyMonorepoStack(
  app,
  `IdpAmplifyMonorepoStack-${stage}`,
  {
    env,
    stage,
    githubOrg,
    githubRepo,
    apiPublicUrl,
    mediaPublicUrl: storageSecurityStack.mediaPublicBaseUrl,
    amplifyServiceRoleArn: storageSecurityStack.amplifyServiceRole.roleArn,
    description:
      'IDP AWS Amplify Hosting Monorepo Stack (Next.js 15 WEB_COMPUTE + Turborepo Selective Deploy)',
  }
);

amplifyMonorepoStack.addDependency(storageSecurityStack);
