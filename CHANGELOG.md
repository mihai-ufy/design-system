# Changelog

All notable changes to this package are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package uses [semantic versioning](https://semver.org) (pre-1.0: breaking changes bump the minor version).

## [Unreleased]

### Added

- `ToolHeader` takes a `detail` (the command or file a call works on), shown after the name in monospace and truncated, with the full text as its tooltip.
- `ToolState` gains `interrupted` for calls that never got a result (an interrupted or replayed session): a neutral "Interrupted" badge without the spinner that `input-available` shows forever.
- `ToolOutput` takes a `language` label; without it, string output is labelled `text` instead of `json`.
- `Questionnaire` takes `disabled` and `busy` (locks the controls, `aria-busy`, Submit shows a spinner) and an `actions` slot for extra buttons such as "Decline". When `onSubmit` returns a Promise the form stays busy until it settles, so answers cannot be sent twice.
- Tabs: `class` prop for the root element.
- Menu: `triggerVariant` and `triggerSize` style the trigger with any Button variant and size, without passing internal `ds-btn` classes through `triggerClass`.
- Modal: `onSubmit` wraps the body and actions in one `<form>`, so a `type="submit"` button in `actions` submits the fields in the body without a `form=` id.

### Changed

- `Reasoning` without a `duration` and without having streamed (e.g. a replayed log) is labelled "Reasoning" instead of the invented "Thought for a few seconds".
- Smaller package: about 1.4 MB unpacked instead of 2.7 MB, and 316 KB packed instead of 553 KB. Source maps are no longer shipped (the JS is unminified and `lib/solid/` is plain JSX, so it stays readable when debugging). Each stylesheet now ships once in `lib/`, and the `solid` build imports it from there. The `ds` CLI's registry is minified and moves from `cli/registry.json` to `lib/registry.json`.
- Terminal: `maxHeight` also takes a CSS length string ("50vh", "none"); numbers are still pixels. The panel is now a flex column, so with `maxHeight="none"` a Terminal stretched by its parent (e.g. `flex: 1`) gives the space to the scroll area.

### Fixed

- Tabs: when no item has `content`, only the tab strip renders. Previously every item got an empty, padded panel, and the selected one was an extra tab stop.
- Modal: a Button `trigger` is no longer nested inside a focusable `role="button"` span (two tab stops, one interactive element inside another). The wrapper is presentational and forwards focus to the Button, as in AlertDialog. A text trigger is now a real button, so Enter and Space open the modal.
- `MessageScroller` keeps following the end when content grows without a DOM change (an image or embed finishing loading): it now also observes the size of its content. The rows sit in a new `.ds-message-scroller__content` wrapper inside the viewport, which carries the column layout and gap.
- `Questionnaire` reads `items` once per change instead of on every access, so items written inline in JSX no longer rebuild their prompt and label elements on each render step.

## [0.3.0] - 2026-12-02

First release published to npm.

### Added

- Published as `@neaguio/design-system`, with entry points `.`, `./icons` and `./icons/<set>` (`tabler`, `phosphor`, `remix`, `hugeicons`).
- Compiled ES modules with source maps and TypeScript declarations that resolve under `moduleResolution: "bundler"` and `"nodenext"`.
- A `solid` export condition with JSX-preserving source, so `vite-plugin-solid` compiles the library for SSR and hydration (SolidStart).
- Per-component stylesheets with `sideEffects` metadata: bundles only carry the CSS of the components they use.
- The `ds` CLI is installed with the package (`npx ds docs lookup Button`).

### Changed

- Package exports point at the compiled `lib/` build instead of the TypeScript sources.
- `solid-js` and `@solidjs/web` are peer dependencies (`^2.0.0`); `@kobalte/core` remains a regular dependency.
- The package is built with TypeScript 7 and Vite 8. Supported tooling for apps: Vite 8 and TypeScript 5.7 or newer (Solid 2's own type declarations need TypeScript 5.7).

[Unreleased]: https://github.com/mihai-ufy/design-system/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/mihai-ufy/design-system/releases/tag/v0.3.0
