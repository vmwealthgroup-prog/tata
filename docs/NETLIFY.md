## Netlify auto-deployment

The repository includes a root `netlify.toml` configured to build the Next.js app from `frontend/` using Node 20. The Next.js runtime handles server-rendered routes; the app is not configured as a static export.

To enable automatic deployments, connect this GitHub repository in Netlify:

1. In Netlify, choose **Add new site → Import an existing project** and authorize GitHub access to `vmwealthgroup-prog/tata`.
2. Select the `main` branch. Netlify reads the build settings from `netlify.toml` (`npm run build` in `frontend/`).
3. Add any required public build-time variables in Netlify's site environment settings. Do not put secrets in `NEXT_PUBLIC_*` variables; those are exposed to browser code.
4. Deploy the site. Once connected, pushes to `main` trigger production deployments; pull requests receive deploy previews when enabled.

This repository change does not create or link a Netlify site because that requires access to your Netlify account. The frontend calls the API at the configured public API base URL; deploying the UI alone does not deploy the FastAPI backend. Configure a reachable HTTPS backend and its CORS allowlist before expecting API-backed functionality. Never expose database, Redis, broker, or Ollama credentials to the browser.
