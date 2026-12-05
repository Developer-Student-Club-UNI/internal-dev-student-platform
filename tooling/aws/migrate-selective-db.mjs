#!/usr/bin/env node
/**
 * Migrador Selectivo de Base de Datos hacia PostgreSQL en Amazon EC2 via Tunel AWS SSM
 * (tooling/aws/migrate-selective-db.mjs)
 *
 * Extrae EXCLUSIVAMENTE las tablas utilizadas por:
 *   - Web Publica (apps/external-community-web)
 *   - Panel Interno de Directiva (apps/internal-board-portal)
 *
 * Uso:
 *   node tooling/aws/migrate-selective-db.mjs --dry-run
 *   OLD_DATABASE_URL="postgresql://..." TARGET_DATABASE_URL="postgresql://...@localhost:15432/dsc_idp_prod" node tooling/aws/migrate-selective-db.mjs
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');

/**
 * Lista cerrada y ordenada topológicamente (por llaves foráneas) de las tablas
 * requeridas por `external-community-web` e `internal-board-portal`.
 */
export const SELECTIVE_WEB_AND_PANEL_TABLES = [
  'public.terms',
  'public.team_units',
  'public.persons',
  'public.app_users',
  'public.memberships',
  'public.organizers',
  'public.events',
  'public.technologies',
  'public.projects',
  'public.site_settings',
  'public.contact_messages',
  'public.audit_logs',
];

const sourceDbUrl = process.env.OLD_DATABASE_URL || '';
const targetDbUrl =
  process.env.TARGET_DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:15432/dsc_idp_prod';
const outputSqlPath = path.resolve(
  process.cwd(),
  'selective_web_and_panel_data.sql'
);

console.log('===================================================================');
console.log(' IDP AWS Migration — Extraccion Selectiva de Tablas (Web + Panel)');
console.log('===================================================================');
console.log(`Modo: ${isDryRun ? 'DRY-RUN (Simulacion segura)' : 'EJECUCION REAL'}`);
console.log(`Tablas incluidas (${SELECTIVE_WEB_AND_PANEL_TABLES.length}):`);
for (const table of SELECTIVE_WEB_AND_PANEL_TABLES) {
  console.log(`  - ${table}`);
}

const tableFlags = SELECTIVE_WEB_AND_PANEL_TABLES.flatMap((t) => ['-t', t]);

if (isDryRun) {
  console.log('\n[DRY-RUN] Comando pg_dump que se ejecutara:');
  console.log(
    `  pg_dump "$OLD_DATABASE_URL" --data-only --no-owner --no-acl --disable-triggers ${tableFlags.join(
      ' '
    )} -f "${outputSqlPath}"`
  );
  console.log('\n[DRY-RUN] Comando psql transaccional sobre tunel AWS SSM (localhost:15432):');
  console.log(
    `  psql "$TARGET_DATABASE_URL" --single-transaction -v ON_ERROR_STOP=1 -f "${outputSqlPath}"`
  );
  console.log(
    '\n[SUCCESS] [migrate-selective-db] Simulacion finalizada sin errores.'
  );
  process.exit(0);
}

if (!sourceDbUrl) {
  console.error(
    '\n[ERROR] Debes definir OLD_DATABASE_URL (Supabase origen) y tener el tunel SSM abierto en TARGET_DATABASE_URL (localhost:15432).'
  );
  console.error('Ejemplo para abrir el tunel seguro hacia el EC2:');
  console.error(
    '  aws ssm start-session --target <EC2_INSTANCE_ID> --document-name AWS-StartPortForwardingSession --parameters \'{"portNumber":["5432"],"localPortNumber":["15432"]}\''
  );
  process.exit(1);
}

console.log('\n[1/3] Exportando datos selectivos desde origen con pg_dump...');
execFileSync(
  'pg_dump',
  [
    sourceDbUrl,
    '--data-only',
    '--no-owner',
    '--no-acl',
    '--disable-triggers',
    ...tableFlags,
    '-f',
    outputSqlPath,
  ],
  { stdio: 'inherit' }
);

if (!fs.existsSync(outputSqlPath)) {
  console.error('[ERROR] No se genero el archivo SQL selectivo.');
  process.exit(1);
}

console.log(
  '\n[2/3] Importando datos en una unica transaccion hacia PostgreSQL en EC2...'
);
execFileSync(
  'psql',
  [
    targetDbUrl,
    '--single-transaction',
    '-v',
    'ON_ERROR_STOP=1',
    '-f',
    outputSqlPath,
  ],
  { stdio: 'inherit' }
);

console.log(
  '\n[3/3] Verificando conteo de filas (COUNT(*)) entre origen y destino EC2...'
);
let mismatches = 0;

for (const table of SELECTIVE_WEB_AND_PANEL_TABLES) {
  const countQuery = `SELECT COUNT(*) FROM ${table};`;
  const srcCount = execFileSync(
    'psql',
    [sourceDbUrl, '-t', '-A', '-c', countQuery],
    { encoding: 'utf8' }
  ).trim();
  const dstCount = execFileSync(
    'psql',
    [targetDbUrl, '-t', '-A', '-c', countQuery],
    { encoding: 'utf8' }
  ).trim();

  if (srcCount !== dstCount) {
    console.error(
      `  [MISMATCH] ${table}: origen=${srcCount} vs destino=${dstCount}`
    );
    mismatches++;
  } else {
    console.log(`  [OK] ${table}: ${dstCount} registros verificados`);
  }
}

if (mismatches > 0) {
  console.error(
    `\n[ERROR] Se detectaron ${mismatches} discrepancias de conteo. Revisa el log antes de cambiar el trafico.`
  );
  process.exit(1);
}

console.log(
  '\n[SUCCESS] [migrate-selective-db] Migracion selectiva completada con 0 perdida de registros.'
);
