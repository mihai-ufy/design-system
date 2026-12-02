# Changelog

All notable changes to this package are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package uses [semantic versioning](https://semver.org) (pre-1.0: breaking changes bump the minor version).

## [Unreleased]

### Added

- Per-component entry points: `import { Button } from "@neaguio/design-system/button"` (also `/data-table`, `/prompt-input`, … one per component module, named after it in kebab-case). Each exports what the root exports from that module, types included, and loads the tokens and base styles itself. With `vite-plugin-solid`, which does not pre-bundle the package, a dev server loads about 20 modules for `Button` from its subpath instead of about 360 from the root (cold first load about 0.2 s instead of 0.5 s). They also help bundlers that ignore `sideEffects`. The root entry is unchanged.
- `ToolHeader` takes a `detail` (the command or file a call works on), shown after the name in monospace and truncated, with the full text as its tooltip.
- `ToolState` gains `interrupted` for calls that never got a result (an interrupted or replayed session): a neutral "Interrupted" badge without the spinner that `input-available` shows forever.
- `ToolOutput` takes a `language` label; without it, string output is labelled `text` instead of `json`.
- `Questionnaire` takes `disabled` and `busy` (locks the controls, `aria-busy`, Submit shows a spinner) and an `actions` slot for extra buttons such as "Decline". When `onSubmit` returns a Promise the form stays busy until it settles, so answers cannot be sent twice.
- Tabs: `class` prop for the root element.
- Menu: `triggerVariant` and `triggerSize` style the trigger with any Button variant and size, without passing internal `ds-btn` classes through `triggerClass`.
- Modal: `onSubmit` wraps the body and actions in one `<form>`, so a `type="submit"` button in `actions` submits the fields in the body without a `form=` id.
- `NativeSelect` takes `fullWidth`. It still fills its container by default, like the other form fields; `fullWidth={false}` sizes the select to its options (for example in a toolbar).
- `Textarea` can be named with `aria-label` or `aria-labelledby` instead of a visible `label`, like `TextField`. One of the three is required.
- `Card` takes `href` to render the whole card as a link (`<a class="ds-card">`, with the interactive hover and focus styles); `target` and `rel` pass through.
- `BreadcrumbLink` with `onClick` and no `href` renders a `<button type="button">` styled like the links, for navigation driven by app state instead of URLs.
- Missing prop and option types are exported from the package root: `AspectRatioProps`, `BadgeProps`, `BreadcrumbProps`, `BreadcrumbLinkProps`, `ButtonGroupProps`, `ButtonGroupSeparatorProps`, `CardProps`, `CarouselContentProps`, `CarouselItemProps`, `CarouselButtonProps`, `CollapseSize`, `CollapseGroupItem`, `ContextMenuProps`, `FieldProps`, `FieldControlProps`, `InputOtpProps`, the `Menubar*Props` types, `NativeSelectProps`, `NativeSelectOption`, `NativeSelectGroup`, `TableProps`, `TableSectionProps`, `TableCellProps`, `TableHeaderCellProps`, `ToastType`, `ToggleGroupProps` and `ToggleGroupItem`.
- `PromptInput` can drive a real send. `onSubmit` may return a Promise: while it is pending the form is `aria-busy`, read-only and cannot send twice; the text and attachments are cleared when it resolves and kept when it rejects. The error goes to the new `onSubmitError(error, message)`; without it the error is re-thrown, so a failing send is never swallowed.
- `PromptInput` text and attachments are controllable: `value`/`defaultValue`/`onValueChange` and `files`/`defaultFiles`/`onFilesChange` (also the way to add files from outside the field, e.g. a page-wide drop). A successful send reports `""` and `[]` through the change handlers.
- `PromptInput` `onFilesRejected(files, "max-files")`: files over `maxFiles` (still 5 by default) are reported instead of dropped silently.
- `PromptInput` `actions`: extra actions right before the submit button. As a function it receives `{ submit(handler?), canSend() }` (type `PromptInputActionsApi`), so a second send action such as "Interrupt and send" sends the draft with the same busy/clear/keep rules, also while streaming.

### Changed

- Components no longer bundle the whole Lucide set (96 glyphs, about 4.4 KB gzipped) to draw a few icons. Each one imports only the glyphs it draws, as fallbacks for the active set, so an app using `Select` alone ships about 4 KB less JS. `IconProvider` sets and overrides still apply by name. The full Lucide map is bundled only when the app uses the public `Icon`, `useIconSet`, `resolveIcon` or `lucide`.
- `Reasoning` without a `duration` and without having streamed (e.g. a replayed log) is labelled "Reasoning" instead of the invented "Thought for a few seconds".
- Smaller package: about 1.4 MB unpacked instead of 2.7 MB, and 316 KB packed instead of 553 KB. Source maps are no longer shipped (the JS is unminified and `lib/solid/` is plain JSX, so it stays readable when debugging). Each stylesheet now ships once in `lib/`, and the `solid` build imports it from there. The `ds` CLI's registry is minified and moves from `cli/registry.json` to `lib/registry.json`.
- Terminal: `maxHeight` also takes a CSS length string ("50vh", "none"); numbers are still pixels. The panel is now a flex column, so with `maxHeight="none"` a Terminal stretched by its parent (e.g. `flex: 1`) gives the space to the scroll area.
- `PromptInput` clears the field after `onSubmit` returns (a microtask later for synchronous handlers), not before it is known whether the send worked. `onSubmit` is typed `(message) => unknown`.

### Fixed

- Tabs: when no item has `content`, only the tab strip renders. Previously every item got an empty, padded panel, and the selected one was an extra tab stop.
- Modal: a Button `trigger` is no longer nested inside a focusable `role="button"` span (two tab stops, one interactive element inside another). The wrapper is presentational and forwards focus to the Button, as in AlertDialog. A text trigger is now a real button, so Enter and Space open the modal.
- `MessageScroller` keeps following the end when content grows without a DOM change (an image or embed finishing loading): it now also observes the size of its content. The rows sit in a new `.ds-message-scroller__content` wrapper inside the viewport, which carries the column layout and gap.
- `Questionnaire` reads `items` once per change instead of on every access, so items written inline in JSX no longer rebuild their prompt and label elements on each render step.
- iOS Safari no longer zooms the page when a form field gets focus: on touch screens (`pointer: coarse`) the text in text fields, textareas, native selects, input groups, comboboxes, the command menu search, the feedback comment box, the chat input, the questionnaire answer field and the prompt input is at least 16px. Desktop sizes are unchanged. The floor is the new `--ds-text-control-min` token (`0px`, `16px` on touch screens).
- `Label` wrapping a text input, textarea or select (instead of using `for`) puts the control on its own full-width row under the label text. It used to squeeze it into one centered row next to the text. Checkboxes and radios still sit inline.
- `Field`'s label sits 4px above its control, like `TextField`, `Textarea` and `Combobox`; it was 8px. Horizontal fields keep the 8px gap between the label column and the control.

## [0.3.0] - 2026-12-02

First release published to npm.

### Added

- Per-component entry points: `import { Button } from "@neaguio/design-system/button"` (also `/data-table`, `/prompt-input`, … one per component module, named after it in kebab-case). Each exports what the root exports from that module, types included, and loads the tokens and base styles itself. With `vite-plugin-solid`, which does not pre-bundle the package, a dev server loads about 20 modules for `Button` from its subpath instead of about 360 from the root (cold first load about 0.2 s instead of 0.5 s). They also help bundlers that ignore `sideEffects`. The root entry is unchanged.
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
