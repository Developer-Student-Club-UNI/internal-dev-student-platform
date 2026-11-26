# Plan Maestro de Arquitectura y Migración Automatizada hacia AWS con Amplify (`PLAN_MIGRACION_AWS.md`)

> **Proyecto:** Internal Developer Platform (IDP) de Frontend (`internal-dev-student-platform`) + Backend API (`dsc-web-backend`)
> **Estado del Documento:** Planificación Aprobada (Pendiente de inicio de carga/ejecución)
> **Arquitectura Seleccionada:** **Híbrida en AWS con Amplify** — Frontends en **AWS Amplify Hosting (Next.js 15 `WEB_COMPUTE` + Monorepo Turborepo)** aprovisionados con **AWS CDK**, y Backend + Base de Datos PostgreSQL en **Amazon EC2 con Docker Compose**, respaldados por **Amazon S3**.

---

## 1. Resumen Ejecutivo y Alcance

El objetivo de esta iniciativa es reemplazar por completo el uso de **Cloudflare Pages, Cloudflare R2, Vercel y Supabase** por una arquitectura 100% sobre **Amazon Web Services (AWS)**, manteniendo intactos los guardrails Zero-Trust del IDP.

### Decisiones Arquitectónicas Clave Confirmadas

1. **Frontends del Monorepo (`apps/external-community-web`, `apps/internal-board-portal` y futuras apps):**
   - Se alojarán en **AWS Amplify Hosting** en modo `WEB_COMPUTE` (soporte oficial gestionado por AWS para **Next.js 15 App Router, SSR, ISR y Middleware** sobre CloudFront y compute serverless interno de Amplify).
   - Configuración nativa de monorepo mediante `amplify.yml` y la variable `AMPLIFY_MONOREPO_APP_ROOT` por cada aplicación, con despliegues diferenciales (`AMPLIFY_DIFF_DEPLOY`) y **Preview URLs automáticas por Pull Request** (equivalente directo a Vercel/Cloudflare Pages dentro de AWS).
   - Aprovisionamiento declarativo de las aplicaciones Amplify, ramas y dominios mediante **AWS CDK (TypeScript)**.
2. **Backend API (`dsc-web-backend`, repositorio separado) y Base de Datos PostgreSQL:**
   - Operarán dentro de tu instancia **Amazon EC2 actual**, orquestados mediante **Docker + Docker Compose**.
   - El motor PostgreSQL permanecerá aislado en red privada (`127.0.0.1:5432` / red interna Docker), sin exposición pública a Internet, con respaldos diarios automatizados hacia **Amazon S3**.
3. **Almacenamiento de Objetos / Multimedia (Reemplazo de Cloudflare R2):**
   - Se migrará a un bucket **Amazon S3** privado distribuido globalmente por **Amazon CloudFront con Origin Access Control (OAC)**.
4. **Alcance de la Migración de Datos Existentes:**
   - Se migrarán **únicamente los datos e imágenes correspondientes a los módulos de la página web pública (`external-community-web`) y del panel interno (`internal-board-portal`)**, excluyendo tablas o proyectos ajenos a estos dos sistemas.

---

## 2. Mapa de Reemplazo Tecnológico (Estado Actual vs. Estado Objetivo en AWS)


| Capa del Sistema                         | Tecnología / Proveedor Actual                                                | Tecnología Objetivo en AWS                                                           | Impacto en el Monorepo y Backend                                                                 |
| :---------------------------------------- | :---------------------------------------------------------------------------- | :------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------ |
| **Hosting Frontend (`apps/*`)**          | Cloudflare Pages (`wrangler`) + Vercel (`vercel --prebuilt`)                 | **AWS Amplify Hosting (`WEB_COMPUTE`)** aprovisionado con **AWS CDK**                | Nuevo `amplify.yml` raíz, `.github/workflows/ci-selective-deploy.yml` y carpeta `infra/` (CDK)   |
| **Previews por Pull Request**            | Previews de Vercel / Cloudflare Pages                                        | **AWS Amplify PR Previews** (`*.amplifyapp.com`)                                     | Automático por rama/PR para las apps afectadas en `apps/*`                                       |
| **Servidor Backend (`dsc-web-backend`)** | Hosting externo (`NEXT_PUBLIC_API_URL`)                                      | **Amazon EC2 + Docker Compose** + Reverse Proxy TLS (**Caddy**)                      | `packages/api-client/src/client.ts`, variable `NEXT_PUBLIC_API_URL`, `docker-compose.prod.yml`   |
| **Base de Datos Relacional**             | Supabase PostgreSQL (`pooler.supabase.com`)                                  | **PostgreSQL 16 en EC2** (Red interna Docker / `localhost:5432`)                     | `DATABASE_URL` y `DIRECT_URL` locales en el EC2 + túnel seguro AWS SSM para administración       |
| **Respaldos de Base de Datos**           | Snapshots de Supabase                                                        | **Cron Docker `pg_dump` comprimido** $\rightarrow$ **Amazon S3** (Lifecycle 30 días) | Bucket S3 `idp-postgres-backups-<stage>` gestionado por AWS CDK                                  |
| **Almacenamiento Multimedia**            | Cloudflare R2 (`*.r2.dev`)                                                   | **Amazon S3 + CloudFront OAC** (`media.tudominio.org`)                               | `packages/security/headers.mjs` (directiva `img-src`), SDK S3 en backend usando IAM Role del EC2 |
| **CI/CD y Despliegue Continuo**          | GitHub Actions con tokens estáticos (`VERCEL_TOKEN`, `CLOUDFLARE_API_TOKEN`) | **GitHub Actions + AWS IAM OIDC** + **AWS Amplify Hosting** + **AWS SSM / ECR**      | Cero credenciales AWS de larga duración almacenadas en GitHub Secrets                            |


