# Changelog

All notable changes to this package are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package uses [semantic versioning](https://semver.org) (pre-1.0: breaking changes bump the minor version).

## [Unreleased]

### Added

- `PromptInput` can drive a real send. `onSubmit` may return a Promise: while it is pending the form is `aria-busy`, read-only and cannot send twice; the text and attachments are cleared when it resolves and kept when it rejects. The error goes to the new `onSubmitError(error, message)`; without it the error is re-thrown, so a failing send is never swallowed.
- `PromptInput` text and attachments are controllable: `value`/`defaultValue`/`onValueChange` and `files`/`defaultFiles`/`onFilesChange` (also the way to add files from outside the field, e.g. a page-wide drop). A successful send reports `""` and `[]` through the change handlers.
- `PromptInput` `onFilesRejected(files, "max-files")`: files over `maxFiles` (still 5 by default) are reported instead of dropped silently.
- `PromptInput` `actions`: extra actions right before the submit button. As a function it receives `{ submit(handler?), canSend() }` (type `PromptInputActionsApi`), so a second send action such as "Interrupt and send" sends the draft with the same busy/clear/keep rules, also while streaming.

### Changed

- Smaller package: about 1.4 MB unpacked instead of 2.7 MB, and 316 KB packed instead of 553 KB. Source maps are no longer shipped (the JS is unminified and `lib/solid/` is plain JSX, so it stays readable when debugging). Each stylesheet now ships once in `lib/`, and the `solid` build imports it from there. The `ds` CLI's registry is minified and moves from `cli/registry.json` to `lib/registry.json`.
- `PromptInput` clears the field after `onSubmit` returns (a microtask later for synchronous handlers), not before it is known whether the send worked. `onSubmit` is typed `(message) => unknown`.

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
