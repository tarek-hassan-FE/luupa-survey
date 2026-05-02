# Luupa survey

Next.js waitlist survey that saves responses to **[Supabase](https://supabase.com)** (PostgreSQL). Optionally mirrors the same JSON to a [Google Apps Script](https://script.google.com) web app for a Sheet—set `GOOGLE_APPS_SCRIPT_URL` if you want that. Reference script: [`scripts/google-apps-script/Code.gs`](scripts/google-apps-script/Code.gs).

## Supabase setup

1. Create a project in the [Supabase dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor** and run these migrations in order:
   - [`supabase/migrations/20250502000000_survey_responses.sql`](supabase/migrations/20250502000000_survey_responses.sql) — creates `public.survey_responses` and enables RLS.
   - [`supabase/migrations/20250502120000_survey_responses_insert_policy.sql`](supabase/migrations/20250502120000_survey_responses_insert_policy.sql) — allows inserts when using the **anon** (public) API key. If you use the **service_role** key only, that key bypasses RLS, but the policy is still safe to add.
3. In **Project Settings → API**, copy **Project URL** and the correct key:
   - **Recommended:** **`service_role`** (labeled “secret” — not the `anon` “public” key). Put it in `SUPABASE_SERVICE_ROLE_KEY` only on the server / Vercel.
   - If you paste the **anon/public** key into `SUPABASE_SERVICE_ROLE_KEY` by mistake, inserts fail until you run the insert-policy migration above **or** you switch to the real `service_role` value.

## Local development

```bash
npm ci
npm run dev
```

Copy [`.env.example`](.env.example) to `.env.local` and set:

- `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (required).
- Optionally `GOOGLE_APPS_SCRIPT_URL` if you still want rows appended to a Google Sheet (`…/macros/s/DEPLOYMENT_ID/exec`).

## GitHub

Remote: `https://github.com/tarek-hassan-FE/luupa-survey.git`

After commits, push (requires [GitHub auth](https://docs.github.com/en/get-started/getting-started-with-git/about-remote-repositories)):

```bash
git push -u origin main
```

## Deploy on Vercel

This repo includes [`vercel.json`](vercel.json) with `"framework": "nextjs"` so Vercel treats the app as Next.js (not a static folder).

1. Import the repo in [Vercel](https://vercel.com/new) (root: repo root). Build command should stay the default (`next build` / `npm run build`).
2. **Environment variables** (Project → Settings → Environment Variables), at least for **Production**:
   - `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` — from Supabase **Settings → API** (same values as local).
   - Optional: `GOOGLE_APPS_SCRIPT_URL` to mirror submissions to a Sheet.
   - Optional: `NEXT_PUBLIC_INSTAGRAM_WAITLIST_URL` (see `.env.example`).
3. Redeploy after changing env vars.

### If you see `404: NOT_FOUND` (Vercel error page)

That usually means Vercel is not serving a Next build (wrong preset or output settings), or the URL is not tied to a valid deployment.

1. **Project → Settings → General → Build & Development Settings**
   - **Framework Preset**: Next.js.
   - **Output Directory**: leave **empty**. Do not set `out`, `dist`, or `public` unless you use static export (`output: 'export'`), which this project does not.
   - **Root Directory**: leave **empty** (unless the app lives in a subfolder of the repo).
2. Open the URL from **Deployments** for the latest **Production** deployment (or your production domain), not an old preview link.
3. On that deployment’s page, confirm the build finished successfully, then **Redeploy** after fixing settings.

## Secret reviewer setup (`/secret`)

The `/secret` landing page captures sticker-finders into a separate `public.secret_reviewers` table and uploads their proof photo to a private Supabase Storage bucket (`sticker-proofs`). After running the survey migrations above, run these two in order:

- [`supabase/migrations/20260502090000_secret_reviewers.sql`](supabase/migrations/20260502090000_secret_reviewers.sql) — creates `public.secret_reviewers` and enables RLS (no insert policy; writes are server-only via the service-role key).
- [`supabase/migrations/20260502090100_sticker_proofs_bucket.sql`](supabase/migrations/20260502090100_sticker_proofs_bucket.sql) — creates the private `sticker-proofs` bucket. No env vars needed beyond the Supabase ones already used for the survey.

## Smoke test after deploy

Open the production URL, complete the survey once, and confirm a new row in Supabase **Table Editor → `survey_responses`**. If you configured `GOOGLE_APPS_SCRIPT_URL`, check the Google Sheet as well.

### `new row violates row-level security policy for table "survey_responses"`

That almost always means the request is using the **anon** (public) JWT, not **service_role**. Fix one of these ways:

1. **Prefer:** In Supabase **Settings → API**, reveal and copy the **`service_role`** secret (not “anon” / “public”) into `SUPABASE_SERVICE_ROLE_KEY`, restart `next dev`, try again.
2. **Or:** Run [`supabase/migrations/20250502120000_survey_responses_insert_policy.sql`](supabase/migrations/20250502120000_survey_responses_insert_policy.sql) in the SQL Editor so anon-key inserts are allowed (needed if your API route truly uses the anon key).