---

## 3. Arquitectura Detallada en AWS (Amplify + EC2 Docker + S3)

```text
                                     USUARIOS Y NAVEGADORES
                                               │
                 ┌─────────────────────────────┼─────────────────────────────┐
                 │ (HTTPS / TLS 1.3)           │ (HTTPS / TLS 1.3)           │ (HTTPS / TLS 1.3)
                 ▼                             ▼                             ▼
       [dscuni.com]               [panel.dscuni.com]             [api.dscuni.com]
                 │                             │                             │
  ╔══════════════╪═════════════════════════════╪═════════════════════════════╪══════════════╗
  ║ AWS CLOUD    │                             │                             │              ║
  ║              ▼                             ▼                             │              ║
  ║   ┌───────────────────────────────────────────────────┐                  │              ║
  ║   │        AWS AMPLIFY HOSTING (WEB_COMPUTE)          │                  │              ║
  ║   │  • Monorepo Turborepo (amplify.yml)               │                  │              ║
  ║   │  • CDN CloudFront Gestionado + Compute SSR        │                  │              ║
  ║   │                                                   │                  │              ║
  ║   │  ┌──────────────────────┐ ┌─────────────────────┐ │   ┌──────────────┴───────────┐  ║
  ║   │  │ Amplify App #1:      │ │ Amplify App #2:     │ │   │ CloudFront + S3 Media    │  ║
  ║   │  │ external-community   │ │ internal-board      │ │   │    (media.dscuni.com)    │  ║
  ║   │  │ (APP_ROOT=apps/ext…) │ │ (APP_ROOT=apps/int…)│ │   │ Reemplazo Cloudflare R2  │  ║
  ║   │  └──────────┬───────────┘ └──────────┬──────────┘ │   └──────────────▲───────────┘  ║
  ║   └─────────────┼────────────────────────┼────────────┘                  │              ║
  ║                 └────────────┬───────────┘                               │ (S3 Put /    ║
  ║                              │ (Fetch API / Auth / SSR)                  │  IAM Role)   ║
  ║                              ▼                                           │              ║
  ║   ┌──────────────────────────────────────────────────────────────────────┴──────────┐   ║
  ║   │ INSTANCIA AMAZON EC2 (Security Group: Solo Puertos 80 y 443 Públicos)           │   ║
  ║   │   Rol IAM Adjunto: IdpEc2BackendRole (SSM + S3 Media + S3 Backups + ECR Pull)   │   ║
  ║   │                                                                                 │   ║
  ║   │   ┌─────────────────────────────────────────────────────────────────────────┐   │   ║
  ║   │   │ Red Interna Docker Compose (docker-compose.prod.yml)                    │   │   ║
  ║   │   │                                                                         │   │   ║
  ║   │   │  [Caddy Reverse Proxy :443] ───► [dsc-web-backend (Node 22) :4000]      │   │   ║
  ║   │   │                                                 │                       │   │   ║
  ║   │   │                                                 ▼                       │   │   ║
  ║   │   │  [Backup Sidecar (pg_dump)] ◄─── [PostgreSQL 16 (127.0.0.1:5432)]       │   │   ║
  ║   │   └──────────┬──────────────────────────────────────────────────────────────┘   │   ║
  ║   └──────────────┼──────────────────────────────────────────────────────────────────┘   ║
  ║                  │ (Cada 24h a las 03:00 AM: pg_dump.sql.gz cifrado)                    ║
  ║                  ▼                                                                      ║
  ║         ┌──────────────────────┐                                                        ║
  ║         │ S3 Bucket            │                                                        ║
  ║         │ idp-postgres-backups │ (Lifecycle: Expiración automática a los 30 días)       ║
  ║         └──────────────────────┘                                                        ║
  ╚═════════════════════════════════════════════════════════════════════════════════════════╝
```

---

## 4. Estimación de Consumo y Costos Promedio Mensuales en AWS (con Amplify)

### 4.1 Supuestos de Consumo Mensual de las Aplicaciones

Se proyectan dos escenarios de operación para **`external-community-web` + `internal-board-portal` + `dsc-web-backend`**:

1. **Escenario Base (Operación Regular de la Comunidad):**
   - **Web Pública (`external-community-web` en Amplify):** \~15,000 vistas de página/mes (\~15 GB de transferencia servida y \~25,000 peticiones SSR).
   - **Panel Interno (`internal-board-portal` en Amplify):** \~40 usuarios activos entre directiva, líderes y voluntarios (\~3 GB de transferencia servida y \~35,000 peticiones SSR/API).
   - **Despliegues en Amplify (Build &amp; Deploy):** \~20 despliegues al mes (\~2.5 minutos por build con caché de Turborepo = \~50 minutos de build/mes).
   - **Almacenamiento Multimedia (S3 Media + CloudFront):** \~5 GB de fotos de miembros, portadas de eventos y galerías de proyectos; \~25 GB/mes de transferencia por CloudFront.
   - **Base de Datos y Backups (S3 Backups):** Base de datos PostgreSQL de \~1 GB en el EC2; 30 respaldos comprimidos diarios (\~1.5 GB totales en S3).
