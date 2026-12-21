#!/usr/bin/env bash
set -euo pipefail

API_URL="${NEXUS_MIGRATION_URL:-https://nexus-control-eot.pages.dev/api/internal/storage-migrate}"

if ! command -v curl >/dev/null 2>&1 || ! command -v jq >/dev/null 2>&1; then
  echo "Necesitas curl y jq instalados." >&2
  exit 1
fi

read -rsp "Introduce BOT_STATS_SECRET: " SECRET
echo
if [[ -z "$SECRET" ]]; then
  echo "No se ha introducido ningún secreto." >&2
  exit 1
fi

cleanup() { unset SECRET; }
trap cleanup EXIT

post_migration() {
  local payload="$1"
  local response status body
  response=$(curl -sS -X POST "$API_URL" \
    -H "Authorization: Bearer $SECRET" \
    -H "Content-Type: application/json" \
    -d "$payload" \
    -w $'\\n%{http_code}')
  status="${response##*$'\\n'}"
  body="${response%$'\\n'*}"
  if [[ ! "$status" =~ ^2[0-9][0-9]$ ]]; then
    echo "La migración se ha detenido (HTTP $status)." >&2
    printf '%s\\n' "$body" >&2
    return 1
  fi
  printf '%s' "$body"
}

migrate_kv() {
  local namespace="$1" cursor="" payload result complete next
  local total_migrated=0 total_existing=0 total_skipped=0 total_sessions=0 pages=0
  echo "Migrando registros persistentes de $namespace..."
  while true; do
    if [[ -n "$cursor" ]]; then
      payload=$(jq -cn --arg ns "$namespace" --arg cursor "$cursor" '{namespace:$ns,cursor:$cursor}')
    else
      payload=$(jq -cn --arg ns "$namespace" '{namespace:$ns}')
    fi
    result=$(post_migration "$payload")
    total_migrated=$((total_migrated + $(jq -r '.migrated // 0' <<<"$result")))
    total_existing=$((total_existing + $(jq -r '.alreadyPresent // 0' <<<"$result")))
    total_skipped=$((total_skipped + $(jq -r '.skipped // 0' <<<"$result")))
    total_sessions=$((total_sessions + $(jq -r '.skippedEphemeralSessions // 0' <<<"$result")))
    pages=$((pages + 1))
    complete=$(jq -r '.complete // false' <<<"$result")
    next=$(jq -r '.nextCursor // empty' <<<"$result")
    if [[ "$complete" == "true" ]]; then break; fi
    if [[ -z "$next" || "$next" == "$cursor" ]]; then
      echo "El servidor no devolvió un cursor válido; se detiene para evitar un bucle." >&2
      return 1
    fi
    cursor="$next"
  done
  echo "$namespace: páginas=$pages, nuevos=$total_migrated, ya existentes=$total_existing, no encontrados=$total_skipped, sesiones temporales omitidas=$total_sessions"
}

migrate_analytics() {
  local after_id=0 payload result complete next migrated=0 pages=0
  echo "Migrando analíticas D1 a Neon..."
  while true; do
    payload=$(jq -cn --argjson afterId "$after_id" '{source:"analytics",afterId:$afterId}')
    result=$(post_migration "$payload")
    migrated=$((migrated + $(jq -r '.migrated // 0' <<<"$result")))
    pages=$((pages + 1))
    complete=$(jq -r '.complete // false' <<<"$result")
    next=$(jq -r '.nextAfterId // empty' <<<"$result")
    if [[ "$complete" == "true" ]]; then break; fi
    if [[ -z "$next" || "$next" == "$after_id" ]]; then
      echo "El servidor no devolvió un afterId válido; se detiene para evitar un bucle." >&2
      return 1
    fi
    after_id="$next"
  done
  echo "NEXUS_ANALYTICS: páginas=$pages, filas copiadas=$migrated"
}

migrate_kv "AUTH_SESSIONS"
migrate_kv "TOPGG_VOTES"
migrate_analytics

echo "Migración por lotes finalizada. Aún hay que verificar los recuentos en Neon antes de activar NEXUS_STORAGE_MODE=neon."
