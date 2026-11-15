# DocuGraph AI website and workspace

React + Vite + TypeScript + Tailwind. White, minimalist theme built from the
Goodlad Twinstars logo colours. Design rules: [design-system.md](./design-system.md).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-checks, then writes dist/
npm run preview    # serves dist/ locally
```

The workspace calls the backend at `VITE_API_URL`, read from the project's
root `.env` (default `http://localhost:8000`). Only `VITE_*` variables reach the
browser.

## Pages

| Route | Page |
|---|---|
| `/` | Home |
| `/how-it-works` | What it reads, how it answers, what it doesn't do |
| `/pricing` | Pilot, Firm and Private plans, FAQ |
| `/about` | Company and contact |
| `/pilot` | Pilot request form (opens the visitor's email app) |
| `/workspace` | Add PDFs and ask cited questions (not indexed by search engines) |
| `/terms`, `/privacy`, `/cookies` | Legal pages |

## Where things live

- `src/site.ts`: contact details, prices, domain and legal date. Change facts here only.
- `src/api.ts`: typed client for `/health`, `/ingest` and `/query`.
- `src/index.css`: colour tokens and every component style.
- `public/robots.txt`, `public/sitemap.xml`: update the domain when the site goes live.
- `vercel.json`: sends every route to `index.html` and sets security headers.

## Deploy (Vercel)

Set the project root to `frontend/`, build command `npm run build`, output
`dist`, and add `VITE_API_URL` pointing at the hosted API. Add the website's
URL to `CORS_ALLOWED_ORIGINS` in the backend `.env`.