2. **Escenario Pico (Temporada de Convocatorias Masivas / Eventos Anuales):**
   - **Web Pública + Panel en Amplify:** \~100,000 vistas de página/mes (\~45 GB de transferencia servida en Amplify, \~300,000 peticiones SSR y \~40 builds al mes = \~100 minutos de build).
   - **Almacenamiento Multimedia:** \~20 GB en S3 y \~100 GB de salida por CloudFront.

---

### 4.2 Dimensionamiento y Estimación Detallada de la Instancia Amazon EC2

Al delegar los frontends (`apps/*`) a **AWS Amplify Hosting**, la instancia EC2 queda dedicada exclusivamente a la capa de **Backend API + PostgreSQL + Reverse Proxy**, reduciendo drásticamente su consumo de memoria y CPU.

#### A. Consumo de Recursos Internos en el EC2 (Docker Compose + Sistema Operativo)

| Componente en el EC2 | Uso de Memoria RAM (Base / Pico) | Uso de CPU Promedio | Uso de Disco (`EBS gp3`) |
| :--- | :--- | :--- | :--- |
| **SO (Ubuntu 24.04 / AL2023) + Docker Engine + AWS SSM Agent** | ~200 MB – 250 MB | < 2% vCPU | ~3.5 GB (Sistema base) |
| **Contenedor `postgres:16-alpine`** *(Ajustado: `shared_buffers=256MB`)* | ~280 MB – 480 MB | 3% – 15% vCPU | ~1.5 GB – 4.0 GB (Tablas + Índices + WAL) |
| **Contenedor `dsc-web-backend`** *(Node.js 22 Alpine + Prisma)* | ~130 MB – 220 MB | 2% – 12% vCPU | ~450 MB (Imagen Docker + logs rotados) |
| **Contenedor `caddy:2-alpine`** *(Reverse Proxy TLS 1.3)* | ~30 MB – 50 MB | < 1% vCPU | ~120 MB (Imagen + certificados SSL) |
| **Contenedor `db-backup-cron`** *(Sidecar `pg_dump` + AWS CLI)* | ~15 MB (90 MB durante 15s a las 03:00 AM) | < 1% vCPU | ~200 MB (Buffer temporal de dump) |
| **TOTAL CONSUMIDO EN EL EC2** | **~655 MB (Base) / ~1.09 GB (Pico)** | **~8% – 28% vCPU** | **~5.8 GB – 8.3 GB ocupados** *(Se recomienda volumen de **20 GB a 30 GB**)* |

#### B. Costo Mensual Desglosado del EC2 según Tipo de Instancia (Región `us-east-1`, 730 horas/mes)

> **Nota sobre Cargos Fijos de EC2 en AWS:** Desde 2024, toda instancia EC2 con IP pública en AWS se compone de **4 rubros**:
> 1. **Cómputo de la Instancia (`vCPU + RAM`)**.
> 2. **Dirección IPv4 Pública ($0.005 USD/hora = $3.65 USD/mes)** *(incluso dentro del Free Tier tras los 12 meses iniciales)*.
> 3. **Disco EBS `gp3` ($0.08 USD/GB-mes):** 20 GB = **$1.60 USD/mes** (incluye 3,000 IOPS y 125 MB/s gratis).
> 4. **Transferencia de Red Saliente del EC2:** **Primeros 100 GB/mes GRATIS para siempre** *(las respuestas JSON del backend consumen ~4 a 15 GB/mes = **$0.00 USD**)*.

| Tipo de Instancia EC2 | Especificaciones | ¿Soporta la Carga? | Cómputo On-Demand (730h) | Cómputo con Savings Plan (1 año) | Disco EBS `gp3` (20 GB) | IPv4 Pública (730h) | **Total Mensual EC2 (On-Demand)** | **Total Mensual EC2 (Savings Plan / 1er Año Free Tier)** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`t4g.micro` (ARM Graviton2)** o **`t3.micro` (x86)** | 2 vCPU, **1 GB RAM** | **Justo** *(Requiere 1.5 GB de Swap en disco para picos)* | $6.13 (`t4g`) / $7.59 (`t3`) | $4.01 (`t4g`) / $4.96 (`t3`) | $1.60 USD | $3.65 USD | **$11.38 – $12.84 USD/mes** | **$9.26 – $10.21 USD/mes** *(Año 1 Free Tier: **$0.00 – $3.65**)* |
| **`t4g.small` (ARM Graviton2)** *(Recomendada Precio/Rendimiento)* | 2 vCPU, **2 GB RAM** | **Óptimo** *(~1 GB de margen libre de RAM para picos)* | $12.26 USD | $8.03 USD | $1.60 USD | $3.65 USD | **$17.51 USD/mes** | **$13.28 USD/mes** |
| **`t3.small` (x86 Intel/AMD)** *(Estándar x86 más común)* | 2 vCPU, **2 GB RAM** | **Óptimo** *(~1 GB de margen libre de RAM para picos)* | $15.18 USD | $9.93 USD | $1.60 USD | $3.65 USD | **$20.43 USD/mes** | **$15.18 USD/mes** |
| **`t3.medium` / `t4g.medium`** | 2 vCPU, **4 GB RAM** | **Holgado** *(Para >300k visitas/mes o múltiples backends)* | $24.53 (`t4g`) / $30.37 (`t3`) | $16.06 (`t4g`) / $19.86 (`t3`) | $2.40 USD (30 GB) | $3.65 USD | **$30.58 – $36.42 USD/mes** | **$22.11 – $25.91 USD/mes** |

