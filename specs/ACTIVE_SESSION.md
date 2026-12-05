# Puntero de Sesion SDD Activa (`specs/ACTIVE_SESSION.md`)

- **Scope Activo:** `infra/` + `tooling/aws/` + `amplify.yml` (Migracion de Infraestructura hacia AWS Amplify + EC2 Docker + S3)
- **Target Spec:** `PLAN_MIGRACION_AWS.md`
- **Fase SDD Actual:** `test`
- **Ultimo Grupo Completado:** Fases 1 y 2 (`amplify.yml`, Stacks AWS CDK `StorageSecurityStack` y `AmplifyMonorepoStack`, `docker-compose.prod.yml` EC2, scripts de migracion selectiva DB/S3, CSP CloudFront y workflow CI/CD OIDC)
- **Siguiente Accion Pendiente:** Despliegue en cuenta AWS (`pnpm aws:cdk:deploy`) y ejecucion de migracion por tunel SSM (`pnpm aws:migrate-db`)
