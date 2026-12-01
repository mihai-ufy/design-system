# Solid 2.0 ecosystem: what we can build the design system on

Checked against the npm registry on 2026-12-01. "Ready" means the `latest` dist-tag declares a peer dependency on `solid-js ^2` and `@solidjs/web ^2`. Peer ranges are not runtime verification, so smoke-test anything before adopting it.

Solid 2.0 is stable (`solid-js@2.0.4`). We already use it with `@solidjs/web` and `vite-plugin-solid@3.0.0-next.27`.

## Headless components: pick Kobalte

| Library | Solid 2 status | Notes |
|---|---|---|
| **@kobalte/core 2.0.0** | **Ready** (`latest`) | Unstyled, accessible primitives: Tabs, Tooltip, Switch, Collapsible, Dialog, Select and others. This covers the pages in our nav (Tabs, Tooltip, Switch, Collapse, TextField). |
| @zag-js/solid | Only `next` (2.0.0-next.4, needs rc.19 or later) | `latest` (1.49) is Solid 1. This is the engine behind Ark UI. A state-machine approach with wide coverage, but pre-release. |
| @ark-ui/solid | Not ready | `latest` 5.40 is Solid 1. Its `next` tag (6.0.0-next.0) is presumably the Solid 2 line, but I didn't verify that. |
| corvu (`@corvu/*`) | Not ready | Peer is `solid-js ^1.8` and there is no next tag. Skip it, or revisit later. It covers Dialog, Drawer, Popover and Tooltip. |
| solid-ui | Not applicable | A copy-paste shadcn port built on Kobalte and corvu. Its code targets Solid 1. |

**Recommendation:** use Kobalte 2.0.0 as the behaviour and accessibility layer. Wrap each primitive in our own styled component driven by `tokens.css`. Keep Zag `next` as the fallback for components Kobalte lacks, such as combobox, date-picker or color-picker.

## Utilities (solid-primitives)

The `@solid-primitives/*` packages are released as `latest` with Solid 2 peers. They ship a `solid-1` tag for the old line. Verified ready:

- `utils` 7.0.1
- `event-listener` 3.0.0
- `media` 4.0.0
- `resize-observer` 4.1.0
- `active-element` 3.0.1
- `keyed` 3.0.0
- `scheduled` 2.1.0
- `storage` 5.0.1
- `i18n` 3.0.1
- `transition-group` 2.0.0

Use these for theme and media-query handling, focus tracking, animation, and so on. Check each package individually, because I didn't survey the rest.

## Tooling

- **Build:** `vite-plugin-solid` 3.x (`next`). The `latest` 2.11 is Solid 1 only. We're already on 3.0.0-next.27.
- **Testing:** `@solidjs/testing-library@next` (1.0.0-rc.2) supports Solid 2. `latest` 0.8 is Solid 1.
- **Storybook:** `storybook-solidjs-vite` 10.7.4 declares `solid-js ^1.8 || ^2.0`, so it supports Solid 2. The older `storybook-solidjs` is pinned to Solid 1.9, so avoid it.
- **Routing:** `@solidjs/router` 2.0.1 is ready. Our docs site uses a tiny hash router, so we could adopt this later.

## Other libraries

| Need | Option | Status |
|---|---|---|
| Icons | `solid-icons` 2.0.0 | Ready (`>=1.7 \|\| ^2`) |
| Icons | `lucide-solid` | Peer `^1.4.7`, so not ready |
| Data fetching | `@tanstack/solid-query` 6.0.0-rc.6 | Solid 2 on the `rc` tag. `latest` 5.x is Solid 1 |
| Tables | `@tanstack/solid-table` 9.3.1 | Peer `>=1.3`. It may work, but I haven't verified it |
| Virtual lists | `@tanstack/solid-virtual` | Peer `^1.3`, so not ready |
| Forms | `@tanstack/solid-form` (`alpha` 2.0.0-alpha.3 only), `@modular-forms/solid`, `@felte/solid` | Not ready. Plan to write our own field/validation layer on Solid 2 primitives |
| Transitions | `solid-transition-group` | Not ready. Use `@solid-primitives/transition-group` 2.0.0 |
| Positioning | `@floating-ui/dom` | Framework-agnostic. Kobalte already uses it |

## Suggested stack

1. **Behaviour and accessibility:** `@kobalte/core` 2.0.0.
2. **Styling:** our CSS variables in `tokens.css`, plus CSS files per component, as we do now.
3. **Utilities:** `@solid-primitives/*`.
4. **Docs and testing:** `storybook-solidjs-vite` (optional, since we have a docs site) and `@solidjs/testing-library@next`.
5. **Icons:** `solid-icons`, or our own SVG components for the Icons page.

## Risks

- Many libraries (corvu, Zag/Ark, TanStack Form and Virtual, lucide) are still Solid 1 only. Before adding one, check its peers with `npm view <pkg> peerDependencies`.
- `vite-plugin-solid` 3 and the testing library are on pre-release tags.
- Solid 2 changed the reactivity APIs (async primitives, `omit` instead of `splitProps`). Solid 1 snippets and docs for third-party libraries may not apply.

## Next steps

- Prototype one Kobalte-based component (Switch or Tabs) in `src/components` to validate Kobalte against our Solid 2 setup.
- Decide whether we need Storybook, or whether the docs site is enough.
