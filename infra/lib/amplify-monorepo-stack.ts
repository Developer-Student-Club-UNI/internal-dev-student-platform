import * as fs from 'node:fs';
import * as path from 'node:path';
import * as cdk from 'aws-cdk-lib';
import * as amplify from 'aws-cdk-lib/aws-amplify';
import { Construct } from 'constructs';

export interface AmplifyMonorepoStackProps extends cdk.StackProps {
  stage: string;
  githubOrg: string;
  githubRepo: string;
  apiPublicUrl: string;
  mediaPublicUrl: string;
  amplifyServiceRoleArn: string;
}

/**
 * Descubre automáticamente todas las aplicaciones en `apps/*` del monorepo
 * y aprovisiona una aplicación independiente en AWS Amplify Hosting (`WEB_COMPUTE` SSR)
 * con soporte nativo para Turborepo (`AMPLIFY_MONOREPO_APP_ROOT` + `AMPLIFY_DIFF_DEPLOY`)
 * y Previews automáticas por Pull Request.
 */
export class AmplifyMonorepoStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: AmplifyMonorepoStackProps) {
    super(scope, id, props);

    const {
      stage,
      githubOrg,
      githubRepo,
      apiPublicUrl,
      mediaPublicUrl,
      amplifyServiceRoleArn,
    } = props;

    const monorepoRoot = path.resolve(__dirname, '..', '..');
    const appsDir = path.join(monorepoRoot, 'apps');
    const amplifyYmlPath = path.join(monorepoRoot, 'amplify.yml');
    const buildSpecContent = fs.existsSync(amplifyYmlPath)
      ? fs.readFileSync(amplifyYmlPath, 'utf8')
      : undefined;

    const discoveredAppIds = fs.existsSync(appsDir)
      ? fs
          .readdirSync(appsDir, { withFileTypes: true })
          .filter(
            (entry) =>
              entry.isDirectory() &&
              /^(external|internal)-[a-z0-9-]+$/.test(entry.name)
          )
          .map((entry) => entry.name)
      : ['external-community-web', 'internal-board-portal'];

    const repositoryUrl = `https://github.com/${githubOrg}/${githubRepo}`;

    for (const appId of discoveredAppIds) {
      const constructPrefix = appId
        .split('-')
        .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
        .join('');

      const appRootPath = `apps/${appId}`;

      const amplifyApp = new amplify.CfnApp(this, `AmplifyApp-${constructPrefix}`, {
        name: `idp-${appId}-${stage}`,
        repository: repositoryUrl,
        platform: 'WEB_COMPUTE',
        iamServiceRole: amplifyServiceRoleArn,
        buildSpec: buildSpecContent,
        enableBranchAutoDeletion: true,
        customRules: [
          {
            source: '/<*>',
            target: '/index.html',
            status: '404-200',
          },
        ],
        environmentVariables: [
          {
            name: 'AMPLIFY_MONOREPO_APP_ROOT',
            value: appRootPath,
          },
          {
            name: 'AMPLIFY_DIFF_DEPLOY',
            value: 'true',
          },
          {
            name: 'NEXT_PUBLIC_API_URL',
            value: apiPublicUrl,
          },
          {
            name: 'NEXT_PUBLIC_MEDIA_URL',
            value: mediaPublicUrl,
          },
          {
            name: 'NODE_OPTIONS',
            value: '--max-old-space-size=4096',
          },
        ],
      });

      // Rama productiva principal (`main`) con SSR Next.js + Previews por Pull Request habilitadas
      const mainBranch = new amplify.CfnBranch(
        this,
        `AmplifyMainBranch-${constructPrefix}`,
        {
          appId: amplifyApp.attrAppId,
          branchName: 'main',
          stage: 'PRODUCTION',
          framework: 'Next.js - SSR',
          enableAutoBuild: true,
          enablePullRequestPreview: true,
          environmentVariables: [
            {
              name: 'AMPLIFY_MONOREPO_APP_ROOT',
              value: appRootPath,
            },
          ],
        }
      );

      new cdk.CfnOutput(this, `AmplifyAppId-${constructPrefix}`, {
        value: amplifyApp.attrAppId,
        description: `AWS Amplify App ID para ${appRootPath}`,
      });

      new cdk.CfnOutput(this, `AmplifyDefaultDomain-${constructPrefix}`, {
        value: `https://${mainBranch.branchName}.${amplifyApp.attrDefaultDomain}`,
        description: `URL por defecto en AWS Amplify Hosting para ${appRootPath}`,
      });
    }
  }
}
