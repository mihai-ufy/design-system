# Changelog

All notable changes to this package are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package uses [semantic versioning](https://semver.org) (pre-1.0: breaking changes bump the minor version).

## [Unreleased]

### Added

- `NativeSelect` takes `fullWidth`. It still fills its container by default, like the other form fields; `fullWidth={false}` sizes the select to its options (for example in a toolbar).
- `Textarea` can be named with `aria-label` or `aria-labelledby` instead of a visible `label`, like `TextField`. One of the three is required.
- `Card` takes `href` to render the whole card as a link (`<a class="ds-card">`, with the interactive hover and focus styles); `target` and `rel` pass through.
- `BreadcrumbLink` with `onClick` and no `href` renders a `<button type="button">` styled like the links, for navigation driven by app state instead of URLs.
- Missing prop and option types are exported from the package root: `AspectRatioProps`, `BadgeProps`, `BreadcrumbProps`, `BreadcrumbLinkProps`, `ButtonGroupProps`, `ButtonGroupSeparatorProps`, `CardProps`, `CarouselContentProps`, `CarouselItemProps`, `CarouselButtonProps`, `CollapseSize`, `CollapseGroupItem`, `ContextMenuProps`, `FieldProps`, `FieldControlProps`, `InputOtpProps`, the `Menubar*Props` types, `NativeSelectProps`, `NativeSelectOption`, `NativeSelectGroup`, `TableProps`, `TableSectionProps`, `TableCellProps`, `TableHeaderCellProps`, `ToastType`, `ToggleGroupProps` and `ToggleGroupItem`.

### Changed

- Smaller package: about 1.4 MB unpacked instead of 2.7 MB, and 316 KB packed instead of 553 KB. Source maps are no longer shipped (the JS is unminified and `lib/solid/` is plain JSX, so it stays readable when debugging). Each stylesheet now ships once in `lib/`, and the `solid` build imports it from there. The `ds` CLI's registry is minified and moves from `cli/registry.json` to `lib/registry.json`.

### Fixed

- iOS Safari no longer zooms the page when a form field gets focus: on touch screens (`pointer: coarse`) the text in text fields, textareas, native selects, input groups, comboboxes, the command menu search, the feedback comment box and the chat input is at least 16px. Desktop sizes are unchanged. The floor is the new `--ds-text-control-min` token (`0px`, `16px` on touch screens).
- `Label` wrapping a text input, textarea or select (instead of using `for`) puts the control on its own full-width row under the label text. It used to squeeze it into one centered row next to the text. Checkboxes and radios still sit inline.
- `Field`'s label sits 4px above its control, like `TextField`, `Textarea` and `Combobox`; it was 8px. Horizontal fields keep the 8px gap between the label column and the control.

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
