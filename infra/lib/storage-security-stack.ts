import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as ecr from 'aws-cdk-lib/aws-ecr';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export interface StorageSecurityStackProps extends cdk.StackProps {
  stage: string;
  githubOrg: string;
  githubRepo: string;
  backendGithubRepo: string;
}

export class StorageSecurityStack extends cdk.Stack {
  public readonly mediaBucket: s3.Bucket;
  public readonly backupsBucket: s3.Bucket;
  public readonly mediaDistribution: cloudfront.Distribution;
  public readonly mediaPublicBaseUrl: string;
  public readonly backendEcrRepository: ecr.Repository;
  public readonly ec2BackendRole: iam.Role;
  public readonly amplifyServiceRole: iam.Role;
  public readonly githubActionsOidcRole: iam.Role;

  constructor(scope: Construct, id: string, props: StorageSecurityStackProps) {
    super(scope, id, props);

    const { stage, githubOrg, githubRepo, backendGithubRepo } = props;

    // -------------------------------------------------------------------------
    // 1. S3 BUCKET PARA ALMACENAMIENTO MULTIMEDIA (Reemplazo de Cloudflare R2)
    // -------------------------------------------------------------------------
    this.mediaBucket = new s3.Bucket(this, 'IdpCommunityMediaBucket', {
      bucketName: `idp-community-media-${stage}-${cdk.Aws.ACCOUNT_ID}`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      versioned: false,
      cors: [
        {
          allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.HEAD, s3.HttpMethods.PUT],
          allowedOrigins: ['*'],
          allowedHeaders: ['*'],
          maxAge: 3600,
        },
      ],
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // Distribución CloudFront con Origin Access Control (OAC) sobre el Bucket S3 privado
    this.mediaDistribution = new cloudfront.Distribution(
      this,
      'IdpMediaCloudFrontDistribution',
      {
        comment: `IDP Community Media CDN (${stage}) - Origin Access Control (OAC)`,
        defaultBehavior: {
          origin: origins.S3BucketOrigin.withOriginAccessControl(this.mediaBucket),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
          cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD_OPTIONS,
          cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
          compress: true,
        },
        priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      }
    );

    this.mediaPublicBaseUrl =
      process.env.NEXT_PUBLIC_MEDIA_URL ||
      `https://${this.mediaDistribution.distributionDomainName}`;

    // -------------------------------------------------------------------------
    // 2. S3 BUCKET PRIVADO PARA RESPALDOS AUTOMÁTICOS DE POSTGRESQL (EC2)
    // -------------------------------------------------------------------------
    this.backupsBucket = new s3.Bucket(this, 'IdpPostgresBackupsBucket', {
      bucketName: `idp-postgres-backups-${stage}-${cdk.Aws.ACCOUNT_ID}`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      versioned: true,
      lifecycleRules: [
        {
          id: 'ExpireDailyPostgresDumpsAfter30Days',
          enabled: true,
          expiration: cdk.Duration.days(30),
          noncurrentVersionExpiration: cdk.Duration.days(7),
        },
      ],
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // -------------------------------------------------------------------------
    // 3. AMAZON ECR PARA LA IMAGEN DOCKER DEL BACKEND (`dsc-web-backend`)
    // -------------------------------------------------------------------------
    this.backendEcrRepository = new ecr.Repository(this, 'IdpBackendEcrRepository', {
      repositoryName: `dsc-web-backend-${stage}`,
      imageScanOnPush: true,
      lifecycleRules: [
        {
          description: 'Mantener unicamente las ultimas 5 imagenes productivas',
          maxImageCount: 5,
        },
      ],
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // -------------------------------------------------------------------------
    // 4. ROL IAM PARA LA INSTANCIA EC2 (`IdpEc2BackendRole` + Instance Profile)
    //    Permite SSM Session Manager (sin SSH 22), lectura ECR, escritura en
    //    S3 Media y subida de dumps de PostgreSQL a S3 Backups.
    // -------------------------------------------------------------------------
    this.ec2BackendRole = new iam.Role(this, 'IdpEc2BackendRole', {
      roleName: `IdpEc2BackendRole-${stage}`,
      assumedBy: new iam.ServicePrincipal('ec2.amazonaws.com'),
      description:
        'Rol IAM Zero-Trust para la instancia EC2 (SSM Session Manager, S3 Media, S3 Postgres Backups y ECR Pull)',
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonSSMManagedInstanceCore'),
      ],
    });

    this.mediaBucket.grantReadWrite(this.ec2BackendRole);
    this.backupsBucket.grantReadWrite(this.ec2BackendRole);
    this.backendEcrRepository.grantPull(this.ec2BackendRole);

    new iam.CfnInstanceProfile(this, 'IdpEc2BackendInstanceProfile', {
      instanceProfileName: `IdpEc2BackendInstanceProfile-${stage}`,
      roles: [this.ec2BackendRole.roleName],
    });

    // -------------------------------------------------------------------------
    // 5. ROL IAM DE SERVICIO PARA AWS AMPLIFY HOSTING (`WEB_COMPUTE` SSR)
    // -------------------------------------------------------------------------
    this.amplifyServiceRole = new iam.Role(this, 'IdpAmplifyBuildRole', {
      roleName: `IdpAmplifyBuildRole-${stage}`,
      assumedBy: new iam.ServicePrincipal('amplify.amazonaws.com'),
      description:
        'Rol de servicio para compilacion y despliegue Next.js 15 SSR (WEB_COMPUTE) en AWS Amplify Hosting',
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('AdministratorAccess-Amplify'),
      ],
    });

    // -------------------------------------------------------------------------
    // 6. ROL IAM OIDC PARA GITHUB ACTIONS (Cero Access Keys Estáticas)
    // -------------------------------------------------------------------------
    const githubOidcProviderArn = `arn:aws:iam::${cdk.Aws.ACCOUNT_ID}:oidc-provider/token.actions.githubusercontent.com`;
    const githubOidcProvider =
      iam.OpenIdConnectProvider.fromOpenIdConnectProviderArn(
        this,
        'GitHubOidcProvider',
        githubOidcProviderArn
      );

    this.githubActionsOidcRole = new iam.Role(this, 'IdpGitHubActionsOidcRole', {
      roleName: `IdpGitHubActionsOidcRole-${stage}`,
      assumedBy: new iam.WebIdentityPrincipal(
        githubOidcProvider.openIdConnectProviderArn,
        {
          StringEquals: {
            'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
          },
          StringLike: {
            'token.actions.githubusercontent.com:sub': [
              `repo:${githubOrg}/${githubRepo}:*`,
              `repo:${githubOrg}/${backendGithubRepo}:*`,
            ],
          },
        }
      ),
      description:
        'Rol IAM asumido por GitHub Actions via OIDC para sincronizar Amplify/CDK, subir imagenes a ECR y desplegar por AWS SSM',
    });

    this.backendEcrRepository.grantPush(this.githubActionsOidcRole);

    this.githubActionsOidcRole.addToPolicy(
      new iam.PolicyStatement({
        sid: 'AllowSsmDeployAndAmplifySync',
        actions: [
          'ssm:SendCommand',
          'ssm:GetCommandInvocation',
          'amplify:StartJob',
          'amplify:GetApp',
          'amplify:ListApps',
          'amplify:ListBranches',
          'cloudformation:DescribeStacks',
        ],
        resources: ['*'],
      })
    );

    // -------------------------------------------------------------------------
    // 7. OUTPUTS DE INFRAESTRUCTURA
    // -------------------------------------------------------------------------
    new cdk.CfnOutput(this, 'MediaBucketNameOutput', {
      value: this.mediaBucket.bucketName,
      description: 'Bucket S3 privado para archivos multimedia (reemplazo de Cloudflare R2)',
    });

    new cdk.CfnOutput(this, 'MediaCloudFrontUrlOutput', {
      value: this.mediaPublicBaseUrl,
      description: 'URL publica de CloudFront (OAC) para NEXT_PUBLIC_MEDIA_URL',
    });

    new cdk.CfnOutput(this, 'PostgresBackupsBucketNameOutput', {
      value: this.backupsBucket.bucketName,
      description: 'Bucket S3 privado con retencion de 30 dias para pg_dump diarios del EC2',
    });

    new cdk.CfnOutput(this, 'BackendEcrRepositoryUriOutput', {
      value: this.backendEcrRepository.repositoryUri,
      description: 'Repositorio Amazon ECR para la imagen Docker de dsc-web-backend',
    });

    new cdk.CfnOutput(this, 'GitHubActionsOidcRoleArnOutput', {
      value: this.githubActionsOidcRole.roleArn,
      description: 'ARN del Rol OIDC para configurar en AWS_ROLE_ARN de GitHub Actions',
    });
  }
}
