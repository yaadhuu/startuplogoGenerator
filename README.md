# Ozilly

Ozilly turns a short startup brief into three editable name and logo concepts. Pick a style and palette, compare concepts, and download a 960 × 640 SVG or 1440 × 960 PNG with an optional transparent background. Shortlisted concepts stay in the current browser.

## Run locally

Use Node.js 22.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run build
```

The core workflow generates concepts locally in the browser and renders SVG logo marks from built-in shapes. It works without an API key.

### Optional Groq naming

Copy `.env.example` to `.env` locally, or set the server-side `GROQ_API_KEY` environment variable in Vercel. This enables the optional **Use Groq for naming** control. Only briefs explicitly generated in that mode are sent to Groq. Logo marks still render locally. If the provider fails or returns incomplete results, the app offers local concepts in the same workflow.

Use a fresh server-side key. Credentials from the old prototype should be revoked in the provider console.

## Deploy

Vercel builds the Vite site with `npm run build`, serves `dist`, and provides `/api/concepts` for optional AI naming. No environment variables are required for the core app.

The earlier Streamlit demo history stays in the repository for reference. It is excluded from deployment and is separate from the browser shortlist.