---

### 4.3 Desglose de Costos Mensuales Consolidados de Toda la Arquitectura en AWS (Amplify + EC2 + S3)

Tomando como referencia una instancia **`t4g.small` / `t3.small` (2 vCPU, 2 GB RAM, 20 GB EBS gp3 + IPv4 Pública)** junto con **AWS Amplify Hosting** y **Amazon S3**:

| Servicio de AWS | Uso en la Arquitectura | Capa Gratuita de AWS Aplicable | Costo Mensual Escenario Base *(Tras 12 meses Free Tier)* | Costo Mensual Escenario Pico *(Tras 12 meses Free Tier)* |
| :--- | :--- | :--- | :--- | :--- |
| **1. Amazon EC2 — Cómputo (`t4g.small` / `t3.small`)** | Ejecuta Docker Compose (`dsc-web-backend` + `PostgreSQL 16` + `Caddy` + `Backup Cron`) | 750h/mes gratis en `t3.micro`/`t4g.micro` el 1er año | **$12.26 – $15.18 USD** *(o **$8.03 – $9.93** con Savings Plan)* | **$12.26 – $15.18 USD** |
| **2. Amazon EC2 — Disco EBS `gp3` (20 GB)** | Sistema operativo, contenedores Docker y datos de PostgreSQL | 30 GB de EBS gratis los primeros 12 meses | **$1.60 USD** *(Año 1: $0.00)* | **$1.60 USD** *(Año 1: $0.00)* |
| **3. Amazon EC2 — Dirección IPv4 Pública Estática** | IP pública para recibir tráfico HTTPS en Caddy (`api.tudominio.org`) | 750h/mes de IPv4 en uso gratis los primeros 12 meses | **$3.65 USD** *(Año 1: $0.00)* | **$3.65 USD** *(Año 1: $0.00)* |
| **4. Amazon EC2 — Transferencia de Datos Saliente** | Respuestas JSON de la API (~5 GB en Base / ~20 GB en Pico) | **100 GB/mes GRATIS para siempre** hacia Internet | **$0.00 USD** | **$0.00 USD** *(20 GB < 100 GB gratis)* |
| **5. AWS Amplify Hosting (Build & Deploy)** | Compilación de las apps afectadas del monorepo (~50 a 100 min/mes) | **1,000 min/mes GRATIS** los primeros 12 meses; luego $0.01 USD/min | **$0.50 USD** *(Año 1: $0.00)* | **$1.00 USD** *(Año 1: $0.00)* |
| **6. AWS Amplify Hosting (Almacenamiento + CDN)** | Hosting de artefactos Next.js (~1 GB) + transferencia (~18 GB en Base / ~45 GB en Pico) | **5 GB storage y 15 GB servidos/mes GRATIS** por 12 meses; luego $0.023/GB stored y $0.15/GB servido | **~$2.72 USD** *(Año 1: ~$0.45)* | **~$6.77 USD** *(Año 1: ~$4.50)* |
| **7. AWS Amplify Hosting (Next.js SSR Compute)** | Ejecución SSR de Next.js 15 (~60k req en Base / ~300k req en Pico) | **500,000 req SSR y 100 GB-hr GRATIS** por 12 meses; luego $0.30/1M req + $0.20/GB-hr | **~$0.15 USD** *(Año 1: $0.00)* | **~$0.65 USD** *(Año 1: $0.00)* |
| **8. Amazon S3 + CloudFront (Media R2 Replacement)** | 5–20 GB de imágenes + 25–100 GB servidos por CloudFront | **CloudFront: 1 TB/mes GRATIS para siempre**; S3: $0.023 USD/GB-mes | **~$0.12 USD** | **~$0.46 USD** |
| **9. Amazon S3 (Bucket de Backups Postgres)** | 30 dumps diarios comprimidos de PostgreSQL (~1.5 a 5 GB con expiración a 30 días) | $0.023 USD por GB/mes | **~$0.05 USD** | **~$0.12 USD** |
| **10. Amazon ECR (Registro Docker Backend)** | Almacenamiento de imágenes Docker de `dsc-web-backend` (~1.5 GB) | 500 MB gratis 1er año; $0.10 USD/GB-mes | **~$0.10 USD** | **~$0.15 USD** |
| **11. AWS SSM + IAM OIDC + ACM (Certificados SSL)** | Despliegue remoto sin SSH, Parameter Store estándar y SSL en Amplify/CloudFront | **100% Gratuito** | **$0.00 USD** | **$0.00 USD** |
| **12. Amazon Route 53 (Opcional si mueves DNS a AWS)** | 1 Hosted Zone para `tudominio.org` *(Si mantienes tu DNS actual, cuesta $0)* | $0.50 USD por zona alojada + consultas | **$0.00 – $0.55 USD** | **$0.00 – $0.60 USD** |
| **SUBTOTAL EC2 (Cómputo + EBS + IPv4 + Red)** | **Servidor Backend + PostgreSQL 16 (`2 GB RAM`)** | — | **$17.51 – $20.43 USD/mes** *(o **$11.38/mes** en `micro` / **$13.28/mes** con Savings Plan)* | **$17.51 – $20.43 USD/mes** |
| **SUBTOTAL SERVICIOS ADICIONALES (Amplify + S3 + CloudFront + ECR)** | **Frontends + CDN Multimedia + Backups + Registro Docker** | — | **Año 1: ~$0.72 USD/mes**<br>**Año 2+: ~$3.64 USD/mes** | **Año 1: ~$5.23 USD/mes**<br>**Año 2+: ~$9.15 USD/mes** |
| **TOTAL MENSUAL CONSOLIDADO AWS** | **Toda la plataforma (EC2 + Amplify + Postgres + S3)** | — | **• Con EC2 `micro` (1GB): ~$15.02 – $16.48 USD/mes**<br>**• Con EC2 `small` (2GB, Savings Plan): ~$16.92 – $18.82 USD/mes**<br>**• Con EC2 `small` (2GB, On-Demand): ~$21.15 – $24.07 USD/mes** | **• Con EC2 `small` (Savings Plan): ~$22.43 – $24.33 USD/mes**<br>**• Con EC2 `small` (On-Demand): ~$26.66 – $29.58 USD/mes** |

