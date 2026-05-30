# Supabase Connection (Browser Data API) Design

## Summary

Wire up a browser-safe Supabase client for the Supabase Data API (tables via PostgREST) without building any UI yet. Remove the existing storage upload API endpoint because uploads are not needed.

## Goals

- Provide a browser/client Supabase connection for future reads via `.from(...).select(...)`.
- Keep secrets server-only (service role key never sent to the browser).
- Remove unused upload-related API surface area.

## Non-Goals

- Authentication, authorization, or user accounts.
- Any UI that renders database data.
- Writes (insert/update/delete) to the database.

## Current State

- Server-side Supabase admin client exists in [admin.ts](file:///Users/stephan/Developer/trae-hackathon-dashboard/src/lib/supabase/admin.ts) using `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
- A generic DB query helper exists in [query.ts](file:///Users/stephan/Developer/trae-hackathon-dashboard/src/lib/db/query.ts) and uses the admin client.
- Storage uploads exist via [route.ts](file:///Users/stephan/Developer/trae-hackathon-dashboard/src/app/api/storage/sign-upload/route.ts) and are not required.

## Proposed Changes

### 1) Remove Storage Upload Endpoint

- Delete `src/app/api/storage/sign-upload/route.ts`.
- Remove `src/app/api/storage/` folder if it becomes empty.

Rationale: the upload endpoint uses the service role key to mint signed URLs; keeping it increases attack surface without serving the current goal.

### 2) Add a Browser Supabase Client (Data API)

Add a small client module under `src/lib/supabase/` that creates a Supabase browser client using the anon key:

- Uses `@supabase/supabase-js` `createClient(...)` (already in dependencies).
- Reads browser-safe env vars:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Intended usage for Data API reads:

- `supabase.from("table").select("*")`

### 3) Update Environment Examples

Update `.env.example` and `.env.local.example` to include:

- `NEXT_PUBLIC_SUPABASE_URL=...`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`

Keep existing server-side env vars for admin usage:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

## API Surface Area

- No new API endpoints are required.

## Error Handling

- If browser env vars are missing, the browser client module throws a clear error on initialization.
- Server-side errors remain as-is in [admin.ts](file:///Users/stephan/Developer/trae-hackathon-dashboard/src/lib/supabase/admin.ts): missing `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` throws.

## Security Notes (Demo Constraints)

- Browser usage must only use the anon key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`), never the service role key.
- Because this is a public demo with no auth, the tables you read from should be public in Supabase (RLS/policies configured accordingly, or RLS off for demo tables).
- Do not log secrets or include env var values in responses.

## Testing / Verification

- Import the browser client module from a minimal client component or a small local script and confirm it can perform a simple `.from(...).select(...)`.
- Confirm there is no longer any `/api/storage/sign-upload` route in the built app.

## Rollout Plan

- Remove the upload route.
- Add the browser Supabase client module.
- Update `.env.example` and/or `.env.local.example` to include `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
