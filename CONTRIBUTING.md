# Contributing

Requires Node.js 22 (see `.nvmrc`). `npm ci` installs everything; `npm run dev` serves the docs site.

## Structure

- `packages/core/src/tokens`, `packages/core/src/components`, `packages/core/src/theme`: the core library (Solid 2.0: `@solidjs/web` JSX, `omit` instead of `splitProps`). Public API = `packages/core/src/index.ts`. Shared helpers: `useControllable` (controlled-or-uncontrolled state), `createCopy` (clipboard + "Copied" and "Copy failed" flags), `overlayDir` (RTL for portaled overlays), `disclosure` (show/hide parts and accordion groups), `roving` (arrow-key focus for Tabs, ToggleGroup, NavigationMenu, Suggestions and accordion headers; `isRtl` for mirroring keys and drags), `hoverOverlay` (hover/focus content for Tooltip, ContextCard and InlineCitationCard; with `toggle`, a click or tap pins a tooltip open, as Description's hint does), `dialog` (modal and anchored dialogs for Modal, Drawer, AlertDialog, CommandMenu, Popover and DatePicker) on `layer` (Escape and outside-press dismissal of the innermost layer, focus trap, `aria-hidden` outside, scroll lock; tooltips and hover cards follow its stack, every layer sits at `z-index: 50` so the one portaled last is on top), `floating` (anchored positioning for every floating part: Floating UI's offset, flip, shift, size and arrow logic without the dependency; `tests/floating.test.ts`), `presence` (wait for a closing animation before unmounting), `menuBase` (menus, submenus and menubars for Menu, ContextMenu, Menubar and the model selectors); the library has no headless-UI or positioning dependency, so new behaviour goes in these helpers; classes are written as arrays, `class={["ds-x", cond && "ds-x--on", props.class]}`. Each component imports its own stylesheet (`import "./Button.css"`); keep it that way, the package build relies on it. Every library stylesheet (components, tokens, theme) is one `@layer ds { … }` block, so an app's own CSS always beats it; only `@property` rules sit outside. Start new stylesheets the same way (`tests/cssLayer.test.tsx` checks). Single-line controls take their height from `--ds-control-height-sm|md|lg`, so buttons and fields line up.
- `packages/icons/src/icons`: the icons package (`Icon`, `IconProvider`, `ICON_NAMES`, the five icon sets). Public API = `packages/icons/src/icons/index.ts`.
- `src/docs`: the docs site (not published). `src/docs/nav.ts` is the single source of truth for sections/pages; `src/docs/pages/<section>/<Page>.tsx` is one page per entry, rendered via `PageShell`; `src/docs/kit` is the kit every page is built from (conventions in `src/docs/kit/README.md`); `src/docs/router.ts` is a tiny hash router (`#/components/button`).
- `packages/cli/`: the `ds` CLI, `packages/cli/registry.json` (hand-written guidance, which also feeds `llms.txt`) and `packages/cli/index.json` (generated: every export's contract and every block's composition; `npm run index:gen`, gated by `npm run check:index`). `packages/cli/schema.json` describes what `--json` prints.

To add a page: create the file in `src/docs/pages/...` and add one line to `nav.ts`. To add a component: export it from `packages/core/src/index.ts` (one `export { ... } from "./components/X"` line per module; that line also becomes its `@neaguio/design-system/x` subpath), add its registry entry and run `npm run ds -- validate`.

