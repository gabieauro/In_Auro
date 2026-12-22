#!/usr/bin/env bash
# Roda o schema duas vezes (tem que poder rodar de novo sem erro) e os testes do banco.
# Usa as variáveis padrão do Postgres (PGHOST, PGPORT, PGUSER, PGDATABASE).
set -euo pipefail
cd "$(dirname "$0")/../.."
PSQL="psql -v ON_ERROR_STOP=1 -q"
$PSQL -f supabase/tests/stubs.sql
$PSQL -f supabase/schema.sql 2>&1 | grep -v NOTICE || true
$PSQL -f supabase/schema.sql 2>&1 | grep -v NOTICE || true
$PSQL -At -f supabase/tests/regras.sql
