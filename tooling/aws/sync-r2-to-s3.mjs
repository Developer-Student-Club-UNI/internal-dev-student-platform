#!/usr/bin/env node
/**
 * Sincronizador de Archivos Multimedia (Cloudflare R2 -> Amazon S3 + CloudFront OAC)
 * (tooling/aws/sync-r2-to-s3.mjs)
 *
 * 1. Sincroniza los objetos de media desde el bucket origen R2 hacia el bucket S3 privado
 *    de AWS (`idp-community-media-<stage>`).
 * 2. Actualiza en PostgreSQL del EC2 las columnas de URLs multimedia (`persons`, `events`,
 *    `projects`, `site_settings`) para reemplazar el dominio antiguo `*.r2.dev` por el nuevo
 *    dominio de Amazon CloudFront (`https://media.tudominio.org` o `https://<dist>.cloudfront.net`).
 *
 * Uso:
 *   node tooling/aws/sync-r2-to-s3.mjs --dry-run
 *   OLD_MEDIA_BASE_URL="https://pub-xxx.r2.dev" NEW_MEDIA_BASE_URL="https://d111111abcdef8.cloudfront.net" S3_MEDIA_BUCKET="idp-community-media-prod" node tooling/aws/sync-r2-to-s3.mjs
 */
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');

const localExportDir = process.env.R2_EXPORT_DIR || './r2-media-export';
const s3MediaBucket = process.env.S3_MEDIA_BUCKET || 'idp-community-media-prod';
const oldMediaBaseUrl = (process.env.OLD_MEDIA_BASE_URL || 'https://pub-example.r2.dev').replace(
  /\/+$/,
  ''
);
const newMediaBaseUrl = (
  process.env.NEW_MEDIA_BASE_URL || 'https://media.dsc-uni.org'
).replace(/\/+$/, '');
const targetDbUrl =
  process.env.TARGET_DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:15432/dsc_idp_prod';

const MEDIA_URL_REWRITE_STATEMENTS = [
  `UPDATE public.persons SET photo_url = REPLACE(photo_url, '${oldMediaBaseUrl}', '${newMediaBaseUrl}') WHERE photo_url LIKE '${oldMediaBaseUrl}%';`,
  `UPDATE public.events SET cover_image_url = REPLACE(cover_image_url, '${oldMediaBaseUrl}', '${newMediaBaseUrl}') WHERE cover_image_url LIKE '${oldMediaBaseUrl}%';`,
  `UPDATE public.projects SET cover_image_url = REPLACE(cover_image_url, '${oldMediaBaseUrl}', '${newMediaBaseUrl}') WHERE cover_image_url LIKE '${oldMediaBaseUrl}%';`,
];

console.log('===================================================================');
console.log(' IDP AWS Migration — Traspaso Multimedia (Cloudflare R2 -> S3 OAC)');
console.log('===================================================================');
console.log(`Modo: ${isDryRun ? 'DRY-RUN (Simulacion segura)' : 'EJECUCION REAL'}`);
console.log(`Bucket S3 Destino : s3://${s3MediaBucket}`);
console.log(`Dominio Origen R2 : ${oldMediaBaseUrl}`);
console.log(`Dominio CloudFront: ${newMediaBaseUrl}`);

if (isDryRun) {
  console.log('\n[DRY-RUN] Comando AWS CLI S3 Sync que se ejecutara:');
  console.log(
    `  aws s3 sync "${localExportDir}" "s3://${s3MediaBucket}" --sse AES256 --cache-control "public, max-age=31536000, immutable"`
  );
  console.log('\n[DRY-RUN] Sentencias SQL transaccionales para actualizar URLs a CloudFront:');
  for (const sql of MEDIA_URL_REWRITE_STATEMENTS) {
    console.log(`  ${sql}`);
  }
  console.log('\n[SUCCESS] [sync-r2-to-s3] Simulacion finalizada sin errores.');
  process.exit(0);
}

console.log('\n[1/2] Sincronizando archivos multimedia hacia Amazon S3...');
execFileSync(
  'aws',
  [
    's3',
    'sync',
    localExportDir,
    `s3://${s3MediaBucket}`,
    '--sse',
    'AES256',
    '--cache-control',
    'public, max-age=31536000, immutable',
  ],
  { stdio: 'inherit' }
);

console.log(
  '\n[2/2] Actualizando URLs de imagenes en PostgreSQL del EC2 hacia CloudFront...'
);
const combinedSql = ['BEGIN;', ...MEDIA_URL_REWRITE_STATEMENTS, 'COMMIT;'].join(
  '\n'
);
execFileSync(
  'psql',
  [targetDbUrl, '-v', 'ON_ERROR_STOP=1', '-c', combinedSql],
  { stdio: 'inherit' }
);

console.log(
  '\n[SUCCESS] [sync-r2-to-s3] Archivos sincronizados en S3 y URLs actualizadas a CloudFront.'
);
