# design-system

SolidJS design system: tokens (`src/tokens/tokens.css`, CSS variables with a `[data-theme="dark"]` override) and components (Button, TextField, Card, Badge) exported from `src/index.ts`.

- `npm run dev` shows the demo page
- `npm run typecheck`, `npm run build`

Note: styling is neutral defaults. The reference repo mihai-ufy/factory2 was not accessible, so edit `tokens.css` to match it.

## Hosting on GitHub Pages

Pushing to `main` runs `.github/workflows/pages.yml`, which builds the site and deploys it to GitHub Pages.
One-time setup: in the repo go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
The site is then served at `https://<user>.github.io/<repo>/`. The build uses a relative base (`./`), so it works under any repo path.