> **Truco de Optimización de Costos en EC2 y Amplify:**
> 1. **Ahorrar los $3.65 USD/mes de la IPv4 Pública del EC2 (Opcional):** Si colocas delante de tu EC2 la distribución gratuita de **Amazon CloudFront** (o conectas mediante VPC Origin) y usas solo IPv6 o túnel privado para administración por **AWS SSM Session Manager**, puedes prescindir de Elastic IP pagada.
> 2. **Ahorrar un 34% en el EC2 con 1 clic:** Si ya sabes que mantendrás el EC2 encendido todo el año, activar un **AWS Compute Savings Plan de 1 año (Sin pago inicial / No Upfront)** baja una `t4g.small` de $12.26 a **$8.03 USD/mes**.

---

### 4.4 Comparativa de Arquitecturas en AWS


| Opción de Arquitectura                                     | Descripción                                                                                  | Costo Incremental Mensual                                | Ventajas Clave                                                                                                                                                                | Desventajas                                                                                         |
| :---------------------------------------------------------- | :-------------------------------------------------------------------------------------------- | :-------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------- |
| **Opción 1: Todo dentro del EC2**                          | Frontends Next.js + Backend + Postgres en el mismo EC2                                       | +$0.20 USD/mes (o +$15/mes si amplías RAM)               | Todo en una sola máquina                                                                                                                                                      | Riesgo de caída por falta de RAM (OOM) en el EC2 al correr múltiples apps Next.js junto a Postgres. |
| **Opción 2: Híbrida AWS Amplify + EC2 Docker (ELEGIDA)**   | **Frontends en AWS Amplify (`WEB_COMPUTE` Monorepo) + Backend y Postgres en EC2 con Docker** | **+**$0.72 USD/mes (Año 1) / +$**3.64 USD/mes (Año 2+)** | **Experiencia idéntica a Vercel dentro de AWS**: Previews automáticas por PR, soporte oficial Next.js 15 + Turborepo, rollback en 1 clic y EC2 dedicado 100% al backend y BD. | Ligero costo por GB transferido después del primer año ($0.15/GB).                                  |
| **Opción 3: Amplify + App Runner + RDS Postgres**          | Frontends en Amplify, Backend en App Runner y BD en RDS (`db.t4g.micro`)                     | +$18.00 a$25.00 USD/mes (tras Free Tier)                 | Cero administración de EC2                                                                                                                                                    | Pagas doble cómputo si ya tienes un EC2 contratado.                                                 |
| **Opción 4: Amplify + ECS Fargate + Aurora Serverless v2** | Todo en servicios serverless gestionados                                                     | +$50.00 a$80.00 USD/mes                                  | Escalabilidad empresarial Multi-AZ                                                                                                                                            | Costo base elevado por el mínimo de 0.5 ACU de Aurora Serverless v2 (\~$43/mes).                    |


---

## 5. Requerimientos Técnicos, Credenciales y Accesos Necesarios

### 5.1 Herramientas CLI en tu Máquina Local

1. **AWS CLI v2 (`aws --version`):** Autenticada mediante `aws configure` o `aws sso login`.
2. **AWS Session Manager Plugin (`session-manager-plugin`):** Para abrir el túnel seguro hacia el puerto `5432` del EC2 sin exponer PostgreSQL a Internet.
3. **GitHub CLI (`gh auth status`):** Para configurar variables/secretos del repositorio y conectar el repositorio con AWS Amplify.
4. **Cliente PostgreSQL local (`pg_dump` y `psql` v16) o Docker Desktop:** Para ejecutar la migración selectiva de tablas desde Supabase hacia el EC2.

### 5.2 Permisos IAM y Credenciales Necesarias

1. **Para desplegar la Infraestructura Inicial con AWS CDK (desde tu terminal):**
   - Sesión de AWS CLI con permisos para `cloudformation:*`, `amplify:*`, `s3:*`, `cloudfront:*`, `ecr:*`, `iam:*` y `ssm:*`.
2. **Para conectar AWS Amplify con tu repositorio de GitHub:**
   - **GitHub App de AWS Amplify** autorizada sobre el repositorio `internal-dev-student-platform` (o un Fine-Grained Personal Access Token guardado en AWS Secrets Manager sólo para el vínculo inicial del webhook de Amplify).
3. **Rol IAM de Servicio para AWS Amplify (`IdpAmplifyBuildRole`):**
   - Creado automáticamente por nuestro stack de AWS CDK para que Amplify pueda compilar y desplegar las aplicaciones Next.js SSR.
