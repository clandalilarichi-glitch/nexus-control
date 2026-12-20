# NEXUS CONTROL — Neon storage migration

NEXUS CONTROL will progressively move persistent storage from Cloudflare KV and D1 into the existing Neon PostgreSQL database shared with NEXUS BOT.

## Existing sources
- `AUTH_SESSIONS`: OAuth sessions, preferences, per-guild module configuration, bot guild records, temporary caches and pending work.
- `TOPGG_VOTES`: Top.gg event records and pending index.
- `NEXUS_ANALYTICS` (D1): `web_analytics_events`.

## Target
- Existing Neon database remains the database; do not create an empty replacement.
- A namespaced JSONB KV compatibility table will preserve legacy key/value semantics and TTL during the first migration stage.
- Analytics moves to a PostgreSQL table preserving event timestamps, paths, referrer host, device type, country code and visitor hash.
- OAuth sessions move to a dedicated table. Discord access/refresh tokens must be encrypted before storage; encryption material belongs only in Cloudflare secrets.
- Permission caches with 120-second TTL remain ephemeral/reconstructible and must not become permanent records.
- Top.gg events and pending indexes require atomic transitions, idempotency and recovery of failed events.

## Source-of-truth policy
CONTROL owns dashboard configuration. BOT may keep module-specific operational tables as projections during transition, but there must be one authoritative configuration record and no uncontrolled dual writes. Each data family must document its writer, reader, conflict rule and cutover flag.

## Safe migration sequence
1. Complete key/writer/TTL inventory.
2. Add additive Neon schema and indexes.
3. Add a Neon adapter for the existing KV API shape.
4. Migrate one family at a time using idempotent batch imports.
5. Shadow-read and compare values, counts, expiry and checksums.
6. Switch reads/writes behind reversible feature flags.
7. Keep KV and D1 intact throughout the rollback window.
8. Retire old bindings only after verified reconciliation and explicit approval.

## Operational constraints
- Use the existing Neon database and monitor connection/query/storage/transfer limits.
- Prefer batched SQL and set-based reads over one-query-per-guild fan-out.
- Use transactions or row-level locking for read-modify-write indexes and pending queues.
- Do not persist short-lived caches as permanent business data.
- Correct the analytics privacy description: stable visitor identifiers are pseudonymous, not anonymous.
- Do not log OAuth tokens, encryption keys, session contents or DATABASE_URL.

## Safety
This is a plan document only. No production data has been transferred, no live schema or secrets have been changed, and KV/D1 remain active.
