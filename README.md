# @neaguio/design-system

A SolidJS 2.0 design system: CSS-variable design tokens (light and dark), over 100 accessible components (forms, overlays, navigation, data display, charts and AI chat building blocks) and five swappable icon sets.

**Docs and live examples:** https://design-system.sentimentbox.workers.dev/

## Getting started

```bash
npm install
npm run dev
```

The second command starts the docs/dev server.

## Install

```bash
npm install @neaguio/design-system solid-js @solidjs/web
```

`solid-js` and `@solidjs/web` (Solid **2.0**) are peer dependencies; Solid 1.x is not supported.

The system is published as three packages:

| Package | What it contains |
| --- | --- |
| `@neaguio/design-system` | Components, hooks, tokens and theme. It depends on `@neaguio/design-system-icons`, so installing it is enough for normal use. |
| `@neaguio/design-system-icons` | `Icon`, `IconProvider`, `ICON_NAMES`, the default Lucide set, individual icon sets, and the `glyphs` helpers. Install it directly when you only need icons. |
| `@neaguio/design-system-cli` | The `ds` command, installed as a dev dependency: `npm install -D @neaguio/design-system-cli`. |


The library is built and tested with Vite 8 and `vite-plugin-solid`; if you use TypeScript, 5.7 or newer is required:

```bash
npm install -D vite vite-plugin-solid@next
```

```ts
// vite.config.ts
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig({ plugins: [solid()] });
```

## Use

```tsx
import { Button, Card, TextField } from "@neaguio/design-system";

export function Subscribe() {
  return (
    <Card title="Newsletter">
      <TextField label="Email" type="email" />
      <Button variant="primary">Subscribe</Button>
    </Card>
  );
}
```

- **Styles load with the code.** Every entry point imports the tokens and global styles, and each component imports its own stylesheets, so there is no separate CSS import and your bundle only carries the CSS of the components you use. Your bundler needs to handle CSS imports (Vite does).
- **Dark mode:** set `data-theme="dark"` on `<html>`, or render `<ThemeSwitcher />`.
- **Customizing:** override the `--ds-*` CSS variables in your own stylesheet. The [Create](https://design-system.sentimentbox.workers.dev/#/create) page generates a full theme.
- **Overriding component styles:** the library's CSS is in a cascade layer, `@layer ds`, so any rule of yours that is not in a layer wins over it, whatever its specificity or load order (`<Button class="wide">` with `.wide { padding-inline: 32px }`). Broad rules reach inside components too, so keep resets such as `* { margin: 0 }` in a layer ordered before the library's with `@layer reset, ds;`, placed before the library's CSS loads (a `<style>` in `index.html`, or the top of a stylesheet imported before the first component).
- **Fonts:** the tokens name General Sans, DM Sans and JetBrains Mono with system fallbacks. Font files are not bundled; load them from [Fontshare](https://www.fontshare.com/fonts/general-sans) and [Google Fonts](https://fonts.google.com/specimen/DM+Sans), or self-host them.
- **SSR:** the package has a `solid` export condition with JSX-preserving source, which `vite-plugin-solid` uses to compile it for the server (SolidStart works without extra configuration). Other tools get the compiled browser build.

### Icons

Components draw icons through `<Icon name="search" />`, using Lucide names. Lucide is bundled; swap the whole app to another set with a provider:

```tsx
import { IconProvider } from "@neaguio/design-system-icons";
import { tabler } from "@neaguio/design-system-icons/sets/tabler"; // also: phosphor, remix, hugeicons

<IconProvider set={tabler}><App /></IconProvider>;
```

### Entry points

| Import | Contents |
| --- | --- |
| `@neaguio/design-system` | Every component, hook and type |
| `@neaguio/design-system/<component>` | One component module, e.g. `button`, `data-table`, `prompt-input`: the same exports (and types) as the root, under the same names |
| `@neaguio/design-system-icons` | The icon layer: `Icon`, `IconProvider`, `ICON_NAMES`, `ICON_LIBRARIES`, `lucide`, and the icon types |
| `@neaguio/design-system-icons/sets/<set>` | One extra icon set: `tabler`, `phosphor`, `remix`, `hugeicons` |
| `@neaguio/design-system-icons/glyphs` | Individual Lucide glyph strings used by components and custom `Icon` fallbacks |
| `@neaguio/design-system-icons/Icon` | The lean fallback-aware `Icon` used inside components; most apps should use the root export instead |

A component subpath is the component's file name in kebab-case; components that come in parts export all of them (`Table`, `TableRow`, … from `/table`; `Toaster` and `toast` from `/toast`). Production builds tree-shake the root import just as well, so use the subpaths when the dev server matters: Vite's dev server pre-bundles each import path it sees, without tree-shaking, so importing `Button` from the root loads the whole library (one pre-bundled file of about 380 KB) and all of its stylesheets (about 120), where `@neaguio/design-system/button` loads about 3 KB and a dozen stylesheets. They also help bundlers that ignore `sideEffects`. Both import styles can be mixed; they share the same modules.

```tsx
import { Button } from "@neaguio/design-system/button";
import { PromptInput, type PromptInputMessage } from "@neaguio/design-system/prompt-input";
```

## The `ds` CLI (for you and your agents)

The separate CLI package provides a zero-dependency `ds` command that answers "which component, and how?" without reading source or scraping docs. Install it as a dev dependency, then run `npx ds`:

```bash
npx ds template login-01 --json     # the components a template is built from, in order, required or optional
npx ds component TextField --json   # one component's contract: import, props, variants, tokens
npx ds docs suggest "settings page with email field and save"
npx ds docs lookup Button --json
npx ds docs list --category forms
npx ds tokens primary
```

An agent working in an app that uses this package runs the first two. `ds template` and `ds component` (aliases: `ds block`, `ds templates`, `ds docs template`, `ds docs component`) read `packages/cli/index.json`, generated from the components' source and the docs' block examples and committed with the CLI package, so the answer never depends on parsing anything at run time; `--json` output is described by [`packages/cli/schema.json`](packages/cli/schema.json). `ds list` and `ds search <term>` find the right name first, and cover templates as well as components.

The docs site also serves an [`llms.txt`](https://design-system.sentimentbox.workers.dev/llms.txt).

## Versioning

The packages follow [semantic versioning](https://semver.org) and share a version. While they are `0.x`, a minor release may contain breaking changes; they are listed in the [changelog](CHANGELOG.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the repository layout, tests and the release process.

## License

[MIT](LICENSE)