Design language: editorial precision (indigo `#6366F1` interactive color, General Sans display, DM Sans body, JetBrains Mono code, flat bordered cards that lift on hover). Tokens live in `packages/core/src/tokens`; `[data-theme="dark"]` overrides them.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Docs site dev server |
| `npm run build` | Docs site build into `dist/` (deployed to Cloudflare: https://design-system.sentimentbox.workers.dev/) |
| `npm run build:lib` | Build the icons and core packages into their own `lib/` directories (see below) |
| `npm run typecheck` | `tsc --noEmit` (TypeScript 7) |
| `npm test` | vitest + jsdom component tests |
| `npm run test:cli` | `ds` CLI tests, the index generator and its staleness check |
| `npm run index:gen` | Regenerate `packages/cli/index.json` from `packages/core/src` and `packages/icons/src` (commit the result) |
| `npm run check:index` | Fail when `packages/cli/index.json` no longer matches the package sources (CI runs it) |
| `npm run test:package` | Packs the three packages and builds a throwaway app against them |
| `npm run check:package` | `publint` and `arethetypeswrong` on the packed packages |

## Icons

Components draw icons through one semantic layer (`packages/icons/src/icons`): `<Icon name="search" />` takes a Lucide-vocabulary name (`ICON_NAMES`) and the active set decides the glyph. We render SVG data ourselves because `lucide-solid` and friends require Solid 1.x.

- Sets: Lucide (default, bundled with `@neaguio/design-system-icons`), Tabler, Phosphor, Remix, Hugeicons, each published as `@neaguio/design-system-icons/sets/<set>`.
- `#/icons` is a gallery of the full catalogs (lazy chunks built from the `@iconify-json/*` dev dependencies by the `icon-catalog` plugin in `vite.config.ts`).
- Regenerate the sets after editing `scripts/icons/map.mjs`: `npm run icons:gen` (`--check` only reports missing mappings).
- Inside components, import the lean renderer and the Lucide glyphs you draw, never the icons barrel: `import { Icon } from "@neaguio/design-system-icons/Icon"; import { check } from "@neaguio/design-system-icons/glyphs";` then `<Icon name="check" fallback={check} />`. The active set still wins by name, and the fallback is drawn as Lucide when the set lacks it. The barrel's public `Icon` falls back to the whole Lucide map, which would put all 96 glyphs in every app using the component. `tests/Icon.test.tsx` fails on such an import, and every test fails if an icon's fallback doesn't match its `name`.

## The `ds` CLI

`npm run ds -- <command>` in the repo, `npx ds <command>` after installing `@neaguio/design-system-cli` as a dev dependency. The CLI package ships `ds.mjs`, `registry.json`, `index.json` and `schema.json`; tokens are read from the core package's `packages/core/src/tokens/tokens.css` in a clone, or its built `lib/tokens/tokens.css` when installed.

- `ds template <id>` / `ds block <id>`: the components a template (a docs "block") is built from, in order, each required or optional; `ds templates [--category c]` lists them
- `ds component <Component>`: its contract — import and subpath, kind, props (type, required, default, description), the variants it takes and the `--ds-*` tokens it uses
- `ds list [--kind components|templates|all]`, `ds search <query>`: discovery over both
- `ds docs suggest "settings page with email field and save"`: which components fit a task
- `ds docs search <query>`, `ds docs list [--category forms]`, `ds docs categories`
- `ds docs lookup Button [--json]`: props, use/avoid guidance, example, related
- `ds tokens [query]`: CSS variables from `tokens.css`
- `ds validate` (repo only): fails if `packages/core/src/index.ts` and `packages/icons/src/icons/index.ts` exports and the registry drift apart

Every command takes `--json`; the shapes are in `packages/cli/schema.json`, and `npm run test:cli` validates each one against it.

Components with `status: "planned"` are documented but not implemented; the CLI flags them so agents don't import them.

`packages/cli/index.json` is generated, never edited: `scripts/index/gen.mjs` reads `packages/core/src/index.ts` and `packages/icons/src/icons/index.ts` (following `export * from`), each component's props interfaces, JSDoc and stylesheets, and every file in `src/docs/pages/blocks/library`, and writes the whole index in one pass. It records what it cannot expand instead of guessing — a prop type it cannot resolve (`Omit<JSX.ButtonHTMLAttributes<…>>`) stays as written under `inherits`, and a prop a union declares as required in one form and optional in another is marked `note` — and `ds component` completes it with the registry's guidance, marking a prop it only the registry knows (`source: "registry"`, a native attribute the component forwards). Two rules keep an agent from trusting a wrong index: a block that imports something the index does not know stops the generator, and `npm run check:index` (CI) fails when the committed file differs from what the sources produce, naming the entries that moved. A template's part is `required` unless it only ever renders in a branch (`<Show>`, `<For>`, `{cond && …}`, a ternary).

Adding a component needs no index edit: export it from `packages/core/src/index.ts`, run `npm run index:gen`, commit. Adding a block needs the same, and `ds validate` still checks the registry side.

`packages/cli/ds.mjs` keeps its executable bit (`100755`), and it stays that way. npm, yarn, bun and pnpm all chmod the bin of a package they install, and `npm link` and a workspace link do too, so a missing bit is invisible in an install and only shows where the file is used as committed: `./packages/cli/ds.mjs` in a clone, a tarball unpacked by hand, or a `node_modules` entry no installer touched (a bind mount, an `ln -s`), where `ds` dies with `Permission denied`. `npm run test:cli` runs the bin through a `node_modules/.bin` symlink and `npm run test:package` builds an app against a linked checkout and runs `ds` from its `.bin`, so a lost bit fails the suite rather than a user.

## Tests

- `npm test`: vitest + jsdom functional tests, one `tests/<Name>.test.tsx` per component (`tests/helpers.tsx` has `mount()`/`settle()`).
- `npm run test:mutation` (or `npx stryker run --mutate packages/core/src/components/<Name>.tsx`; AI elements are in `packages/core/src/components/ai/`, which the default run skips): Stryker mutation testing; most components score 80-100%. With `--disableBail`, `reports/mutation/mutation.json` lists every test that kills each mutant (`killedBy`), which shows the tests that guard nothing another test doesn't. `stryker.config.json` names a `tsconfigFile` that doesn't exist on purpose: Stryker rewrites the tsconfig it finds through TypeScript's JS API, which TypeScript 7 no longer has, and ours has no paths to rewrite.
- `npm run test:bombadil [route|slug...]`: Bombadil property-based exploration of each docs page against a running app (`npm run build && npx vite preview`, or set `BOMBADIL_ORIGIN`). Needs chromium on PATH. Specs live at `tests/bombadil/<section>/<slug>.spec.ts` (path = route); `node tests/bombadil/gen.mjs` adds specs for new nav entries without touching existing ones. `tests/bombadil/blocks.spec.ts` covers the Blocks gallery (`#/blocks`): filters, Preview/Code, preview widths and lazy mounting, no sideways page scroll, and it also jumps between blocks, presses Ctrl+B and makes the clipboard refuse writes; give it a few minutes (`BOMBADIL_TIME=300s`) to reach the later blocks. `tests/bombadil/foundations/layering.spec.ts` covers layers opened inside layers on the Layering page (`#/foundations/layering`: a Modal with tooltips, a Select, a Popover and a Menu opens a Drawer, AlertDialogs and another Modal): the newest layer is the one on top, the one a press lands in (never one animating out) and the only one an Escape or an outside press closes, the layers under a modal are covered and hidden from screen readers, and closing one gives focus back. Besides clicks it presses Escape, Tab, Enter, Space and arrows anywhere, presses the overlays and hovers tooltip triggers; give it five minutes too. Every spec starts with `export * from "../page.ts"`, the properties every page holds, and `explore(route, options)` from `tests/bombadil/shared.ts`, its route's own (`page_never_blank` and the actions); `node tests/bombadil/gen.mjs` writes new specs that way, and a property added to `page.ts` reaches every spec. Those properties: `focusNotDropped` (when the focused control is removed, disabled or hidden, focus goes somewhere before the next press or key), `focusNotObscured` (a key that moves focus within a demo leaves the focused control on screen, inside every scrolling box and not entirely under the sticky header; floating layers place themselves, which `layerProperties` checks), `keyboardModel` (`tests/bombadil/keyboard.ts`: on every key, the WAI-ARIA keyboard model of tabs, radio groups, menus and menubars, trees, listboxes and comboboxes, sliders, expanding, toggle and switch buttons, and Escape on a popup, accepting every outcome WAI-ARIA allows), `ariaStates` (ARIA states use their tokens, range widgets stay in range, custom checkboxes say `aria-checked`, nothing inside `aria-hidden` content takes Tab focus), `idRefsResolve` (`aria-labelledby`, `aria-describedby`, `aria-controls`, `label[for]`... name elements that exist), `noDuplicateIds`, `controlsNamed` (every visible control has an accessible name), `noSidewaysScroll` and `layerProperties` (open dialogs, popovers, menus and tooltips stay inside the window, a tooltip sits by its trigger and Escape closes it, no scroll lock left behind), plus Bombadil's own (no uncaught exceptions, console errors or HTTP errors). `explore` keeps Bombadil's clicks on the page's demos (not the docs chrome over them) and adds key presses anywhere, hovering, attaching files (picker, drop, paste), typing paragraphs and phone widths. The key checks run in the page just before the next action (Bombadil acts every frame or so, so a check that waits would never run). Bombadil turns smooth scrolling off; `BOMBADIL_SMOOTH=1` keeps it on to catch mid-animation bugs (the carousel spec models rapid clicks).
- Known jsdom gaps: no layout/positioning (popper placement, auto-resize).

## The package build

`npm run build:lib` builds the icons package first, then core (`scripts/build-lib.mjs`, run automatically by each package's `prepack`); each writes its own `lib/`:

| Path | Export condition | Built by |
| --- | --- | --- |
| `lib/**/*.js` | `default`: compiled Solid DOM output, one module per source file | `vite.lib.config.ts` |
| `lib/solid/**` | `solid`: JSX-preserving output that Solid-aware bundlers compile themselves (needed for SSR). A module with no JSX in it or in anything it imports (`scripts/plain-modules.mjs`: icon sets, glyphs, `floating`, `layer`, …) compiles the same in both trees, so its `lib/solid/` file is a one-line `export *` of the `lib/` copy; the build fails if that copy lacks a name `lib/solid/` imports | `tsconfig.build.json`, `scripts/build-lib.mjs` |
| `lib/**/*.d.ts` | `types` | `tsconfig.build.json` |
| `lib/**/*.css` | Copied next to the compiled modules that import them; `lib/solid/**` imports the same copies (`../../components/Button.css`), so each stylesheet ships once | `scripts/build-lib.mjs` |
| `packages/core/lib/entries/*`, `packages/core/lib/solid/entries/*` | Per-component entry points (`./*` in `exports`, e.g. `@neaguio/design-system/prompt-input`). One per `export { ... } from "./components/X"` line of `packages/core/src/index.ts`, named after the module in kebab-case (`scripts/entries.mjs`). Each imports `lib/styles.js` (tokens and global styles, `packages/core/src/styles.ts`) and re-exports what the root exports from that module | `scripts/build-lib.mjs` |
| `packages/icons/lib/icons/sets/*`, `packages/icons/lib/solid/icons/sets/*` | One built module per icon set (`@neaguio/design-system-icons/sets/<set>`), plus the `glyphs` module | `scripts/build-lib.mjs` |

No source maps are built: they doubled the package size, and the unminified `lib/` and the JSX in `lib/solid/` read fine in a debugger.

Each package's `tsconfig.build.json` has no Vite client types, so it turns off TypeScript 7's `noUncheckedSideEffectImports` to accept the `import "./X.css"` lines; `npm run typecheck` still checks them.

`solid-js` and `@solidjs/web` stay external: they are peer dependencies. Core also depends on `@neaguio/design-system-icons`; the icons and CLI packages have no runtime dependency on the other published packages except the CLI's dependency on core for tokens. `package.json` marks only CSS, the two `index.js` barrels, the two `styles.js` modules and the entry points as having side effects (they import stylesheets), so consumers tree-shake unused components and their stylesheets. `npm run test:package` proves the result works: it type-checks a consumer with `moduleResolution: "nodenext"`, renders it from the compiled and the `solid` builds, renders it from per-component entry points without loading the root barrel, server-renders it, and checks that shipped modules import nothing but the peer dependencies (`@kobalte/core` was an optional peer until 0.4).

### Working on the package from another app

`npm link` the package directories here (`packages/core`, `packages/icons`, `packages/cli`), then link the names you need there (a workspace links the same way). The app then resolves this checkout instead of a copy of it, which is what makes it worth testing:

- Every entry in `exports` points into `lib/`, so run `npm run build:lib` before the app starts and again after every change to `packages/*/src/` (a second or two). The docs site's `npm run dev` reads source directly and needs no build; the app does.
- The `ds` CLI runs from the checkout and reads `packages/cli/registry.json`, `packages/cli/index.json` and `packages/core/src/tokens/tokens.css` from it, so `npm run ds -- validate` works in the repo.
- Vite serves the linked files where they live and compiles `lib/solid/**` with the app's own `vite-plugin-solid`, so the app needs nothing else: no alias, no `server.fs.allow` (its `fs.strict` check is off by default) and no `resolve.dedupe` — one `solid-js`, the app's, serves the library's imports too.

## Releasing

Releases are published to npm by `.github/workflows/release.yml` when a `v*` tag is pushed.

1. Update `CHANGELOG.md`: move the `Unreleased` entries under a new version heading.
2. `npm version <patch|minor|major> --no-git-tag-version` (pre-1.0: `minor` for breaking changes, `patch` otherwise).
3. Commit (`Release vX.Y.Z`), merge to `main`, then tag that commit: `git tag vX.Y.Z && git push origin vX.Y.Z`.

The workflow checks that the tag matches every workspace package version, runs the full check suite, publishes the workspaces with provenance, and creates a GitHub release from the changelog section. Versions with a prerelease suffix (`1.0.0-rc.1`) are published under the `next` dist-tag.

The three workspace packages are published together, sharing one version. One-time setup on npmjs.com: sign in as `neaguio`, the npm user that owns the `@neaguio` scope, then add this repository and `release.yml` as a [trusted publisher](https://docs.npmjs.com/trusted-publishers) for each package, so the workflow needs no token. For the very first publish, before the packages exist on npm, either publish once by hand (`npm publish --workspaces`) or add an `NPM_TOKEN` repository secret (the workflow uses it when present).
