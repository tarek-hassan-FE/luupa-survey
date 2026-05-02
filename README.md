# Luupa survey

Next.js waitlist survey that submits responses through a server API route, which proxies to a [Google Apps Script](https://script.google.com) web app (avoids browser CORS on `script.google.com`). Reference script: [`scripts/google-apps-script/Code.gs`](scripts/google-apps-script/Code.gs).

## Local development

```bash
npm ci
npm run dev
```

Copy [`.env.example`](.env.example) to `.env.local` and set `GOOGLE_APPS_SCRIPT_URL` to your deployed web app URL (`…/macros/s/DEPLOYMENT_ID/exec`).

## GitHub

Remote: `https://github.com/tarek-hassan-FE/luupa-survey.git`

After commits, push (requires [GitHub auth](https://docs.github.com/en/get-started/getting-started-with-git/about-remote-repositories)):

```bash
git push -u origin main
```

## Deploy on Vercel

1. Import the repo in [Vercel](https://vercel.com/new) (framework: Next.js, root: repo root, build: `next build`).
2. **Environment variables** (Project → Settings → Environment Variables), at least for **Production**:
   - `GOOGLE_APPS_SCRIPT_URL` — same `/exec` URL as local; preferred because it stays server-only.
   - Optional: `NEXT_PUBLIC_INSTAGRAM_WAITLIST_URL` (see `.env.example`).
3. Redeploy after changing env vars.

## Smoke test after deploy

Open the production URL, complete the survey once, and confirm a new row appears in the target Google Sheet.
