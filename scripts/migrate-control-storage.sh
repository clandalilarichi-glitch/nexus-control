#!/usr/bin/env bash
set -euo pipefail

API_URL="${NEXUS_MIGRATION_URL:-https://nexus-control-eot.pages.dev/api/internal/storage-migrate}"
STATE_FILE="${NEXUS_MIGRATION_STATE:-$HOME/.nexus-control-migration-state.json}"

if ! command -v curl >/dev/null 2>&1 || ! command -v jq >/dev/null 2>&1; then
  echo "Necesitas curl y jq instalados." >&2
  exit 1
fi

if [[ "${NEXUS_MIGRATION_RESET:-0}" == "1" ]]; then
  printf '{}\n' > "$STATE_FILE"
fi
[[ -f "$STATE_FILE" ]] || printf '{}\n' > "$STATE_FILE"
jq -e 'type == "object"' "$STATE_FILE" >/dev/null || {
  echo "El archivo de progreso no contiene JSON válido: $STATE_FILE" >&2
  exit 1
}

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
    -w $'\n%{http_code}')
  status="${response##*$'\n'}"
  body="${response%$'\n'*}"
  if [[ ! "$status" =~ ^2[0-9][0-9]$ ]]; then
    echo "La migración se ha detenido (HTTP $status)." >&2
    printf '%s\n' "$body" >&2
    return 1
  fi
  printf '%s' "$body"
}

save_kv_state() {
  local namespace="$1" cursor="$2" done="$3" tmp="${STATE_FILE}.tmp"
  jq --arg ns "$namespace" --arg cursor "$cursor" --argjson done "$done" \
    '.[$ns] = {cursor:$cursor,done:$done}' "$STATE_FILE" > "$tmp"
  mv "$tmp" "$STATE_FILE"
}

migrate_kv() {
  local namespace="$1" cursor payload result complete next done
  local total_migrated=0 total_existing=0 total_skipped=0 total_sessions=0 total_preserved=0 total_deleted=0 total_mismatched=0 pages=0
  done=$(jq -r --arg ns "$namespace" '.[$ns].done // false' "$STATE_FILE")
  if [[ "$done" == "true" ]]; then
    echo "$namespace: ya figura como completado en $STATE_FILE."
    return
  fi
  cursor=$(jq -r --arg ns "$namespace" '.[$ns].cursor // empty' "$STATE_FILE")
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
    total_preserved=$((total_preserved + $(jq -r '.preservedConflicts // 0' <<<"$result")))
    total_deleted=$((total_deleted + $(jq -r '.preservedDeleted // 0' <<<"$result")))
    total_mismatched=$((total_mismatched + $(jq -r '.mismatched // 0' <<<"$result")))
    pages=$((pages + 1))
    if (( $(jq -r '.mismatched // 0' <<<"$result") > 0 )); then
      echo "$namespace: se detectaron diferencias entre KV y Neon. No se avanza el cursor." >&2
      jq -r '.mismatchedKeys[]? | "  - " + .' <<<"$result" >&2
      return 1
    fi
    if (( $(jq -r '.skipped // 0' <<<"$result") > 0 )); then
      echo "$namespace: algunas claves listadas en KV ya no devolvieron valor. No se avanza el cursor para evitar omitir datos sin verificar." >&2
      return 1
    fi
    complete=$(jq -r '.complete // false' <<<"$result")
    next=$(jq -r '.nextCursor // empty' <<<"$result")
    if [[ "$complete" == "true" ]]; then
      save_kv_state "$namespace" "" true
      break
    fi
    if [[ -z "$next" || "$next" == "$cursor" ]]; then
      echo "El servidor no devolvió un cursor válido; se detiene para evitar un bucle." >&2
      return 1
    fi
    cursor="$next"
    save_kv_state "$namespace" "$cursor" false
  done
  echo "$namespace: páginas=$pages, nuevos=$total_migrated, ya existentes=$total_existing, conflictos conservados de Neon=$total_preserved, borrados conservados=$total_deleted, no encontrados=$total_skipped, sesiones temporales omitidas=$total_sessions, diferencias=$total_mismatched"
}

save_analytics_state() {
  local after_id="$1" done="$2" tmp="${STATE_FILE}.tmp"
  jq --argjson afterId "$after_id" --argjson done "$done" \
    '.analytics = {afterId:$afterId,done:$done}' "$STATE_FILE" > "$tmp"
  mv "$tmp" "$STATE_FILE"
}

migrate_analytics() {
  local after_id payload result complete next done migrated=0 existing=0 preserved=0 pages=0
  done=$(jq -r '.analytics.done // false' "$STATE_FILE")
  if [[ "$done" == "true" ]]; then
    echo "NEXUS_ANALYTICS: ya figura como completado en $STATE_FILE."
    return
  fi
  after_id=$(jq -r '.analytics.afterId // 0' "$STATE_FILE")
  echo "Migrando analíticas D1 a Neon..."
  while true; do
    payload=$(jq -cn --argjson afterId "$after_id" '{source:"analytics",afterId:$afterId}')
    result=$(post_migration "$payload")
    migrated=$((migrated + $(jq -r '.migrated // 0' <<<"$result")))
    existing=$((existing + $(jq -r '.alreadyPresent // 0' <<<"$result")))
    preserved=$((preserved + $(jq -r '.preservedConflicts // 0' <<<"$result")))
    pages=$((pages + 1))
    if (( $(jq -r '.mismatched // 0' <<<"$result") > 0 )); then
      echo "NEXUS_ANALYTICS: hay filas que siguen ausentes en Neon. No se avanza afterId." >&2
      jq -r '.mismatchedIds[]? | "  - ID " + tostring' <<<"$result" >&2
      return 1
    fi
    complete=$(jq -r '.complete // false' <<<"$result")
    next=$(jq -r '.nextAfterId // empty' <<<"$result")
    if [[ "$complete" == "true" ]]; then
      save_analytics_state "$after_id" true
      break
    fi
    if [[ -z "$next" || "$next" == "$after_id" ]]; then
      echo "El servidor no devolvió un afterId válido; se detiene para evitar un bucle." >&2
      return 1
    fi
    after_id="$next"
    save_analytics_state "$after_id" false
  done
  echo "NEXUS_ANALYTICS: páginas=$pages, filas nuevas=$migrated, ya existentes=$existing, conflictos antiguos de D1 conservados de Neon=$preserved"
}

migrate_kv "AUTH_SESSIONS"
migrate_kv "TOPGG_VOTES"
migrate_analytics

echo "Migración por lotes finalizada. El progreso está guardado en $STATE_FILE."
echo "Verifica los recuentos y las diferencias en Neon. Con NEON_DATABASE_URL configurada, NEXUS CONTROL ya usa Neon como almacenamiento autoritativo."
