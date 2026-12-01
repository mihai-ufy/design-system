# design-system

SolidJS design system: tokens (`src/tokens/tokens.css`, CSS variables with a `[data-theme="dark"]` override) and components (Button, TextField, Card, Badge) exported from `src/index.ts`.

- `npm run dev` serves the docs site (Geist-style sidebar + empty pages)

## Structure

- `src/tokens`, `src/components`: the library (Solid 2.0: `@solidjs/web` JSX, `omit` instead of `splitProps`)
- `src/docs/nav.ts`: single source of truth for sections/pages (Getting started, Foundations, Components, Resources)
- `src/docs/pages/<section>/<Page>.tsx`: one empty page per entry, rendered via `PageShell`
- `src/docs/router.ts`: tiny hash router (`#/components/button`)

To add a page: create the file in `src/docs/pages/...` and add one line to `nav.ts`.
- `npm run typecheck`, `npm run build`

Note: styling is neutral defaults. The reference repo mihai-ufy/factory2 was not accessible, so edit `tokens.css` to match it.

## Hosting

Deployed on Vercel: https://design-system-flax-five.vercel.app/