4. **Proveedor OIDC de GitHub Actions (`GitHubActionsIdpDeployRole`):**
   - Permite a GitHub Actions ejecutar validaciones, sincronizar infraestructura CDK, subir imágenes Docker del backend a **Amazon ECR** y disparar despliegues por **AWS SSM** en el EC2 sin usar `AWS_ACCESS_KEY_ID` estáticas.
5. **IAM Instance Profile para tu EC2 (`IdpEc2BackendRole`):**
   - Adjunto a tu instancia EC2 con:
     - `AmazonSSMManagedInstanceCore` (despliegue y túneles de base de datos sin puerto SSH 22).
     - `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject` sobre el bucket `idp-community-media-*`.
     - `s3:PutObject`, `s3:ListBucket` sobre el bucket `idp-postgres-backups-*`.
     - Permisos de lectura sobre **Amazon ECR** para descargar las imágenes de `dsc-web-backend`.

### 5.3 Variables de Entorno a Configurar

#### A. En cada Aplicación dentro de AWS Amplify (Inyectadas automáticamente vía AWS CDK)


| Variable en Amplify         | Valor para `external-community-web` | Valor para `internal-board-portal` | Propósito                                                                                               |
| :--------------------------- | :----------------------------------- | :---------------------------------- | :------------------------------------------------------------------------------------------------------- |
| `AMPLIFY_MONOREPO_APP_ROOT` | `apps/external-community-web`       | `apps/internal-board-portal`       | Indica a Amplify cuál app del monorepo compilar y desplegar                                             |
| `AMPLIFY_DIFF_DEPLOY`       | `true`                              | `true`                             | Cancela automáticamente el build en Amplify si un commit no tocó archivos de esa app ni de `packages/*` |
| `NEXT_PUBLIC_API_URL`       | `https://api.tudominio.org/api/v1`  | `https://api.tudominio.org/api/v1` | Endpoint del backend corriendo en tu EC2                                                                |
| `NEXT_PUBLIC_MEDIA_URL`     | `https://media.tudominio.org`       | `https://media.tudominio.org`      | Dominio CloudFront del bucket S3 de media                                                               |


#### B. En el Servidor EC2 (`dsc-web-backend/.env.production` o AWS SSM Parameter Store)


| Variable             | Descripción                                                                                                                                                       |
| :-------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`           | `production`                                                                                                                                                      |
| `PORT`               | `4000`                                                                                                                                                            |
| `DATABASE_URL`       | `postgresql://<db_user>:<db_pass>@postgres:5432/dsc_idp_prod?schema=public` *(o `host.docker.internal:5432` si conservas el Postgres instalado en el SO del EC2)* |
| `DIRECT_URL`         | Igual a `DATABASE_URL`                                                                                                                                            |
| `JWT_ACCESS_SECRET`  | Secreto aleatorio de 64 bytes para Access Tokens en memoria                                                                                                       |
| `JWT_REFRESH_SECRET` | Secreto aleatorio de 64 bytes para Refresh Tokens rotativos                                                                                                       |
| `CORS_ORIGINS`       | `https://tudominio.org,https://panel.tudominio.org,https://*.amplifyapp.com`                                                                                      |
| `AWS_REGION`         | Región del bucket S3 de media (ej. `us-east-1`)                                                                                                                   |
| `S3_MEDIA_BUCKET`    | `idp-community-media-prod` *(Autenticado vía IAM Role de la instancia EC2, sin Access Keys)*                                                                      |
| `MEDIA_PUBLIC_URL`   | `https://media.tudominio.org` (o URL de CloudFront)                                                                                                               |


---

## 6. Diseño de los Componentes de Migración (Amplify + CDK + Docker)

### 6.1 Especificación de Build Monorepo para AWS Amplify (`amplify.yml` en la raíz)

Se creará el archivo `amplify.yml` en la raíz del monorepo, el cual ejecuta los guardrails Zero-Trust (`pnpm validate:all`) y utiliza Turborepo para compilar únicamente la aplicación correspondiente a `AMPLIFY_MONOREPO_APP_ROOT`:

```yaml
version: 1
applications:
  - appRoot: apps/external-community-web
    frontend:
      phases:
        preBuild:
          commands:
            - cd ../..
            - corepack enable
            - corepack prepare pnpm@11.24.0 --activate
            - pnpm install --frozen-lockfile
            - pnpm validate:all
        build:
          commands:
            - pnpm turbo run build --filter=@apps/external-community-web
            - cd apps/external-community-web
      artifacts:
        baseDirectory: .next
        files:
          - '**/*'
      cache:
        paths:
          - ../../node_modules/**/*
          - ../../.turbo/**/*
          - .next/cache/**/*

  - appRoot: apps/internal-board-portal
    frontend:
      phases:
        preBuild:
          commands:
            - cd ../..
            - corepack enable
            - corepack prepare pnpm@11.24.0 --activate
            - pnpm install --frozen-lockfile
            - pnpm validate:all
        build:
          commands:
            - pnpm turbo run build --filter=@apps/internal-board-portal
            - cd apps/internal-board-portal
      artifacts:
        baseDirectory: .next
        files:
          - '**/*'
      cache:
        paths:
          - ../../node_modules/**/*
          - ../../.turbo/**/*
          - .next/cache/**/*
```

*(Además, actualizaremos el generador `tooling/generators/create-app.mjs` para que cuando crees una nueva app con `pnpm create:app`, su bloque se registre automáticamente en `amplify.yml` y en el stack de AWS CDK).*

