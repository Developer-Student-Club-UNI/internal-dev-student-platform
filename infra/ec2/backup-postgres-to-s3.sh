#!/bin/sh
# Script de respaldo diario comprimido de PostgreSQL en EC2 hacia Amazon S3
set -eu

TIMESTAMP=$(date -u +"%Y-%m-%dT%H-%M-%SZ")
DUMP_FILE="/tmp/dsc_idp_prod_${TIMESTAMP}.dump"
S3_TARGET="s3://${S3_BACKUPS_BUCKET}/daily/dsc_idp_prod_${TIMESTAMP}.dump"

echo "[INFO] [${TIMESTAMP}] Iniciando pg_dump comprimido..."
pg_dump "${DATABASE_URL}" --format=custom --compress=9 --no-owner --no-acl --file="${DUMP_FILE}"

echo "[INFO] [${TIMESTAMP}] Subiendo respaldo a ${S3_TARGET} usando IAM Instance Role..."
aws s3 cp "${DUMP_FILE}" "${S3_TARGET}" --only-show-errors --sse AES256

rm -f "${DUMP_FILE}"
echo "[SUCCESS] [${TIMESTAMP}] Respaldo diario completado en ${S3_TARGET}"
