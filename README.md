# design-system

SolidJS design system: tokens (`src/tokens/tokens.css`, CSS variables with a `[data-theme="dark"]` override) and components (see `src/index.ts` or `ds docs list`; every Components docs page now has a working component) exported from `src/index.ts`.

- `npm run dev` serves the docs site (sidebar navigation + component pages)

## Structure

- `src/tokens`, `src/components`: the library (Solid 2.0: `@solidjs/web` JSX, `omit` instead of `splitProps`)
- `src/docs/nav.ts`: single source of truth for sections/pages (Getting started, Foundations, Components, Resources)
- `src/docs/pages/<section>/<Page>.tsx`: one empty page per entry, rendered via `PageShell`
- `src/docs/kit`: the docs kit every page is built from (`Section`, `Example` with folded code, `Code`, 3-column `PropsTable`, `DocTable`, `DoDont`); conventions in `src/docs/kit/README.md`
- `src/docs/router.ts`: tiny hash router (`#/components/button`)

To add a page: create the file in `src/docs/pages/...` and add one line to `nav.ts`.
- `npm run typecheck`, `npm run build`

Design language: editorial precision (indigo `#6366F1` interactive color, General Sans display, DM Sans body, JetBrains Mono code, flat bordered cards that lift on hover). Tokens live in `src/tokens`; `[data-theme="dark"]` overrides them.

## Hosting

Deployed on Cloudflare: https://design-system.sentimentbox.workers.dev/

## CLI for agents

`npm run ds -- <command>` (or `node cli/ds.mjs`, bin `ds`). Zero dependencies; data lives in `cli/registry.json`.

- `ds docs suggest "settings page with email field and save"`: which components fit a task
- `ds docs search <query>`, `ds docs list [--category forms]`, `ds docs categories`
- `ds docs lookup Button [--json]`: props, use/avoid guidance, example, related
- `ds tokens [query]`: CSS variables from `tokens.css`
- `ds validate`: fails if `src/index.ts` exports and the registry drift apart

Components with `status: "planned"` are documented but not implemented; the CLI flags them so agents don't import them. When you add a component, add its registry entry and run `ds validate`.

## Tests

- `npm test`: vitest + jsdom functional tests, one `tests/<Name>.test.tsx` per component (`tests/helpers.tsx` has `mount()`/`settle()`).
- `npm run test:mutation` (or `npx stryker run --mutate src/components/<Name>.tsx`): Stryker mutation testing; most components score 80-100%.
- `npm run test:bombadil [route|slug...]`: Bombadil property-based exploration of each docs page against a running app (`npm run build && npx vite preview`, or set `BOMBADIL_ORIGIN`). Needs chromium on PATH. Specs live at `tests/bombadil/<section>/<slug>.spec.ts` (path = route); `node tests/bombadil/gen.mjs` adds specs for new nav entries without touching existing ones. Bombadil turns smooth scrolling off; `BOMBADIL_SMOOTH=1` keeps it on to catch mid-animation bugs (the carousel spec models rapid clicks).
- Known jsdom gaps: no layout/positioning (popper placement, auto-resize), Tabs arrow-key navigation, ContextCard needs a mocked `createEventListener` (Kobalte + Solid 2 dev check).