### 6.2 Estructura de Infraestructura como Código (`infra/` con AWS CDK)

El paquete `infra/` en TypeScript definirá de forma reproducible todos los recursos en AWS:

```text
internal-dev-student-platform/
├── amplify.yml                      # Configuración multi-app de AWS Amplify Hosting + Turborepo
├── infra/
│   ├── package.json                 # @repo/infra (aws-cdk-lib, constructs)
│   ├── cdk.json                     # Configuración de AWS CDK
│   ├── tsconfig.json
│   ├── bin/
│   │   └── idp-aws.ts               # Punto de entrada de los Stacks CDK
│   └── lib/
│       ├── storage-security-stack.ts # Buckets S3 (Media + Backups), CloudFront OAC, ECR, Roles IAM OIDC y EC2
│       └── amplify-monorepo-stack.ts # Crea las Amplify Apps (WEB_COMPUTE), ramas, variables y dominios para cada app en apps/*
└── tooling/
    └── aws/
        ├── migrate-selective-db.mjs # Script de migración de tablas Web Pública + Panel Interno vía túnel SSM
        └── sync-r2-to-s3.mjs        # Script de traspaso de imágenes R2 -> S3 y actualización de URLs
```

### 6.3 Orquestación Docker Compose en la Instancia EC2 (`dsc-web-backend`)

Dentro de tu instancia EC2, el archivo `docker-compose.prod.yml` administrará:

1. **`caddy` (Reverse Proxy con HTTPS automático):**
   - Expone los puertos `80` y `443`, gestiona certificados Let's Encrypt para `api.tudominio.org` y redirige a `backend-api:4000`.
2. **`backend-api` (`dsc-web-backend`):**
   - Contenedor Node.js 22 Alpine descargado desde **Amazon ECR**, con reinicio automático (`restart: unless-stopped`) y healthcheck activo.
3. **`postgres` (Conexión al PostgreSQL del EC2):**
   - Soporta tanto conectarse al PostgreSQL que ya tienes instalado en el EC2 mediante el gateway interno de Docker (`172.17.0.1:5432`) como encapsularlo en un contenedor `postgres:16-alpine` con volumen persistente.
4. **`db-backup-cron`:**
   - Contenedor ligero que ejecuta todas las noches `pg_dump -Fc` y sube el respaldo comprimido a `s3://idp-postgres-backups-prod/daily/`.

---

## 7. Plan de Migración Selectiva de Datos (Solo Web Pública y Panel Interno)

Para migrar **exclusivamente los datos de la página web pública (`external-community-web`) y del panel interno (`internal-board-portal`)** hacia el PostgreSQL de tu EC2 sin exponer el puerto `5432` a Internet:

### Paso 1: Apertura de Túnel Seguro hacia el EC2 con AWS SSM

Se mapea el puerto `5432` interno del EC2 al puerto local `15432` de tu máquina mediante AWS Systems Manager:

```bash
aws ssm start-session \
  --target <EC2_INSTANCE_ID> \
  --document-name AWS-StartPortForwardingSession \
  --parameters '{"portNumber":["5432"],"localPortNumber":["15432"]}'
```

### Paso 2: Aplicación del Esquema Prisma en el PostgreSQL del EC2

Con el túnel activo en `localhost:15432`, se aplican las migraciones oficiales desde `dsc-web-backend`:

```bash
DATABASE_URL="postgresql://[[ORCA_RICH_MD:58f2edd0c594ce9d73bd5b79bf1f3693:inline-html:%3Cuser%3E]]:[[ORCA_RICH_MD:58f2edd0c594ce9d73bd5b79bf1f3693:inline-html:%3Cpass%3E]]@localhost:15432/dsc_idp_prod" pnpm prisma migrate deploy
```

### Paso 3: Extracción Filtrada por Tablas (`pg_dump` Selectivo)

Se exportan desde la base de datos origen (Supabase) **únicamente las tablas utilizadas por `external-community-web` e `internal-board-portal`**:

- **Identidad, Roles y Organización:** `terms`, `team_units`, `persons`, `app_users`, `memberships`.
- **Eventos y Proyectos de la Web y Panel:** `organizers`, `events`, `technologies`, `projects` (y sus tablas relacionales de tecnologías/integrantes).
- **Operación Institucional y Auditoría:** `site_settings`, `contact_messages`, `audit_logs`.

```bash
pg_dump "$OLD_DATABASE_URL" \
  --data-only \
  --no-owner \
  --no-acl \
  --disable-triggers \
  -t public.terms \
  -t public.team_units \
  -t public.persons \
  -t public.app_users \
  -t public.memberships \
  -t public.organizers \
  -t public.events \
  -t public.technologies \
  -t public.projects \
  -t public.site_settings \
  -t public.contact_messages \
  -t public.audit_logs \
  -f ./selective_web_and_panel_data.sql
```

### Paso 4: Carga Transaccional y Verificación de Integridad en EC2

- Se importa `selective_web_and_panel_data.sql` dentro de una única transacción (`psql --single-transaction`) en `localhost:15432`.
- El script compara automáticamente el `COUNT(*)` de cada una de las tablas migradas entre el origen y el PostgreSQL del EC2 para confirmar `0` pérdida de registros.

### Paso 5: Traspaso de Archivos Multimedia (Cloudflare R2 $\rightarrow$ Amazon S3)

- El script `tooling/aws/sync-r2-to-s3.mjs` copia únicamente los archivos multimedia asociados a `persons`, `events` y `projects` hacia el bucket `s3://idp-community-media-prod`.
- Actualiza las columnas de URLs en el PostgreSQL del EC2 para apuntar al nuevo dominio de CloudFront (`https://media.tudominio.org` o `https://[[ORCA_RICH_MD:58f2edd0c594ce9d73bd5b79bf1f3693:inline-html:%3Cdist%3E]].cloudfront.net`).

---

## 8. Automatización CI/CD para Futuras Actualizaciones

### 8.1 Flujo para el Monorepo Frontend (`internal-dev-student-platform`)

Combinaremos **GitHub Actions (como guardrail de calidad y seguridad)** con **AWS Amplify Hosting (para el despliegue y Previews)**:

1. **En cada Pull Request (`.github/workflows/ci-selective-deploy.yml`):**
   - GitHub Actions ejecuta `pnpm validate:pr-scope`, `pnpm validate:all`, `pnpm typecheck` y verifica qué aplicaciones cambiaron con Turborepo.
   - En paralelo, **AWS Amplify** detecta qué `AMPLIFY_MONOREPO_APP_ROOT` tuvo cambios y levanta una **Preview URL temporal** (`https://pr-XX.[[ORCA_RICH_MD:58f2edd0c594ce9d73bd5b79bf1f3693:inline-html:%3Capp-id%3E]].amplifyapp.com`) únicamente para la app afectada.
2. **En cada Merge / Push a `main`:**
   - **AWS Amplify** ejecuta el build de `amplify.yml` con caché de Turborepo y despliega sin tiempo de caída en producción únicamente la app afectada (`external-community-web` y/o `internal-board-portal`).
   - Si se agregó una nueva aplicación con `pnpm create:app`, el job de GitHub Actions sincroniza automáticamente `pnpm --filter @repo/infra cdk deploy` vía OIDC para registrar la nueva Amplify App en AWS sin entrar a la consola web.

### 8.2 Flujo para el Repositorio Backend (`dsc-web-backend/.github/workflows/deploy-ec2.yml`)

En cada push a `main` del repositorio `dsc-web-backend`:

1. **Validación y Build Docker:** Compila la imagen de producción y la sube a **Amazon ECR** autenticándose con AWS OIDC.
2. **Despliegue Automatizado vía AWS SSM (`aws ssm send-command`):**
   - Ejecuta en tu instancia EC2:
   1. Snapshot preventivo `pg_dump` hacia `s3://idp-postgres-backups-prod/pre-deploy/`.
   2. `docker compose pull backend-api`.
   3. `docker compose run --rm backend-api npx prisma migrate deploy`.
   4. `docker compose up -d backend-api` y verificación de salud en `/api/v1/health`.

---

## 9. Ajustes de Seguridad Zero-Trust en el IDP (`@repo/security`)

1. **Content Security Policy (`packages/security/headers.mjs`):**
   - En `img-src`: se autorizará `https://*.cloudfront.net` (y tu subdominio `media.tudominio.org`) en lugar de `https://*.r2.dev`.
   - En `connect-src`: se autorizará el dominio HTTPS del backend en EC2.
2. **Política de Puertos Locales (`4310+`):**
   - Sin cambios en desarrollo local (`pnpm dev`): `external-community-web` sigue en `4310`, `internal-board-portal` en `4320` y futuras apps en `4330+`.
3. **Protección de Alcance de PR (`tooling/validators/validate-pr-scope.mjs`):**
   - Se añadirá `'infra/'` a `PROTECTED_CORE_PREFIXES` y `'amplify.yml'` a `PROTECTED_ROOT_FILES` para que ningún colaborador sin rol de `IDP_MAINTAINERS` pueda alterar la configuración de AWS Amplify o CDK.

---

## 10. Hoja de Ruta de Ejecución (Cuando Autorices Iniciar)


| Fase       | Entregable                                                                                                                         | Acción                                                                                                                                      |
| :---------- | :---------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- |
| **Fase 1** | `amplify.yml` + Paquete `infra/` (AWS CDK con `AmplifyMonorepoStack` y `StorageSecurityStack`) + scripts en `tooling/aws/`         | Dejar codificada toda la infraestructura de Amplify, S3, CloudFront, ECR e IAM OIDC en el monorepo.                                         |
| **Fase 2** | Actualización de `@repo/security/headers`, `validate-pr-scope.mjs`, `create-app.mjs` y `.github/workflows/ci-selective-deploy.yml` | Retirar referencias a Vercel/Cloudflare del pipeline, integrar AWS/Amplify y verificar `pnpm validate:all && pnpm typecheck && pnpm build`. |
| **Fase 3** | Bootstrap de AWS CDK y Orquestación Docker Compose en el EC2                                                                       | Desplegar los stacks CDK en tu cuenta AWS y levantar `dsc-web-backend` + Caddy + cron de backups en el EC2.                                 |
| **Fase 4** | Ejecución de la Migración Selectiva de Datos e Imágenes                                                                            | Ejecutar el script por túnel SSM para migrar las tablas e imágenes de la página web pública y el panel interno hacia el EC2 y S3.           |
| **Fase 5** | Pruebas End-to-End, Corte de Dominios y Desactivación de Servicios Antiguos                                                        | Verificar ambas apps en Amplify contra el backend en EC2, apuntar dominios definitivos y dar de baja Vercel, Cloudflare y Supabase.         |


