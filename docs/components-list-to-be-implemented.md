# Components list to be implemented

Run 1 of the series. Inventory made against the shadcn/ui catalog (67 components, fetched
from `ui.shadcn.com/sitemap.xml`, 2026-12-22) and the MUI Material UI catalog, compared
with what `packages/core/src/index.ts` exports. This repository is a SolidJS design
system, not a React port: every name below is judged on whether the *behaviour* already
exists under another name here, not on the upstream name.

## Headline finding

shadcn/ui is essentially **covered**. Almost every shadcn entry already exists, often
under its Solid name (Modal = Dialog, Collapse = Collapsible, Scroller = Scroll-area,
EmptyState = Empty, Toast = Sonner, TextField = Input, KeyboardInput = Kbd,
ContextCard = Hover-card, Menu = Dropdown-menu, Drawer covers Sheet, Radio = Radio-group,
and the AI set — Message, MessageScroller, Attachment, Bubble, Marker, Questionnaire,
Trace — is already implemented). Do not rebuild those. The genuine gaps are **MUI-only**
components this system has no equivalent for, plus two shadcn/MUI overlaps to confirm
rather than assume.

## Status key

- **Missing** — no component and no equivalent. Build it.
- **Partial** — an equivalent covers most of it; build only the missing behaviour, or
  extend the existing component.
- **Covered** — equivalent exists; no work. Listed so later runs do not redo it.

## Missing (build, in this order)

| # | Component | Source | Why first / notes |
|---|---|---|---|
| 1 | **Chip** | MUI | ✅ **Run 1 (this run).** Interactive, deletable, selectable label with icon/avatar slots. `Badge` is display-only; `Combobox`/`MultiSelect` draw private chips, not a reusable one. Small, no overlay/floating work. |
| 2 | **Rating** | MUI | ✅ **Run 2 (this run).** Star rating input: keyboard-operable `radiogroup` of `role="radio"` stars, `precision={0.5}` half steps, `max` capped at 10, `readOnly`/`disabled`. No equivalent anywhere. |
| 3 | **Stepper** | MUI | ✅ **Run 3 (this run).** Multi-step progress: horizontal + vertical, `alternativeLabel`, linear by default (`nonLinear` to jump), completed checks, active-step `content`. No equivalent; `Progress`/`Gauge` are single-value meters. |
| 4 | **IconButton** | MUI | ✅ **Run 4 (this run).** Icon-only button with a guaranteed square hit area (32/40/48px), `default`/`primary`/`danger` tonal variants and `circle`/`square` shapes, `aria-label` forwarded, `type` always `"button"`. No longer wrap an `<Icon>` in `Button` by hand. |
| 5 | **Link** | MUI | ✅ **Run 5 (this run).** `ButtonLink` is button-styled (padding, fill, fixed height); `Link` is an inline text anchor — `color`/`underline`/`size` variants, no chrome, safe-`href` and `target="_blank"` guards as in `ButtonLink`. |
| 6 | **AppBar** (Navbar) | MUI | ✅ **Run 6 (this run).** `<header>` with start slot, `title` and right-hand `actions`; `position` static/sticky/fixed/absolute (static default), `color` default/primary/secondary/inherit, `variant` elevation/outlined, `elevation` clamped 0–24 onto the three shadow steps. T-79 shipped a docs navbar, not a library component. |
| 7 | **BottomNavigation** | MUI | ✅ **Run 7 (this run).** `<nav>` of equal-width destinations (icon + label), `aria-current="page"` and a top indicator on the selected one; arrows/Home/End move focus only (activation on press), single tab stop, `showLabels` (default: active only, as in MUI), `position` static/fixed. No equivalent (`Tabs` is content, not navigation chrome). |
| 8 | **SpeedDial** | MUI | ✅ **Run 8 (this run).** Floating action button that expands into labelled action buttons in flow beside it (`direction` up/down/left/right, first action nearest the button) — no portal/`layer`/`floating` work: the actions are ordinary buttons in a flex stack, so there is no viewport to flip into. Disclosure semantics: `aria-expanded`/`aria-controls`, Escape closes and returns focus, an action press runs it, closes and returns focus; controlled-or-uncontrolled `open`, custom `icon`/`openIcon`. |
| 9 | **ImageList** | MUI | ✅ **Run 9 (this run).** `<ul>` of `<li>` tiles fed by an `items` array: `standard` crops tiles to `rowHeight` (`object-fit: cover`), `quilted` honours per-item `rows`/`cols` spans, `masonry` uses CSS columns so images keep natural heights; captions overlay grid tiles and sit under masonry images, safe-`href` links a tile, `cols`/`gap`/`rowHeight` clamp and src-less items drop out. No equivalent; `Carousel` is sequential, not a grid. |
| 10 | **List** | MUI | ✅ **Run 10 (this run).** `<ul>` container with `ListItem` / `ListItemButton` rows, `ListItemIcon`/`ListItemAvatar`/`ListItemText` slots, `ListSubheader` headings and `ListDivider` rules (full/middle/inset); `dense` via context, `disablePadding`/`disableGutters`, `secondaryAction` slots, and a `List` nests inside a `ListItem`. `Item` stays the lone row. |
| 11 | **Container / Grid** | MUI | ✅ **Run 11 (this run).** `Stack` is flex-only, so the row was built, not closed as Covered: `Container` caps and centers at a breakpoint (`maxWidth` sm/md/lg/xl, fluid by default, no `xs` — there is no xs width token) with gutters, and `Grid`/`GridItem` give 12 equal CSS-grid tracks with mobile-first spans (`xs` below 640px, then `sm`/`md`/`lg`/`xl` up to 1280px) and a `spacing` gap. |
| 12 | **Paper** | MUI | ✅ **Run 12 (this run).** Bare elevated surface, not Covered-by-Card: `Card` is flat, bordered, title/footer/link-specific and shadowless. `Paper` is a `<div>` with the `--ds-surface` background and an `elevation` 0–24 bucketed onto the three `--ds-shadow-*` steps (0 none, 1–2 small, 3–8 medium, 9–24 large, default 1), `variant="outlined"` (border only, ignores elevation) and `square` corners. No padding, title or footer — the elevation itself is the point. |

## Re-audit after run 18 (run 19)

The Missing and Partial tables were cleared at run 18, so run 19 re-checked the MUI catalog
against the exports instead of picking a row. One MUI-only component was missing from the
original inventory entirely:

| # | Component | Source | Why |
|---|---|---|---|
| 19 | **MobileStepper** | MUI | ✅ **Run 19 (this run).** Compact stepper for narrow hosts: Back/Next around a `variant` indicator (dots, "n of steps" text, or a progress bar with that text). Default buttons disable at the first/last step, so the index only ever moves one step at a time; custom `backButton`/`nextButton` replace the defaults wholesale. Controlled-or-uncontrolled `activeStep`/`defaultActiveStep` with `onChange`/`onBack`/`onNext`, degenerate-prop guards. No `linear` prop: with only Back/Next there is no jump to make non-linear, so boundary disabling is unconditional — unlike `Stepper`, whose steps are individually pressable. |

What was checked and left alone: `Form` stays deferred (no form-state library), colour picker / sonner extras stay deferred until asked for, MUI X stays out of scope, and `Toolbar` is not a gap — `AppBar` owns the top bar and `Stack`/`ButtonGroup` cover a plain action row. Every other MUI/shadcn entry already has a component or an equivalent under another name.

## Re-audit after run 19 (run 20)

Run 19 cleared the tables, but its re-audit missed one MUI-only component: `SpeedDial`'s
main button is an *expanding* FAB, not a standalone one, so the plain floating action
button was still missing. Re-checking the MUI catalog against the exports found it:

| # | Component | Source | Why |
|---|---|---|---|
| 20 | **Fab** | MUI | ✅ **Run 20 (this run).** Standalone floating action button: filled and elevated at 40/56/64px (`size` sm/md/lg), `variant` circular/rounded/extended (extended carries a label), `color` primary/secondary/default, `disableElevation`. `IconButton` is small and tonal, `Button` is rectangular, `SpeedDial` expands — none is a plain elevated FAB. Button-only (`type` always `"button"`, only boolean `true` disables/flattens, blank children draw nothing); placement is the host's layout, not a prop — MUI places it the same way. |

What was checked and left alone: `Button` already has `loading` (no `LoadingButton`), `Box`
stays a plain `div` (Stack/Container/Paper cover layout), `Form` stays deferred (no
form-state library), colour picker / sonner extras stay deferred until asked for, MUI X
stays out of scope, and the `Dialog`/`Card` sub-parts (titles, actions, media) stay
children of their parents rather than standalone components. Every other MUI/shadcn
entry already has a component or an equivalent under another name.

## Re-audit after run 20 (run 21)

Run 20 cleared the tables, but its re-audit missed one more MUI-only component:
`Timeline` was absent from the original inventory entirely. Re-checking the MUI
catalog against the exports found it:

| # | Component | Source | Why |
|---|---|---|---|
| 21 | **Timeline** | MUI | ✅ **Run 21 (this run).** A chronological sequence on a rail: `TimelineItem` rows with a `TimelineSeparator` (`TimelineDot` joined by `TimelineConnector` lines), a `TimelineContent` and an optional `TimelineOppositeContent` (typically a date) on the other side of the rail. `position` right/left/alternate/alternate-reverse (rail on the other side; parts render by role, not DOM order), `size` small (24px dots) / large (32px), dot `variant` filled/outlined and `color` inherit/primary/secondary/info/success/error/warning/grey. `Stepper` is actionable progress, not history, and nothing else draws a rail. End connectors are hidden at the first/last item; unknown `position`/`size`/`variant`/`color` read as the defaults and blank parts draw nothing. |

What was checked and left alone: `Masonry` is not built — `ImageList` already covers the column layout for images, and a generic CSS-columns wrapper would add a second home for the same idea; `Backdrop`/`Portal`/`ClickAwayListener` stay internal (overlays already own their backdrop and dismissal through `layer`/`dialog`); `FormControl`/`FormGroup`/`FormLabel`/`FormHelperText` stay covered by `Field`/`Label`/`ErrorMessage`; the transitions (`Fade`/`Grow`/`Slide`/`Zoom`) stay out — they are animation wrappers, and `Collapse`/`presence` already cover the one transition with state. `Form` stays deferred (no form-state library), colour picker / sonner extras stay deferred until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a component or an equivalent under another name.

## Re-audit after run 21 (run 22)

Run 21 cleared the tables, but its re-audit still left one MUI-only component
dismissed on a conflation: `Toolbar` was called "not a gap" because `AppBar`
owns the top bar and `Stack`/`ButtonGroup` cover a plain action row. Re-checking
against the exports found the sized inner bar itself was missing — `AppBar`
hardcodes its own start/title/actions row and `Drawer` only has a private header
div, and neither `Stack` nor `ButtonGroup` has a height/gutter contract:

| # | Component | Source | Why |
|---|---|---|---|
| 22 | **Toolbar** | MUI | ✅ **Run 22 (this run).** The inner bar of an app bar or drawer, and a sized action row on its own: a flex row centred on a 56px line (64px from the 640px breakpoint), 48px when `variant="dense"`, with horizontal gutters (16px, 24px from 640px) that `disableGutters` drops. It draws no surface, shadow or border — the host supplies those, as in MUI — and blank children draw nothing. Unknown `variant` reads as `"regular"` and only boolean `true` disables the gutters. |

What was checked and left alone: `FormControlLabel` is covered — `Checkbox`, `Switch` and `Radio` already take a `label` (and hint) inline, so no separate wrapper is needed; `Step`/`StepLabel`/`StepContent`/`StepConnector`/`StepButton` stay covered by `Stepper`'s array-driven steps (each step already takes `description`, `icon` and active-step `content`); `ImageListItemBar` is covered by `ImageList`'s `title`/`subtitle` captions; `TableSortLabel` is covered by `DataTable`'s sortable headers; `SnackbarContent` by `Toast`; and `Hidden` stays out — responsive hiding is a layout concern `Grid`'s breakpoint spans already answer, not a component. `Form` stays deferred (no form-state library), colour picker / sonner extras stay deferred until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a component or an equivalent under another name.

## Re-audit after run 22 (run 23)

Run 22 cleared the tables, but its re-audit still left one MUI-only component
dismissed on a conflation: `FormGroup`/`FormLabel`/`FormHelperText` were called
"covered by `Field`/`Label`/`ErrorMessage`". Re-checking against the exports
found `Field` is one labelled control with a render-prop wiring, and no
`fieldset`/`legend` grouping existed anywhere (only `Questionnaire`'s private
one), so a named set of `Checkbox`/`Switch` children with a shared hint or
error had no home:

| # | Component | Source | Why |
|---|---|---|---|
| 23 | **FormGroup** | MUI | ✅ **Run 23 (this run).** A native `<fieldset>` with a `<legend>` for `label`, a `hint` or `error` linked with `aria-describedby` (error replaces the hint, `role="alert"`), `row` for a wrapping row and `disabled` on the whole fieldset — `FormLabel`/`FormHelperText` folded into `label`/`hint`/`error`. Blank `label`/hint/error draw nothing, only boolean `true` counts for `row`/`disabled`, blank children draw nothing. `Radio` stays the array-driven single choice; `Field` stays the single labelled control. |

What was checked and left alone: `FormControl` stays covered by `Field` (single-control wiring, id, required and disabled propagation) — `FormGroup` deliberately does not add a context-propagation wrapper around children, whose own props stay theirs; `InputBase` stays out (every field here is already a styled control); `MenuList`/`MenuItem` stay parts of the overlay menu system (`menuBase`), and `TableContainer` is `Table`'s built-in scroll region. `Form` stays deferred (no form-state library), colour picker / sonner extras stay deferred until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a component or an equivalent under another name.

## Re-audit after run 23 (run 24)

Run 23 cleared the tables, but its re-audit still left one MUI entry unaccounted for
in the catalog check: `NumberField` is marked "New" on the MUI all-components page
and is absent from the original inventory entirely. Re-checking the MUI catalog
against the exports found it:

| # | Component | Source | Why |
|---|---|---|---|
| 24 | **NumberField** | MUI | ✅ **Run 24 (this run).** A numeric field with stepper buttons: type a number, or move it by `step` with the up/down buttons, ArrowUp/ArrowDown, PageUp/PageDown (ten steps) and Home/End. Typing keeps partial text ("-", "1.") until blur commits the clamped, rounded value; `onChange` reports the parsed value as typed. `min` (default 0), `max` (default unbounded), `step` (default 1) and `decimalScale` (default derived from `step`), `size` sm/md/lg, label/hint/error as on `TextField`, prefix/suffix, controlled-or-uncontrolled `value`/`defaultValue`, and degenerate-prop guards. `TextField` is free text and `Slider` is a track; neither steps a number. |

What was checked and left alone: `TransferList` stays a composition demo — MUI itself says transfer lists are built by composition from `List`, `ListItemButton` and `Checkbox`, all present here, so there is nothing to add but a wrapper for that arrangement; `Masonry` stays out — a generic CSS-columns wrapper would be a second home for the column layout `ImageList`'s `masonry` variant already draws, and `Grid` covers the fixed-track case; `TextareaAutosize` stays covered by `Textarea`, which already grows with its content; `Popper`, `Portal`, `Backdrop` and `ClickAwayListener` stay internal (the `floating`/`layer` helpers own them), and `NoSsr`, `CssBaseline`, `InitColorSchemeScript` and `useMediaQuery` are SSR/theme/hooks, not components. `Form` stays deferred (no form-state library), colour picker / sonner extras stay deferred until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a component or an equivalent under another name.

## Re-audit after run 24 (run 25)

Run 24 cleared the tables, but its re-audit still left one MUI entry unaccounted for
in the catalog check: `SwipeableDrawer` is absent from the original inventory entirely.
Re-checking the MUI catalog against the exports found it:

| # | Component | Source | Why |
|---|---|---|---|
| 25 | **SwipeableDrawer** | MUI | ✅ **Run 25 (this run).** `Drawer` is the non-swipeable panel: no drag closes or opens it. `SwipeableDrawer` follows a touch/pen drag of the panel towards its edge (snap back, or close past a third of the panel or on a flick past 0.3 px/ms) and opens from an invisible edge strip (`swipeAreaWidth`, default 20px); mouse drags never swipe and the body still scrolls vertically. `disableSwipeToOpen`/`disableSwipeToClose` (only boolean `true`) and `side` as on `Drawer`, with degenerate-prop guards. |

What was checked and left alone: the remaining MUI top-level entries are internals
(`Backdrop`, `Portal`, `Popper`, `ClickAwayListener`, `CssBaseline`, `NoSsr`,
`useMediaQuery`) or utilities/hooks, and their sub-parts stay parts of their parents
(`CardMedia`/`CardHeader`/`DialogTitle` and friends are `Card`/`Modal` children,
`Tab`/`TabPanel` and `Step*` are array-driven, `TableContainer` is `Table`'s built-in
scroll region, `PaginationItem` is `Pagination`'s own button). `Masonry`, `Box` and
`TransferList` stay out for the reasons given in runs 20–24. `Form` stays deferred
(no form-state library), colour picker / sonner extras stay deferred until asked for,
and MUI X stays out of scope. Every other MUI/shadcn entry already has a component or
an equivalent under another name.

## Re-audit after run 25 (run 26)

Run 25 cleared the tables, but its re-audit still left one MUI entry dismissed on a
conflation: `Masonry` was called "a second home for the column layout `ImageList`'s
masonry variant already draws". Re-checking against the exports found `ImageList` only
lays out *image tiles* — an `items` array with `src`, captions and link behaviour — and
`Grid` is a fixed-track grid whose rows stretch to the tallest cell, so a wall of
cards, articles or media blocks at their natural heights had no home:

| # | Component | Source | Why |
|---|---|---|---|
| 26 | **Masonry** | MUI | ✅ **Run 26 (this run).** Children flow top-to-bottom through CSS columns at their natural heights (never split across a column break, DOM order kept), with mobile-first column counts — `cols` as the base, `xs`/`sm`/`md`/`lg`/`xl` overriding it from 640/768/1024/1280px up, defaulting to 1/2/3/4/5 — and a pixel `spacing` gap. It draws no surface, border or padding; degenerate counts leave their level unset and a bad `spacing` reads as 12. |

What was checked and left alone: `Box` stays a plain `div` (Stack/Grid/Container/Paper/Masonry cover layout), `Hidden` stays out (hiding by breakpoint is a layout concern the breakpoint props here and in `Grid` answer per item, and MUI deprecated it), `TransferList` stays a composition demo (MUI itself builds it from `List`, `ListItemButton` and `Checkbox`), and `Backdrop`/`Portal`/`Popper`/`ClickAwayListener` stay internal (the `floating`/`layer` helpers own them). `Form` stays deferred (no form-state library), colour picker / sonner extras stay deferred until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a component or an equivalent under another name.

## Re-audit after run 26 (run 27)

Run 26 cleared the tables, but its re-audit still left one MUI entry dismissed on a conflation:
`CardMedia`/`CardHeader`/`DialogTitle` and friends were called "`Card`/`Modal` children". Re-checking
against the exports found `Modal` does own its title/description/body/actions as props, but `Card` does
not own media: its `title` is a plain string and its `children` are unstyled, so a bare `<img>` in a card
gets no height or crop contract, and `AspectRatio` reserves a ratio but draws no image. The media block
itself was the gap:

| # | Component | Source | Why |
|---|---|---|---|
| 27 | **CardMedia** | MUI | ✅ **Run 27 (this run).** An image filling the width at a fixed `height` (default 180, clamped 40–480), cropped with `objectFit` (default "cover"), linkable as a whole with `href` — the same safe-`href` and `target="_blank"` guards as `Card`. `alt` falls back to `title`, then to `""`; only "eager" opts out of lazy loading; a blank `src` draws nothing. No surface or padding of its own, so it sits flush against a `padding="none"` card. |

What was checked and left alone: `CardHeader`/`CardActions`/`CardContent` stay hand-arranged children — `Card` already takes a `title` heading and a `footer` action row, and a header with an avatar slot is a layout a `Stack` draws; `Tab`/`TabPanel` stay array-driven in `Tabs`, `MenuList`/`MenuItem` stay in `Menu`'s entries, `SpeedDialAction`/`SpeedDialIcon` stay `SpeedDial`'s action array and custom `icon`/`openIcon`, and `Step*` stay `Stepper`'s array-driven steps (as before). `ToggleButton`/`ToggleButtonGroup` stay covered by `Toggle`/`ToggleGroup` (aria-pressed, single/multiple, roving), `TransferList` stays a composition of `List`/`ListItemButton`/`Checkbox`, `Box` stays a plain `div`, `Hidden` stays out, and `Backdrop`/`Portal`/`Popper`/`ClickAwayListener` stay internal. `Form` stays deferred (no form-state library), colour picker / sonner extras stay deferred until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a component or an equivalent under another name.

## Run 28 — first block run (no new component)

Runs 19–27 cleared every Missing/Partial row, but their components had no block
showcasing them: `Toolbar`, `Timeline`, `Fab`, `MobileStepper`, `NumberField`,
`FormGroup`, `Masonry`, `CardMedia`, `SwipeableDrawer` and `BottomNavigation`
appeared in no `src/docs/pages/blocks/library` file, so the catalog's newest
behaviour was only ever seen on its own docs page. This run therefore adds a
block instead of another component:

| # | Block | Why |
|---|---|---|
| 28 | **`app-07` — Photo journal app shell** (Application) | One coherent phone-width journal that puts the unshowcased components to work together: `Toolbar` + `Badge` + `IconButton` header, selectable `Chip` filters over a `Masonry` feed of `Card`/`CardMedia` entries, bookmark-to-`List` saved view, `Timeline` activity, `Rating` profile, and a `SpeedDial` over `BottomNavigation`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-07` answers with its 27 components in order. |

What was checked and left alone: `Fab`, `MobileStepper`, `NumberField`,
`FormGroup` and `SwipeableDrawer` stay unshowcased — each needs a host (a
quantity step, a grouped-control set, a drawer) a journal shell would force,
so a forced showcase would be worse than none. The `ai-04` preview overflow
Bombadil flagged against `vite preview` is a pre-existing build quirk (the
production build drops the token-only CSS files, so icon sizes collapse), not
a block bug: on the dev server, after `npm run build:lib`, `ai-04` renders at
16px icons and the full `blocks` Bombadil spec passes. Fixing the token-CSS
drop belongs to the build pipeline, not a block. Every other MUI/shadcn entry
already has a component or an equivalent under another name.

## Run 29 — second block run (no new component)

Run 28 left five of its components unshowcased: `Fab`, `MobileStepper`, `NumberField`,
`FormGroup` and `SwipeableDrawer`. This run therefore adds a block instead of another
component, and puts exactly those five to work together:

| # | Block | Why |
|---|---|---|
| 29 | **`app-08` — Bike repair booking** (Application) | One coherent phone-width booking that needs all five: a `SwipeableDrawer` (labelled “Choose bike” trigger, `side="start"`) picks the bike carried through the booking, step 1 pairs a `NumberField` (bikes, 1–6) with a `FormGroup` of priced `Checkbox` add-ons, a `MobileStepper` (`dots`, controlled) walks service → schedule → review with the total recomputed from the choices, and one extended `Fab` floats above the stepper — “Save draft” on steps 1–2, “Book now” on review, where the stepper's Next is disabled. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-08` answers with its 18 components in order. |

What was checked and left alone: no component was missing or partial — every Missing and
Partial row above is done, and with `app-08` every run 19–27 component now appears in a
block, so there is no unshowcased behaviour left to chase. The drawer trigger is a
labelled `Button`, not an icon-only `IconButton`: in the production preview the icon
glyphs collapse (the pre-existing token-CSS quirk noted at run 28), so an icon-only
trigger measured 0px wide there, while the labelled button measures 81.5×26px and opens
the drawer. `Form` stays deferred (no form-state library), colour picker / sonner extras
stay deferred until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry
already has a component or an equivalent under another name.

## Run 30 — third block run (no new component)

Run 29 cleared the run 19–27 components from the unshowcased list, but a fresh
count against `packages/cli/index.json` still left a cluster of top-level
components in no block at all: `AppBar`, `Stepper`, `DatePicker`,
`MultiSelect`, `Container`, `Grid`, `Stack`, `ToggleGroup`, `Note`, `Modal`,
`Tooltip` and `ButtonGroup` — 12 of the 139 never-shown exports, all of them
real components rather than sub-parts. A trip planner needs exactly that
cluster, in that order, so this run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 30 | **`app-09` — Weekend trip planner** (Application) | One coherent planner that needs all twelve: an `AppBar` (with a `Tooltip`/`IconButton` help affordance and a traveller `Badge`) over a `Container`/`Grid` layout, a dismissible `Note`, and a linear `Stepper` walking Destination (`TextField` + `DatePicker`, `ToggleGroup` pace) → Travellers (`MultiSelect` interests, `NumberField`, `ButtonGroup` budget) → Review, where the recomputed estimate is confirmed in a `Modal`. Back/Next stay disabled at the ends, so the stepper only ever moves one step at a time. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-09` answers with its 21 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done, and the remaining never-shown exports
are sub-parts of their parents (`Bubble*`, `Menubar*`, `Checkpoint*`, …),
internals (`Backdrop`, `Portal`, `useSidebar`, …) or plain utilities
(`lucide`, `parseAnsi`, …), none of which a block should showcase on its own.
`DatePicker` is pinned to `native={false}` so the popover calendar — not the
device picker — is what Bombadil exercises. `Form` stays deferred (no
form-state library), colour picker / sonner extras stay deferred until asked
for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a
component or an equivalent under another name.

## Run 31 — fourth block run (no new component)

Run 30 cleared the obvious never-shown cluster, but a fresh count against the
exports still left sixteen real, top-level components in no block at all:
`ImageList`, `AspectRatio`, `AvatarGroup`, `ButtonLink`, `Drawer`,
`SplitButton`, `StatusDot`, `ShowMore`, `Scroller`, `Skeleton`, `Spinner`,
`LoadingDots`, `TablePagination`, `Toggle`, `NativeSelect` and the `InputGroup`
family. A shared photo album needs exactly that cluster, so this run adds a
block instead of another component:

| # | Block | Why |
|---|---|---|
| 31 | **`app-10` — Shared album** (Application) | One coherent album that needs all sixteen: an `AspectRatio` hero over a searchable, sortable `ImageList` (standard/quilted/masonry), `InputGroup` search and `NativeSelect` sort, a `Toggle` for archived photos, a horizontal `Scroller` of `Chip` tags, `TablePagination`, a `Drawer` of contributors with `StatusDot`s, an `AvatarGroup`, a `SplitButton` share action, a `ButtonLink`, and an upload reporting progress through `Spinner`/`LoadingDots`/`Skeleton`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-10` answers with its 25 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. Bombadil against `vite preview` still
fails on `ai-04` (and only `ai-04`): the production build drops every token
`:root` rule, so `--ds-icon-size-*` is unset and icons fall back to their
intrinsic size — the pre-existing build-pipeline quirk noted at run 28, not a
block bug. Against the dev server (tokens present) the full `blocks` Bombadil
spec passes, and every block measures zero overflow at desktop, tablet and
phone widths. Refining the blocks while here: `app-09` overflowed a 390px
preview by 20px because a horizontal `Stepper`'s step button was `flex: none`,
so its labels could not wrap; the step now takes its share of the row and
labels wrap anywhere, and `app-09` fits. The remaining never-shown exports are
sub-parts of their parents, AI internals, hooks or plain utilities, none of
which a block should showcase on its own. `Form` stays deferred (no form-state
library), colour picker / sonner extras stay deferred until asked for, and MUI
X stays out of scope. Every other MUI/shadcn entry already has a component or
an equivalent under another name.

## Run 32 — fifth block run (no new component)

Run 31 cleared the obvious never-shown cluster, but a fresh count against the
exports still left a whole family in no block at all: the AI session
components — `Chat`, `ChatMessage`, `ChatInput`, `MessageScroller`, `Bubble`,
`Attachment`, `Marker`, `Trace`, `Subagent`, `FileTree`, `StackTrace`,
`AiContext`, `ModelSelector`, `Confirmation`, `Checkpoint` and `Questionnaire`
— plus `ContextCard`, `Feedback`, `Link` and `RelativeTimeCard`. An agent
session needs exactly that cluster, so this run adds a block instead of
another component:

| # | Block | Why |
|---|---|---|
| 32 | **`ai-07` — Agent session** (AI) | One coherent fix — an expired `refreshToken` — that needs all of them: a `Chat` thread (`ChatMessage`/`ChatInput`, a removable `Attachment`) with a `ModelSelector`/`ReasoningEffortSelector` and `AiContext` header, a `Marker` for the agent start, a `Confirmation` before the integration suite runs, a restorable `Checkpoint`, a `StackTrace` for the failed rotation, a `MessageScroller` of earlier tool output, a selectable `FileTree`, a completed `Subagent`, a `Trace` with a collapsible step and an external `TraceLink`, a `Bubble` summary, a `Questionnaire` to confirm the scope, and a `Feedback` form with a `RelativeTimeCard` and a `Link`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template ai-07` answers with its 49 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. Refining the CLI while here: the index
generator's `jsxUsages` dropped a no-attribute tag whose first child was an
expression (`<TimelineOppositeContent>{a.date}</TimelineOppositeContent>` in
`app-07`, `<ItemTitle>{x[0]}</ItemTitle>`, …) and never popped a closing tag
off its stack, so everything after a `<Show>`/`<For>` read as optional and
`ds template` under-reported (and mis-flagged) blocks it had already
generated. Both are fixed in `scripts/index/parse.mjs` (a `{` after a tag is a
child, and frames carry their name so closing tags pop them); the regenerated
index gains only the missed tags and flips the leaked `required: false` flags
to `true` — nothing disappears. Two regression tests cover both in
`packages/cli/test/index.test.mjs`. The remaining never-shown standalone
exports are the desktop/frame cluster (`Menubar`, `ContextMenu`, `Book`,
`Browser`, `Phone`), `Description`/`Label`/`ErrorMessage`, `ThemeSwitcher`
and the utilities `toast`/`createCopy`/`lucide` — a future block's cluster,
not one an agent session should force. `Form` stays deferred (no form-state
library), colour picker / sonner extras stay deferred until asked for, and MUI
X stays out of scope. Every other MUI/shadcn entry already has a component or
an equivalent under another name.

## Run 33 — sixth block run (no new component)

Run 32 left the desktop/frame cluster as the next never-shown group: `Menubar`
(with its sub-parts), `ContextMenu`, `Book`, `Browser` and `Phone`, plus the
form primitives `Description`/`Label`/`ErrorMessage`, `ThemeSwitcher`/
`ThemeToggle` and the `Toaster`/`toast` utilities. A reading desk needs
exactly that cluster, so this run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 33 | **`app-11` — Reading desk** (Application) | One coherent book in progress: a `Menubar` (File/Edit/View, with a checkbox, a density radio group and a Share submenu) edits the selected draft; a `ContextMenu` right-click menu works the draft list (rename/duplicate/delete); `Browser` and `Phone` previews render the same chapter at the menubar's density; a `Book` cover tracks the selection; a `Description` + `Label` + `ErrorMessage` editor's-note field validates before saving; and `ThemeSwitcher`/`ThemeToggle` plus `Toaster`/`toast` report every action. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-11` answers with its 28 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. Bombadil's `blocks` spec passes against
the dev server (after `npm run build:lib`), and `app-11` measures zero overflow
at desktop width. The remaining never-shown exports are AI sub-parts
(`AiContextContent`, `MessageBranch`, `QueueItem`, …), hooks/utilities
(`useSidebar`, `buildFileTree`, `parseAnsi`, …) or form-layout leftovers
(`InputGroupText`, `TableFooter`, `BreadcrumbEllipsis`) none of which a block
should showcase on its own. `Form` stays deferred (no form-state library),
colour picker / sonner extras stay deferred until asked for, and MUI X stays
out of scope. Every other MUI/shadcn entry already has a component or an
equivalent under another name.

## Run 34 — seventh block run (no new component)

Run 33 left only sub-parts, hooks and utilities never shown in a block. A fresh
count against `packages/cli/index.json` found fifteen component exports still in
no block: `Message`'s `MessageBranch`/`MessageAction`, `ChainOfThought`'s
`ChainOfThoughtSearchResults`, `InlineCitationSource`, `AiContextContent`,
`ChatInput` (only ever inside `Chat`'s `footer` prop, which the index generator
did not scan), `BreadcrumbEllipsis`, `ButtonGroupSeparator`, `InputGroupText` /
`InputGroupTextarea`, `ListItemIcon`, `TableFooter`, `CollapseGroup`,
`DirectionProvider` and `IconProvider`. A source review needs the first twelve,
so this run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 34 | **`app-12` — Source review** (Application) | One coherent review of an assistant's answer about the retention change: a `Breadcrumb` with a `BreadcrumbEllipsis`, a branchable `Message` (`MessageBranch` + `MessageAction`s, `InlineCitation` cards, a `ChainOfThought` with `ChainOfThoughtSearchResults`), a `Sources checked` list of `InlineCitationSource`s, an evidence `Table` with a `TableFooter` total, a pre-publish `List` of `ListItemIcon` rows, a reviewer `InputGroup` (`InputGroupTextarea` + `InputGroupText` count + `InputGroupButton`), a standalone `AiContextContent` in a `Card`, a standalone `ChatInput` for follow-ups, and a `ButtonGroup` decision split by a `ButtonGroupSeparator`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-12` answers with its 48 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. Refining the CLI while here: `readTag`
skipped `{...}` attribute values whole, so any component nested in a prop
(`footer={<ChatInput />}` in `ai-07`, `ModelSelectorBar` in `ai-02`, …) never
reached the index — `jsxUsages` now scans attribute expressions and inherits the
host's conditionality. The regenerated index gains only missed tags and flips
the leaked `required: false` flags to `true`; nothing disappears. One regression
test covers it in `packages/cli/test/index.test.mjs`. The three exports still in
no block are wrappers that need a host (`CollapseGroup`'s array, a
`DirectionProvider`/`IconProvider` subtree), not components a review block
should force. `Form` stays deferred (no form-state library), colour picker /
sonner extras stay deferred until asked for, and MUI X stays out of scope. Every
other MUI/shadcn entry already has a component or an equivalent under another
name.

## Run 35 — eighth block run (no new component)

Run 34 left only wrappers that need a host: `CollapseGroup`, `DirectionProvider`
and `IconProvider`, plus the AI sub-parts only ever seen inside their parents
(`QueueSection`, `SourcesList`, `TestSummary`, `TestRow`, `ToolStatus`,
`SubagentTool`). A launch console needs exactly those, so this run adds a block
instead of another component:

| # | Block | Why |
|---|---|---|
| 35 | **`app-13` — Launch console** (Application) | One coherent bilingual launch handoff that needs all of them: an LTR/RTL switch driving a `DirectionProvider` (a `useDirection` readout, a mirrored row, `Tabs` and a `SuggestionList` inside it), a `CollapseGroup` of launch notes, an `IconProvider` subtree overriding one glyph (with a `useIconSet` readout), standalone `QueueSection`s for pending/completed handoff steps, a `SourcesList`, a `TestSummary` + `TestRow` run, and `ToolStatus` badges beside a `SubagentTool`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-13` answers with its 17 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The `useDirection`/`useIconSet` hooks are
demonstrated inside the block but, like `createCopy`/`toast`, are functions rather
than JSX, so the CLI index does not count them; the remaining never-shown exports
are parsers, constants, hooks or `QueueItem` (drawn by `QueueSection` itself),
none of which a block should showcase on its own. `Form` stays deferred (no
form-state library), colour picker / sonner extras stay deferred until asked
for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a
component or an equivalent under another name.

## Run 36 — ninth block run (no new component)

Run 35 left only functions, hooks, values and constants unshown. A fresh count
against `packages/cli/index.json` (276 exports, 68 templates) found fifteen
exports in no block, and only one of them is JSX: `QueueItem`, drawn only
inside `Queue`/`QueueSection`. The rest are helpers a triage screen calls
rather than renders, so this run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 36 | **`ai-08` — Diagnostics console** (AI) | One failed deploy, triaged end to end: a `SidebarProvider` whose `useSidebar` readout follows the `SidebarTrigger`, a follow-up queue of standalone `QueueItem` rows (toggle/remove, attachments), a `Terminal` whose `parseAnsi` spans are shown beside it, a `parseStackTrace` summary over a `StackTrace`, a `buildFileTree` count over a selectable `FileTree`, an icon picker driven by `ICON_NAMES`/`ICON_LIBRARIES`/`DEFAULT_ICON_LIBRARY` with `resolveIcon` reporting where each glyph resolved, and a `createCopy` report button plus `toast`/`Toaster` filing. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (`ds template ai-08`, 13 JSX parts — the helpers are calls and readouts, not JSX, so the index counts only the rendered parts). |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. Refining components while here:
`Icon.css` sized every icon off `--ds-icon-size-*` with no fallback, so when
the build drops the token `:root` rule (the run-28 build-pipeline quirk) an
icon fell back to its intrinsic 24-unit viewBox and blew previews out —
`ChainOfThought`'s chevron measured 317px in `ai-04`/`app-12` and `app-13`
overflowed by 43px. Each size now carries its token value as a px fallback
(`var(--ds-icon-size-sm, 16px)` and friends), so the tokens still win when
present and icons never go intrinsic; every block fits at 390/768/1280px and
the `blocks` Bombadil spec passes against the built preview. `Form` stays
deferred (no form-state library), colour picker / sonner extras stay deferred
until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry
already has a component or an equivalent under another name.

## Run 37 — tenth block run (no new component)

Run 36 cleared every export by *presence* — every name appears in some block's
source — but a fresh variant audit found the behaviours those exports exist for
still missing from every block: a range `Slider` tuple, `Combobox`
`allowCustomValue`, a vertical `nonLinear` `Stepper`, read-only `Rating`,
deletable `Chip` (`onDelete`), `Timeline` `position="alternate"` at `size="large"`,
`MobileStepper` `variant="text"`/`"progress"`, `NumberField` `decimalScale`,
`Paper` `variant="outlined"`, `CardMedia` `href`, `Toolbar` `variant="dense"` with
`disableGutters`, a sticky `AppBar` with `elevation`, `IconButton` `shape="circle"`
beside `"square"`, `Link` `color`/`underline`, `ToggleGroup` `type="multiple"`,
`FormGroup` `row`/`error`, a `Fab` at `size="lg"`, and `BottomNavigation`
`showLabels`. A used-car search needs all of them at once, so this run adds a block
instead of another component:

| # | Block | Why |
|---|---|---|
| 37 | **`app-14` — Used-car marketplace** (Application) | One coherent search that needs all of them: a sticky `AppBar` (`elevation={2}`) with circle/square `IconButton`s over a dense, gutterless `Toolbar`; a `Paper` outlined filter stack (range `Slider`, free-solo `Combobox`, multiple `ToggleGroup`, `NumberField` `decimalScale={0}`) whose restrictions become deletable `Chip`s; listing `Card`s with `CardMedia` `href`, read-only half-step `Rating`s and heart toggles; an alternate/large `Timeline` history for the selected car; a `MobileStepper` `progress` buying flow ending in a `FormGroup` `row` offer (`decimalScale={2}`, error under 85% of asking); a vertical `nonLinear` `Stepper` sell checklist; an extended `size="lg"` `Fab`; a `showLabels` `BottomNavigation`; and a dismissible `Note` with an `icon` and a coloured `Link`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-14` answers with its 30 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done, and all 276 exports already appear in a
block by name; this run closes the *variant* gap instead, not a presence gap.
`MobileStepper` `variant="text"` stays unexercised (the buying flow uses
`"progress"`; `"text"` is a one-word change of the same indicator), and
`Masonry` breakpoint counts and `SwipeableDrawer` `disableSwipeTo*` stay as in
their docs pages. The `blocks` Bombadil spec passes against the dev server and
the block measures zero horizontal overflow at 390/768/1280px (content ~3,450px
tall, so the stage scrolls vertically). `Form` stays deferred (no form-state
library), colour picker / sonner extras stay deferred until asked for, and MUI X
stays out of scope. Every other MUI/shadcn entry already has a component or an
equivalent under another name.

## Run 38 — eleventh block run (no new component)

Run 37 closed the *first* variant audit, but a component-scoped re-audit of the
blocks against `packages/cli/index.json` still left a cluster of behaviours
only ever seen on docs pages: `MobileStepper` `variant="text"`, `Masonry`
breakpoint column counts, `SwipeableDrawer` `disableSwipeToOpen` /
`disableSwipeToClose`, `Tabs` `variant="underline"`, `Accordion`
`type="multiple"`, `CollapseGroup` `type="single"`, `ToggleGroup`
`type="single"` at `size="lg"` in a vertical orientation, `CardMedia`
`loading="eager"` / `objectFit="contain"`, `Progress` / `Gauge` at `size="lg"`
with `showValue`, `Skeleton` `shape="text"` / `"circle"` with `static`,
`Spinner` determinate at `size="lg"` with `color="current"`, `InputOtp`
`type="number"`, `Textarea` `resize="none"` with `autoResize`, `Text` `h1` /
`h2` / `h5` at `size="2xl"` / `inherit`, `Button` `shape="pill"`, `Item`
`variant="muted"` / `"outline"` with `ItemMedia` `icon` / `image`,
`BubbleReactions` `side="top"`, `ChatMessage` `role="user"` / `"system"`,
`MessageScroller` `defaultScrollPosition="end"`, `Marker` `variant="border"`,
`Attachment` `variant="card"`, `Menu` `placement="top-end"`, `Popover`
`placement="top"`, `Tooltip` `placement="left"` / `"right"`, `Field`
`orientation="horizontal"`, `Radio` `size="sm"` vertical, `Switch` `size="lg"`,
`Checkbox` `size="sm"` with `indeterminate`, `Avatar` `shape="square"`,
`Badge` `size="lg"` `mono`, `StatusDot` tones, `List` `dense` with
`ListDivider` `variant="middle"`, `Container` `disableGutters`, `Grid`
`justify` / `align`, `Paper` `square`, `Stepper` `alternativeLabel`, and
`Note` tones beyond `info`. A holiday-stay booking needs that cluster at
once, so this run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 38 | **`app-15` — Holiday stay booking** (Application) | One coherent stay search that needs all of them: a breakpoint `Masonry` (`cols` 1 → `xs`/`sm`/`md`/`lg`/`xl` 1/2/2/3/3) of `Card`s with eager `CardMedia`, read-only `Rating`s and `Gauge`s; two `SwipeableDrawer`s — bottom filters (`disableSwipeToOpen`, trigger-only) with a vertical `ToggleGroup`, `Field` / `NativeSelect` / `Select` / `NumberField` / `Switch` / indeterminate `Checkbox` amenities, and end saved stays (`disableSwipeToClose`); a `MobileStepper` `variant="text"` booking flow (horizontal `Field`, `InputOtp` `type="number"`, `Textarea` `resize="none"` `autoResize`, review with `Stepper` `alternativeLabel`, `Progress` primary and `Gauge` primary); a host thread (`MessageScroller` `defaultScrollPosition="end"`, `ChatMessage` user/system/assistant, `Bubble`/`BubbleReactions` top and bottom, `Attachment` chip and card, `Marker` default/border, `Item` media); and FAQ `Accordion` multiple plus `CollapseGroup` single. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-15` answers with its 63 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done, and the remaining never-shown
*values* are defaults or second homes for a behaviour already drawn
(`BottomNavigation` `position="fixed"` would pin a bar to the preview
viewport rather than its stage, `Drawer` `side="bottom"` / `"left"` /
`"right"` are the same panel contract `SwipeableDrawer` already draws, and
`Tabs` `orientation="vertical"` is the same strip rotated). Refining the CLI
while here: `blank` and the `jsxUsages` scan read an apostrophe inside a
word ("host's" in `app-15`) as a string opener and swallowed the rest of
the file, so every component after it vanished from `packages/cli/index.json`;
a quote between two word characters now opens no string in either place, and
one regression test covers it in `packages/cli/test/index.test.mjs` — the
regenerated index is purely additive. The `blocks` Bombadil spec passes
against the built preview. `Form` stays deferred (no form-state library),
colour picker / sonner extras stay deferred until asked for, and MUI X stays
out of scope. Every other MUI/shadcn entry already has a component or an
equivalent under another name.

## Run 39 — twelfth block run (no new component)

Run 38 closed the *second* variant audit, but a component-scoped re-audit of the
blocks against the prop unions still left a cluster of axis and side behaviours
only ever seen on docs pages: `Tabs` `orientation="vertical"`, `Drawer` /
`SwipeableDrawer` physical `side="left"` / `"right"` (only `start`/`end`/
`bottom` had been drawn), `Calendar` / `DatePicker` `weekStart={1}`,
`SpeedDial` `direction="left"` / `"down"` (only the default `"up"` had been
drawn), `AppBar` `position="static"` with `color="secondary"` and
`variant="outlined"`, `Timeline` `position="alternate-reverse"` at
`size="small"` with `filled` dots, `Menu` `placement="left-start"`, `Popover`
`placement="left"`, `Grid` `justify="around"` / `align="end"`, `CardMedia`
`objectFit="scale-down"` / `"fill"`, `Link` `underline="hover"` / `"none"`,
`Text` `h6` / `em`, `Textarea` `resize="both"`, a vertical `ButtonGroup`, a
horizontal `Radio`, `Chip` `size="lg"` with an `avatar`, `Rating` `size="lg"`,
`Modal` `size="lg"` / `"sm"`, `Table` `size="lg"`, `Select` /
`NativeSelect` `size="lg"`, `Fab` `variant="rounded"` `color="secondary"` with
`disableElevation` beside `variant="circular"` `color="default"`, a vertical
`Scroller`, `Paper` `variant="elevation"` at `elevation={0}`, `Container`
`maxWidth="xl"` and `ThemeSwitcher` `defaultValue="light"`. A clinic day
needs that cluster at once, so this run adds a block instead of another
component:

| # | Block | Why |
|---|---|---|
| 39 | **`app-16` — Clinic day** (Application) | One coherent morning at a clinic that needs all of them: a secondary `AppBar` over a `Grid` of waiting/room pressure, vertical `Tabs` for Schedule (Monday-first `Calendar` + `DatePicker`, `alternate-reverse` `Timeline`), Patients (`Table` `size="lg"` and `Item` `as="li"` check-ins) and Rooms (`CardMedia` `scale-down`/`fill`, `Chip` with `avatar`, `Rating` `size="lg"`), physical left/right `Drawer`s for the patient record and day notes, `SpeedDial`s expanding left and down beside rounded/secondary and circular/default `Fab`s, and a `size="lg"` new-appointment `Modal` beside a `size="sm"` cancel `Modal`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 294 lines), and `ds template app-16` answers with its 57 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. `AppBar` `position="fixed"` /
`"absolute"` and `BottomNavigation` `position="fixed"` stay unexercised on
purpose: both pin to the viewport, not to the preview stage, so a block
would show a bar floating over other blocks rather than the behaviour itself
(the same reason run 38 left `BottomNavigation` `position="fixed"` alone).
`SpeedDial` `direction="right"` is the mirror of the `"left"` dial drawn here
(same row flex, opposite order), and `Calendar` `weekStart={0}` is the default
every other calendar already draws. The `blocks` Bombadil spec passes against
the built preview, and `app-16` measures zero horizontal overflow at
390/768/1280px (the vertical `Tabs` list caps at half the row and the
`Calendar` shrinks to its host, so neither pushes the panel out). No component
needed refining: the build surfaced no defect, and the only fixes were in
this block's own icon names and a `NativeSelect` `label` prop it does not take.
`Form` stays deferred (no form-state library), colour picker / sonner extras
stay deferred until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a component or an equivalent under another name.

## Run 40 — thirteenth block run (no new component)

Run 39 closed the *third* variant audit, but a component-scoped re-audit of the
blocks against the prop surfaces still left a cluster of behaviours only ever
seen on docs pages: a right-hand `Sidebar`, a `Menu` group with a circle
trigger, an `arrow` `Popover`, an `inverted` `toggle` `Tooltip`, a `success`
`Note`, `danger`/`info`/`neutral` `StatusDot`s, `success`/`warning` `Text`
colours, a `Grid` `justify="between"` / `align="center"`, `Capacity` `max` /
`segments`, a `Chart` with `xKey` and `formatValue` and no `grid`/`legend` /
`tooltip`, `TextField` / `NumberField` `prefix` / `suffix`, `Toggle`
`variant="outline"` at `size="sm"` / `"lg"`, a vertical `ResizablePanelGroup`,
`CodeBlock` `filename` / `lineNumbers` / `maxHeight`, a vertical `Carousel`,
`Pagination` `showLabels` / `siblings`, `Chat` user / assistant / system
messages, `Suggestion` `variant="primary"` / `"ghost"` at `size="md"`, an
`Attachment` `variant="chip"`, a linked `Bubble`, `Card` `variant="flat"` /
`"muted"`, a `DataTable` with `defaultSelected` and `filterColumn`, an
`AlertDialog` `variant="default"` and a `Modal` with `showClose={false}`. A
developer API console needs exactly that cluster at once, so this run adds a
block instead of another component:

| # | Block | Why |
|---|---|---|
| 40 | **`app-17` — API console** (Application) | One coherent console that needs all of them: a right-hand `Sidebar` (`side="right"`, `collapsible="none"`) beside a header with `StatusDot`s, a circle `Menu` with a grouped account menu, an `arrow` `Popover` and an `inverted` `toggle` `Tooltip`; a dismissible `success` `Note` over a `Grid` of `Capacity` (`max={5000}`, `segments={20}`) and a chartless-axes `Chart` (`xKey="day"`, `formatValue`, no grid/legend/tooltip) with a prefixed/suffixed `NumberField` quota; `Toggle`s and a prefixed/suffixed `TextField` for request settings; a vertical `ResizablePanelGroup` splitting a numbered, capped `CodeBlock` request from its response; a vertical `Carousel` of releases with labelled `Pagination`, an assistant `Chat` (`user`/`assistant`/`system`, `ChatInput`, `primary`/`ghost` `Suggestion`s) and a `Card` of a chip `Attachment` and linked `Bubble`; and an endpoint `DataTable` (`defaultSelected`, `filterColumn`) ending in a `default` `AlertDialog` and a `showClose={false}` `Modal`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-17` answers with its 52 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. `AppBar` `position="fixed"` /
`"absolute"`, `BottomNavigation` `position="fixed"` and `SpeedDial`
`direction="right"` stay unexercised on purpose, as in runs 38–39 (viewport
pinning / a mirror of the drawn `"left"` dial). The `blocks` Bombadil spec
passes against the built preview, and `app-17` measures zero horizontal
overflow at 390px and 1280px. No component needed refining: the build
surfaced a missing `Chart` import and two icon names (`activity`, `send`,
`key`) that do not exist in the icon sets — both were in this block only, and
mounting it caught them before the spec ran. `Form` stays deferred (no
form-state library), colour picker / sonner extras stay deferred until asked
for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a
component or an equivalent under another name.

## Run 41 — fourteenth block run (no new component)

Run 40 closed the *thirteenth* variant audit on string-literal prop values, but a
component-scoped re-audit of the blocks against the prop surfaces — this time
including props that are never a word in any block, not just unshown literal
values — still left a cluster of behaviours only ever seen on docs pages:
`Timeline` `position="right"` (only alternate forms had been drawn) with
`TimelineDot` colours `error`/`grey`/`info`, `ImageList` `variant="quilted"`
(with `rows`/`cols` spans), `SpeedDial` `direction="right"`, `MobileStepper`
custom `backButton`/`nextButton` on an uncontrolled `defaultActiveStep`,
`DatePicker` `formatOptions` with `clearable`, `ShowMore` custom
`moreLabel`/`lessLabel`, `SplitButton` `menuLabel`, `Pagination`
`defaultPage` beside `TablePagination` `defaultPage`/`defaultPageSize`,
`DataTable` controlled `sort` and a custom `emptyMessage`, `Table`
`plainHeaders`, `NativeSelect` `fullWidth={false}`, `Button` `fullWidth`, a
`Tooltip` with `openDelay`/`closeDelay`, and a `Link` with
`color="inherit"`. A courier's delivery day needs that cluster at once, so this
run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 41 | **`app-18` — Parcel delivery day** (Application) | One coherent route that needs all of them: a `Timeline` `position="right"` of the day's events with `TimelineDot`s in `primary`/`success`/`warning`/`error`/`info` and an outlined `grey` close, a `quilted` `ImageList` photo log, a reschedule card with a `clearable` `formatOptions` `DatePicker`, `ShowMore` notes and a `fullWidth` confirm, a `MobileStepper` on `defaultActiveStep` with caller-disabled custom Back/Next buttons beside a `direction="right"` `SpeedDial` and a `menuLabel` `SplitButton`, a `DataTable` with controlled `sort` and an empty failed-deliveries table with a custom `emptyMessage`, a `plainHeaders` route-legs `Table` with `TablePagination` defaults, and a `Pagination` on `defaultPage`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-18` answers with its 41 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done, and every exported component already
appears in a block. `AppBar` `position="fixed"`/`"absolute"`,
`BottomNavigation` `position="fixed"` and `SpeedDial` `direction="right"`'s
mirror cases stay unexercised on purpose, as in runs 38–40 (viewport pinning).
The remaining never-used props are callbacks and defaults that only a docs page
can show (`onBlur`, `onLayout`, `defaultPressed`, `defaultFilter`, …) rather
than a drawn behaviour, and `MobileStepper` `onBack`/`onNext` do not fire when
custom buttons replace the defaults — the block's buttons own the move.
The `blocks` Bombadil spec passes against the built preview, and `app-18`
measures zero horizontal overflow at 390/768/1280px. No component needed
refining: the first typecheck surfaced only this block's own wrong props
(`Card`/`NativeSelect` have no `description`/`label`), fixed in the block.
`Form` stays deferred (no form-state library), colour picker / sonner extras
stay deferred until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a component or an equivalent under another name.

## Run 42 — fifteenth block run (no new component)

Run 41 closed the *fourteenth* variant audit, but its re-audit dismissed the
remaining never-used props as "callbacks and defaults that only a docs page can
show". Re-checking the prop surfaces found drawn behaviours in that dismissal:
`Menubar` `loop={false}` (arrow keys stop at the ends), `SpeedDial` `icon` /
`openIcon` (custom closed/open glyphs) and a disabled action, `Card`
`interactive` (hover lift / focus ring around a button) beside a whole-card
`href` link, `ListSubheader` `sticky` with `ListItemText` `primaryNoWrap`,
`ShowMore` `defaultExpanded`, and the initial-on states `Toggle`
`defaultPressed`, `Switch` `defaultChecked` and `Checkbox` `defaultChecked`.
A tool library's loan desk needs exactly that cluster, so this run adds a block
instead of another component:

| # | Block | Why |
|---|---|---|
| 42 | **`app-19` — Tool library loan desk** (Application) | One coherent lending desk that needs all of them: a `loop={false}` `Menubar` (Loans/Catalogue/Members) with an `onValueChange` readout, a searchable catalogue whose `interactive` `Card`s hold a Borrow button beside a whole-card `href` safety-sheets card, an `Available only` `Toggle` that starts `defaultPressed` and filters the grid (with an `EmptyState` when nothing matches), a loan form whose deposit `Checkbox` and reminder `Switch` start `defaultChecked`, a `sticky` `ListSubheader`-grouped current-loans list with `primaryNoWrap` rows, a `defaultExpanded` `ShowMore` of the loan conditions, and an upward `SpeedDial` with custom `plus`/`chevron-down` icons and a disabled print action. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-19` answers with its 30 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done, and every exported component already
appears in a block. The remaining never-used props are genuinely internal or
callback-only (`dialog`'s `closeOnOutsidePress`/`modal`/`lockScroll`,
`hoverOverlay`'s `gutter`, `menuBase`'s `closeOnSelect`, `Resizable`'s
`onLayout`, `MobileStepper`'s `onBack`/`onNext` under custom buttons), and
`AppBar`/`BottomNavigation` `position="fixed"` stays unexercised on purpose
(viewport pinning, as in runs 38–41). The `blocks` Bombadil spec passes
against the built preview, and `app-19` measures zero horizontal overflow at
390/768/1280px. No component needed refining: the first typecheck surfaced
only this block's own wrong props (`DatePicker` has no `label`, `TextField`'s
`onChange` is event-based), fixed in the block. `Form` stays deferred (no
form-state library), colour picker / sonner extras stay deferred until asked
for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a
component or an equivalent under another name.

## Run 43 — sixteenth block run (no new component)

Run 42 closed the *fifteenth* variant audit, but its re-audit dismissed the
remaining never-used props as "internal or callback-only". Re-checking the prop
surfaces found drawn error behaviour in that dismissal: no block ever set
`error` on `TextField`, `Textarea`, `NumberField`, `Select` or `Radio`, or
`invalid` on `Checkbox`, `InputOtp`, `NativeSelect` or `InputGroup` — the only
`aria-invalid` in any block was app-11 hand-setting it on a raw input. A
registration form that validates on submit needs exactly that cluster, so this
run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 43 | **`app-20` — Workshop enrolment** (Application) | One coherent enrolment that validates on submit, using every field's own error/invalid surface: `TextField` `error` (name, email, dietary) with `hint`, a `Label` `required`/`disabled` pair over a disabled invoice field, `NumberField` `error` above four places, `Textarea` `resize="vertical"` with `hint`/`error`, `Field` `error`/`disabled` custom controls, `Select` `description`/`error`, `NativeSelect` `invalid`, `Radio` `hint`/`error`, a `DatePicker` `max` with an `ErrorMessage`, `InputOtp` `invalid` unlocking a disabled `InputGroup`, an `InputGroup` `invalid` coupon (`WELCOME10`), `Checkbox` `description`/`invalid` plus a disabled one, and a disabled `Switch`. Fixing a field clears its error immediately; the summary `ErrorMessage` `size="md"` counts what is left. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 134 lines), and `ds template app-20` answers with its 25 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done, and every exported component already
appears in a block. The remaining never-set props are genuinely internal,
callback-only or default-state ones (`on*` handlers, `open`/`defaultOpen`
controlled states, `class`/`style`) or viewport-pinning (`AppBar` /
`BottomNavigation` `position="fixed"`), as in runs 38–42. `Form` stays
deferred (no form-state library), colour picker / sonner extras stay deferred
until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry
already has a component or an equivalent under another name.

## Run 44 — seventeenth block run (no new component)

Run 43 closed the *sixteenth* variant audit, but a prop-surface re-audit — this time
counting boolean shorthand as usage, and named-union values separately — still left a
cluster of drawn behaviours only ever seen on docs pages: a `Chat` `threshold`, a
`PromptInput` that attaches files (`defaultFiles`, `maxFiles`, `accept`,
`onFilesChange`, `onFilesRejected`, `onSubmitError`) and streams (`status="streaming"`),
a `Queue` with renamed sections (`pendingLabel`/`completedLabel`) and an `empty`
state, `TestResults` opening on `defaultFilter="failed"` with `onTestSelect`, a
`StackTrace` starting with `defaultShowInternal`, a `MessageBranch` starting on
`defaultIndex={1}`, a `TraceCollapsibleContent` with `keepMounted`, a controlled
`ShowMore` `expanded`, `Bubble` `tinted`/`destructive` variants, and `required` on
`Checkbox`/`Radio`. A handoff review needs exactly that cluster at once, so this
run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 44 | **`ai-09` — Handoff review** (AI) | One coherent review of an assistant's diagnosis of a failing rotation test: a `Chat` with `threshold={140}` over a `PromptInput` starting with `session.log` attached (`maxFiles={2}`, `accept=".log,.txt"`, `onFilesChange`/`onFilesRejected` readouts, a submitted → streaming → ready send, a Stop, and a simulated failed send through `onSubmitError` with the draft kept); `TestResults` opening on `defaultFilter="failed"` with an `onTestSelect` readout beside a `StackTrace` with `defaultShowInternal`; a `Trace` whose collapsible keeps its details `keepMounted`; a `Message` opening on `MessageBranch` `defaultIndex={1}`; a `Queue` with `pendingLabel`/`completedLabel` and an `empty` state; `tinted`/`destructive` `Bubble`s; and a handoff checklist with `required` `Radio`/`Checkbox` gating the hand-over, plus a controlled `ShowMore` `expanded` driven by a `Switch`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 169 lines), and `ds template ai-09` answers with its 32 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done, and every exported component already
appears in a block. The remaining never-used props are genuinely internal,
callback-only or default-state ones (`on*` handlers, `open`/`defaultOpen`
controlled states, `class`/`style`, `rel` pass-throughs, `gutter`/`modal`/
`lockScroll` dialog internals), and `AppBar`/`BottomNavigation` `position="fixed"`
stays unexercised on purpose (viewport pinning, as in runs 38–43). The `blocks`
Bombadil spec passes against the built preview, and `ai-09` measures zero
horizontal overflow at 390/768/1280px. No component needed refining: the build
surfaced only this block's own unused `For` import, fixed in the block.
`Form` stays deferred (no form-state library), colour picker / sonner extras
stay deferred until asked for, and MUI X stays out of scope. Every other
MUI/shadcn entry already has a component or an equivalent under another name.

## Run 45 — eighteenth block run (no new component)

Run 44 closed the *seventeenth* variant audit, but a brace-aware re-audit of every
exported prop against all blocks — counting shorthand as usage, unlike the earlier
string scans — still left drawn behaviours only ever seen on docs pages: a
controlled `DataTable` `selected` with a fixed `pageSize`, image `Avatar`s
(`src`/`fallback`/`title`), `Entity` `src`/`action`, a `ButtonLink` with
`size`/`shape`/`prefix`/`suffix`/`fullWidth`, a `Gauge` with a non-100 `max`, a
`Calendar` `defaultValue` with a `locale`, `GridItem` `lg`/`xl` spans, `Chip`
`icon`/`disabled`, a controlled `Menubar` `value` with `MenubarItem` `href` /
`inset`, `MenubarCheckboxItem` `defaultChecked` and `MenubarRadioGroup`
`defaultValue`, a controlled `Popover` `open`, a controlled `Accordion` `value`,
a `TextField` `suffix`, `LoadingDots` `size="lg"`, per-item `TimelineItem`
`size`, a `NumberField` `readOnly`, a `Choicebox` `disabled` and a `Rating`
`max={3}`. A review desk where the host owns the state needs exactly that
cluster, so this run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 45 | **`app-21` — Records review desk** (Application) | One coherent triage desk that needs all of them: an `Entity` reviewer with an image `src` and a refresh `action` over a three-star `Rating` (`max={3}`), a controlled `Menubar` (open-menu state, an `href`/`inset` item, a `defaultChecked` checkbox, a `defaultValue` radio group) driving the queue view, a `TextField` `suffix` filter plus an `icon` `Chip` and a `disabled` `Chip`, a selectable `DataTable` on controlled `selected` with `pageSize={4}` whose rows carry image `Avatar`s, a controlled `Popover` summary of the selection, a `Gauge` bounded at `max={20}` beside one with `showValue={false}`, a `Calendar` on `defaultValue` with `locale="en-GB"`, a controlled `Accordion`, and a record `Drawer` with a read-only `NumberField`, a `disabled` `Choicebox`, per-item `TimelineItem` sizes and a full-width pill `ButtonLink` with prefix/suffix icons. Layout uses `GridItem` `lg`/`xl` spans. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 219 lines), and `ds template app-21` answers with its 42 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The remaining never-used props are
genuinely internal, callback-only or default-state ones (`on*` handlers,
`defaultOpen`/`open` on disclosures already drawn uncontrolled, `name`/`value`
form plumbing, `target`/`rel` pass-throughs, `class`/`style`), and
`AppBar`/`BottomNavigation` `position="fixed"` stays unexercised on purpose
(viewport pinning, as in runs 38–44). The `blocks` Bombadil spec passes against
the built preview, and `app-21` measures zero horizontal overflow at
390/768/1280px. No component needed refining: the first typecheck surfaced
only this block's own unused `Badge` import, fixed in the block.
`Form` stays deferred (no form-state library), colour picker / sonner extras
stay deferred until asked for, and MUI X stays out of scope. Every other
MUI/shadcn entry already has a component or an equivalent under another name.

## Run 46 — nineteenth block run (no new component)

Run 45 closed the *eighteenth* variant audit, but its re-audit dismissed the
remaining never-used props as "default-state ones (`open`/`defaultOpen`)".
Re-checking the prop surfaces with a corrected JSX-only scan (shorthand
attributes at the end of an opening tag, e.g. `disableGutters`, were being
missed) found drawn behaviours in that dismissal: no block ever *controlled*
a disclosure's `open` — `ChainOfThought`, `Plan`, `Reasoning`, `Sources`,
`Task`, `Tool`, `Subagent`, `TraceCollapsible`, `Collapse` and
`CollapseGroup` all opened themselves — nor set the initial-state props
`ModelSelector`/`ReasoningEffortSelector` `defaultValue`,
`FileTree` `defaultExpanded` or `PromptInput` `defaultValue`, the
busy/streaming flags `Plan`/`Terminal` `streaming`, `MessageScroller`
`busy` or `Questionnaire` `busy`, or the sub-part fields `ToolHeader`
`detail`, `ToolOutput` `language`, `Subagent` `error`, `Message` `avatar`,
`ChainOfThoughtStep` `icon`, `Checkpoint` `active` and full
`InlineCitationSource` title/url/description/meta. A live agent run whose
reviewer owns the state needs exactly that cluster, so this run adds a block
instead of another component:

| # | Block | Why |
|---|---|---|
| 46 | **`ai-10` — Live run, pinned by the reviewer** (AI) | One coherent run still streaming, where host state decides everything: nine `Switch`es control `open` on the `ChainOfThought` (with a custom step `icon`), `Plan` (`streaming`), `Reasoning` (custom `label`), `Sources`, `Task`, `Tool` (`ToolHeader` `detail`, `ToolOutput` `language="yaml"`), `Subagent` (`error`) and `TraceCollapsible`, plus a controlled `Collapse` and `CollapseGroup` (`value`, `size="lg"`) beside a `disabled` locked note. The run restarts from `ModelSelector`/`ReasoningEffortSelector` `defaultValue`s, `FileTree` `defaultExpanded` opens only `src`/`src/routes`, a `Terminal` streams, a `MessageScroller` runs `busy` with `autoScroll={false}`, `threshold={48}` and a named jump button, the latest `Message` carries an image `avatar` and a `disabled` `MessageAction`, a `ContextCard` opens `placement="top"` at once as an `href` link, an `InlineCitationCard` opens at once over full `CitationSource` fields (repeated as a standalone `InlineCitationSource`), `AiContext` opens `placement="top-end"`, the `PromptInput` starts from `defaultValue` with a render-function `actions` slot, the `Questionnaire` runs `busy` with a still-enabled `actions` Decline, and the current `Checkpoint` is `active`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 299 lines), and `ds template ai-10` answers with its 58 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The remaining never-used props are
callbacks, `name`/`value` form plumbing, `target`/`rel` pass-throughs and
`aria-*` attributes, or the `defaultOpen` initial-state equivalents of the
controlled forms drawn here; `AppBar`/`BottomNavigation`
`position="fixed"` stays unexercised on purpose (viewport pinning, as in
runs 38–45). The `blocks` Bombadil spec passes against the built preview
(60s), and `ai-10` measures zero horizontal overflow at 390px and 1280px.
No component needed refining: the first typecheck surfaced only this block's
own unquoted hyphenated style key, fixed in the block.
`Form` stays deferred (no form-state library), colour picker / sonner extras
stay deferred until asked for, and MUI X stays out of scope. Every other
MUI/shadcn entry already has a component or an equivalent under another
name.

## Run 47 — twentieth block run (no new component)

Run 46 closed the *nineteenth* variant audit, but its re-audit dismissed the
remaining never-used props as "callbacks, `name`/`value` form plumbing,
`target`/`rel` pass-throughs and `aria-*` attributes, or the `defaultOpen`
initial-state equivalents of the controlled forms drawn there". Re-checking
the prop surfaces with a JSX-only scan (shorthand attributes at the end of an
opening tag, plus data-array options) found drawn behaviours in that
dismissal: no block ever *initialised* a control from a saved value —
`Menubar` `defaultValue`, `Stepper` `defaultActiveStep`, `Combobox` /
`MultiSelect` / `DatePicker` / `InputOtp` / `ToggleGroup` /
`BottomNavigation` `defaultValue` — nor disabled a whole control or a single
option (`DatePicker` / `InputOtp` / `ToggleGroup` / `Tabs` / `Menu` /
`SpeedDial` / `Fab` / `IconButton` / `Tooltip` `disabled`, `Radio` /
`Choicebox` option `disabled`, `AccordionItem` / `FormGroup` / `ListItem` /
`ListItemButton` `disabled`, a disabled `BottomNavigation` item), nor drew
`Breadcrumb` `label`, a `wrap`ping `Table`/`TableHeaderCell`/`TableCell`, an
explicit `ButtonGroupSeparator` `orientation` in a vertical group, a
`ResizableHandle` `disabled`, or `Feedback` `label`/`placeholder` /
`RelativeTimeCard` `locale`/`now`. A shared front-desk terminal needs
exactly that cluster at once, so this run adds a block instead of another
component:

| # | Block | Why |
|---|---|---|
| 47 | **`app-22` — Front-desk terminal, admin-locked** (Application) | One coherent terminal that restores the admin's saved defaults on load and locks what staff may not change: a `Breadcrumb` with a `label` and a `Menubar` opening on `defaultValue="display"`, a `Stepper` starting at `defaultActiveStep={2}`, a `Combobox`, `MultiSelect`, `DatePicker`, `InputOtp`, `ToggleGroup` and `BottomNavigation` (one item `disabled`) all initialised from `defaultValue`, then the locked half — `disabled` `DatePicker`/`InputOtp`/`Menu`/`Tooltip`/`IconButton`/`Fab`/`SpeedDial`/`Tabs`/`ToggleGroup`/`FormGroup`, a `disabled` `Radio` group and a `Radio`/`Choicebox` with a `disabled` option, a `disabled` `AccordionItem`, `dense`/`disableGutters` `ListItem`s and a `disabled` `ListItemButton`, a vertical `ButtonGroup` split by an `orientation="horizontal"` `ButtonGroupSeparator`, a `wrap`ping `Table` with wrapped header and body cells, a `disabled` `ResizableHandle`, and `Feedback` with a custom `label`/`placeholder` beside a `RelativeTimeCard` pinned by `locale`/`now`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 299 lines), and `ds template app-22` answers with its 58 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The remaining never-used props are
callbacks, `name`/`value` form plumbing, `target`/`rel` pass-throughs,
`aria-*` attributes, or initial-open `defaultOpen`/`open` on `Popover`,
`Drawer`, `SpeedDial` and `Tooltip` — the same initial-state equivalents of
the controlled forms drawn in runs 45–46, and opening a modal drawer or a
popover at mount would fight the `Menubar` `defaultValue` already drawn
here; `AppBar`/`BottomNavigation` `position="fixed"` stays unexercised on
purpose (viewport pinning, as in runs 38–46). The `blocks` Bombadil spec
passes against the built preview (60s), and `app-22` measures zero
horizontal overflow at 390/768/1280px. No component needed refining: the
first typecheck surfaced only this block's own missing `For` import and
three icon names outside the catalog, fixed in the block.
`Form` stays deferred (no form-state library), colour picker / sonner
extras stay deferred until asked for, and MUI X stays out of scope. Every
other MUI/shadcn entry already has a component or an equivalent under another
name.

## Run 48 — twenty-first block run (no new component)

Run 47 closed the *twentieth* variant audit, but its re-audit dismissed the
remaining never-used props as "initial-open `defaultOpen`/`open` on `Popover`,
`Drawer`, `SpeedDial` and `Tooltip`". A per-component re-audit — a JSX tag scan
that handles template literals and nested elements, so a prop counts only when
set on that component, not on any other with the same name — found drawn
behaviours in that dismissal: no block ever *disabled* a menubar trigger, a
menubar checkbox/radio item, a context menu, a model or effort selector, a
number field, a rating, a questionnaire, a mobile stepper, an item, or a
`PromptInput`'s controlled files; nor *initialised* a `SidebarProvider`
closed, a `SpeedDial`, `Popover` or `Tooltip` open, or a `Plan`/`Task`/`Tool`/
`Sources`/`Subagent`/`TraceCollapsible` from `defaultOpen`; nor set
`NumberField` `defaultValue`, `Checkbox`/`Switch` `title`, `SwipeableDrawer`
`actions`, `IconProvider` `set`, or a `CommandMenu` `placeholder`. A shift
handover left settled needs exactly that cluster at once, so this run adds a
block instead of another component:

| # | Block | Why |
|---|---|---|
| 48 | **`app-23` — Handover, settled** (Application) | One coherent handover the outgoing shift left settled: a `SidebarProvider` starting `defaultOpen={false}`, a `Menubar` whose `Archive` trigger, checkbox and radio items are disabled beside a `MenubarSub` starting `defaultOpen`, disclosures left open/closed by `defaultOpen` (`Plan`/`Task` collapsed, `Tool`/`Sources`/`Subagent`/`TraceCollapsible` open), a `SpeedDial` starting `defaultOpen`, a `Popover` and `Tooltip` starting `defaultOpen`, and the locked half — `disabled` `ModelSelector`/`ReasoningEffortSelector`/`NumberField` (`defaultValue={12}`)/`Rating`/`PromptInput` (controlled `files`, `defaultValue`)/`Questionnaire`/`MobileStepper`/`ContextMenu`/`Item`, `title`-titled `Checkbox`/`Switch`, a `SwipeableDrawer` with footer `actions`, an `IconProvider` `set={tabler}` subtree, and a `CommandMenu` with a custom `placeholder`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 329 lines), and `ds template app-23` answers with its 64 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The remaining never-used props are
modal-at-mount equivalents (`defaultOpen`/`open` on `AlertDialog`, `Drawer`,
`Modal`, `SwipeableDrawer` and `CommandMenu` — opening a modal at mount fights
every other control on the page, as in runs 45–47), styling-only hooks
(`Menu`/`Popover`/`ContextMenu` `triggerClass`), controlled equivalents of the
initial states drawn here (`SpeedDial`/`Tooltip`/`SidebarProvider`/`MenubarSub`
`open`), or props the component accepts but does not draw (`MenubarContent`/
`MenubarSubContent` `disabled` and `AiContextContent` `placement` are ignored
by their renderers, so a block could not show them). `AppBar`/`BottomNavigation`
`position="fixed"` stays unexercised on purpose (viewport pinning, as in runs
38–47). The `blocks` Bombadil spec passes against the built preview, and
`app-23` measures zero horizontal overflow at 390/768/1280px. No component
needed refining: the first typecheck surfaced only this block's own missing
`ItemTitle` import, fixed in the block. `Form` stays deferred (no form-state
library), colour picker / sonner extras stay deferred until asked for, and MUI
X stays out of scope. Every other MUI/shadcn entry already has a component or
an equivalent under another name.

## Run 49 — twenty-second block run (no new component)

Run 48 closed the *twenty-first* variant audit, but its re-audit dismissed the
remaining never-used props as "controlled equivalents of the initial states
drawn here (`SpeedDial`/`Tooltip`/`SidebarProvider`/`MenubarSub` `open`)".
Re-checking the prop surfaces with a JSX-only scan that handles template
literals, nested elements and apostrophes in text found drawn behaviours in
that dismissal: an initial-open `defaultOpen` and a host-controlled `open`
that a switch can flip at runtime are not the same behaviour, and the
callback readouts were never drawn at all — no block ever controlled
`PromptInput`'s `value`, set `MobileStepper`'s `onBack`/`onNext` on its
default buttons, reported `DataTable`'s `onPageSizeChange`,
`Questionnaire`'s `onStepChange` or `MessageScroller`'s `onAtEndChange`,
copied through `Snippet`'s `onCopy`, or linked a `SidebarMenuButton` with
`href`. A duty console where the host owns the state needs exactly that
cluster at once, so this run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 49 | **`app-24` — Duty console, host-driven** (Application) | One coherent duty desk that needs all of them: a `SidebarProvider` on controlled `open`/`onOpenChange` beside `SidebarMenuButton`s that are real `href` links (`target="_blank"`), switches pinning a `SpeedDial`, a `Tooltip` and a `MenubarSub` by controlled `open`/`onOpenChange`, a controlled `PromptInput` (`value`/`onValueChange`) with a host-held draft readout, a `MobileStepper` whose default Back/Next report through `onBack`/`onNext`, a `Snippet` reporting through `onCopy`, a `DataTable` whose `pageSize` is host state reported by `onPageSizeChange`, a `Questionnaire` reporting `onStepChange`, a `MessageScroller` reporting `onAtEndChange`, and `AccordionTrigger`s reporting `onClick` before the section toggles. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 209 lines), and `ds template app-24` answers with its 40 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The remaining never-used props are
genuinely internal, callback-only or default-state ones (`on*` handlers
already drawn as readouts here, `name`/`value` form plumbing, `target`/`rel`
pass-throughs on parents that already draw them, `aria-*` attributes, or
initial-open `defaultOpen`/`open` on `AlertDialog`, `Drawer`, `Modal` and
`SwipeableDrawer` — opening a modal at mount fights every other control on
the page, as in runs 45–48), and `AppBar`/`BottomNavigation`
`position="fixed"` stays unexercised on purpose (viewport pinning, as in
runs 38–48). The `blocks` Bombadil spec passes against the built preview
(60s), and `app-24` measures zero horizontal overflow at 390px and 1280px;
switching the dial, typing in the prompt and pressing Next were exercised
live against the dev server and report back. No component needed refining:
the first typecheck surfaced only this block's own unused import, a
misplaced prop and two icon names outside the catalog, fixed in the block.
`Form` stays deferred (no form-state library), colour picker / sonner
extras stay deferred until asked for, and MUI X stays out of scope. Every
other MUI/shadcn entry already has a component or an equivalent under another
name.

## Partial (extend the existing component; do not add a parallel one)

| Component | Source | Existing | Missing behaviour |
|---|---|---|---|
| Alert | shadcn, MUI | `Note` (tone, title, action), `ErrorMessage` | ✅ **Run 13 (this run).** Extended `Note`, no new `Alert`: its tone/title/body already covered the shadcn title + description, and it now takes a leading `icon` slot (tone-coloured, blank draws nothing) and `onClose` (a named "Dismiss" button, 32px hit area, only a function counts; the caller removes the note). `ErrorMessage` stays the inline field error. |
| Autocomplete | MUI | `Combobox` | ✅ **Run 14 (this run).** Extended `Combobox`, no new component: `allowCustomValue` (boolean `true` only) makes it free-solo — typed text that matches no option is committed as its own value on Enter or blur (trimmed; text spelling an enabled option's label normalises to that option's value, Enter still picks the active option), a blank field clears a single value, and `MultiSelect` chips the typed text. Without it, behaviour is unchanged. |
| CircularProgress | MUI | `Spinner` | ✅ **Run 15 (this run).** Extended `Spinner`, no new ring: a `value` (0–100, clamped; NaN reads as 0) switches it from the rotating `role="status"` arc to a determinate `role="progressbar"` with a track, a fixed arc starting at the top and a percentage label beside the ring (hidden only by `showValue={false}`); omitting `value` keeps the indeterminate behaviour. |
| InputAdornment | MUI | `InputGroup` | ✅ **Run 16 (this run).** Checked first: `InputGroup` already covered `align` start/end, `InputGroupText`/icon/`InputGroupButton` children, disabled/invalid and click-to-focus — no parallel `InputAdornment`. The one missing MUI behaviour is now added: `InputGroupAddon` `disablePointerEvents` (only boolean `true`) sets `pointer-events: none` and withholds focus and `onClick`, so a decorative adornment does not steal focus. MUI's `variant`/`disableTypography` have no equivalent surface here (one bordered group style; no typography wrapper around addon children). |
| Typography | shadcn, MUI | `Text` (`as`, size, weight, colour, truncate, clamp) | ✅ **Run 17 (this run).** Checked, not Covered as it stood: `h5`/`h6` were missing and every heading drew the body default (15px regular). Extended `Text`, no new `Typography`: `h5`/`h6` added, a bare heading takes its scale size (h1 `2xl`, h2 `xl`, h3 `lg`, h4 `md`, h5 `sm`, h6 `xs`) and a bold display face via `ds-text--heading`, and `size="2xl"` is available anywhere; an explicit `size`/`weight` always wins and degenerate values read as the heading scale. |

## Covered (no work — do not rebuild)

shadcn: Accordion, AlertDialog, AspectRatio, Avatar, Badge, Breadcrumb, Button,
ButtonGroup, Calendar, Card, Carousel, Chart, Checkbox, CodeBlock, Command,
ContextMenu, DataTable, DatePicker, Direction, Drawer, Field, InputGroup, InputOtp,
Item, Label, Menubar, NativeSelect, NavigationMenu, Pagination, Popover, Progress,
Resizable, Select, Separator, Sidebar, Skeleton, Slider, Switch, Table, Tabs,
Textarea, Toast, Toggle, ToggleGroup, Tooltip — plus AI: Attachment, Bubble, Marker,
Message, MessageScroller, Questionnaire, Trace.

MUI: Accordion, Avatar, Badge, Breadcrumbs, Button, ButtonGroup, Card, Checkbox,
Dialog (= Modal), Divider (= Separator), Drawer, Input (= TextField), InputLabel
(= Label), LinearProgress (= Progress), Menu, MenuItem (= Menu entries), Modal,
Pagination, Radio, Select, Skeleton, Slider, Snackbar (= Toast), Stack, Switch,
Table, Tabs, TextField, Tooltip.

## Run 50 — twenty-third block run (no new component)

Run 49 closed the *prop* audit, but a per-component re-audit of prop *values*
against the blocks — the second half of the same scan — still left drawn
behaviours only ever seen on docs pages: no block set `Drawer` `side="start"` /
`"bottom"` or `SwipeableDrawer` `side="left"` / `"right"` (only `start`/`end`/
`bottom` had been drawn, and on the other component), a `Sidebar` `side="left"`
was never written out, `Grid` `justify="evenly"` / `"end"` and `align="start"`
were never drawn, `Menu` `placement="bottom"` / `"top"` / `"right-start"` /
`"start-start"` / `"end-start"`, `Popover` `placement="right"` / `"start"`,
`ContextCard` `placement="left"` / `"end"`, `Tooltip` `placement="start"` /
`"end"` and `AiContext` `placement="bottom"` / `"top-start"` were missing, no
field ever carried a form `name` (or a `Checkbox` `value`), `Text` `as="p"` /
`"label"` / `"em"` and `size="md"` were unseen, `Item` `as="button"` with
`type="submit"` / `"reset"` and `as="div"` were unseen, and `onOpenAutoFocus`,
`Modal` `onSubmit`, `AlertDialog` `onCancel`, `NumberField` `onBlur`,
`Rating` `onKeyDown`, `ResizablePanelGroup` `onLayout` and `ThemeToggle`
`onChange` were never reported back. A control room docks a panel on every
edge, so this run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 50 | **`app-25` — Control room, every edge** (Application) | One coherent desk that needs all of them: a `Sidebar` `side="left"` over `Drawer`s `side="start"` and `side="bottom"` and `SwipeableDrawer`s `side="left"` and `side="right"` (each reporting `onOpenAutoFocus`), `Grid`s `justify="evenly"`/`"end"` with `align="start"`, `Popover` `placement="right"`/`"start"`, `Menu` `placement="bottom"`/`"top"`/`"right-start"`/`"start-start"`/`"end-start"`, `ContextCard` `placement="left"`/`"end"`, `Tooltip` `placement="start"`/`"end"` and `AiContext` `placement="bottom"`/`"top-start"`, a named form (`Checkbox` `name`/`value`, `Switch`/`Radio`/`Select`/`Choicebox`/`DatePicker`/`InputOtp` `name`, `TextField` `aria-labelledby` under a `Text` `as="label"` `size="md"`, `NumberField` `onBlur`, `Rating` `onKeyDown`) whose `Item` `as="button"` `type="submit"`/`"reset"` and `as="div"` rows submit and reset it, a `Card` `href` with explicit `target`/`rel`, a `Modal` reporting `onSubmit` and an `AlertDialog` reporting `onCancel`, a `ThemeToggle` reporting `onChange`, and a `ResizablePanelGroup` reporting `onLayout`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 239 lines), and `ds template app-25` answers with its 46 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. Re-running the value audit after this
block leaves only defaults (`size="md"`, `position="static"`, `orientation="horizontal"`,
`variant="default"`, `shape="circle"`, `placement="bottom-start"`, …), modal-at-mount
`defaultOpen`/`open` on `AlertDialog`/`Drawer`/`Modal`/`SwipeableDrawer`/`CommandMenu`
(opening a modal at mount fights every other control on the page, as in runs
45–49), `aria-*` and `triggerClass` plumbing, and `CardMedia`/`Item` `target`/`rel`
pass-throughs on parents that already draw them. The two props run 48 called
"ignored" were re-verified in source, not assumed: `AiContextContent`
`placement` is dead because the standalone body has no `Popover` to place (only
`AiContext` forwards it), and `MenubarContent`/`MenubarSubContent` `disabled`
has no panel to disable (disabling belongs on the trigger and items). The
`blocks` Bombadil spec passes against the built preview, and `app-25` measures
zero horizontal overflow at 390/768/1280px. No component needed refining: the
first typecheck surfaced only this block's own unused helper parameter, fixed
in the block. `Form` stays deferred (no form-state library), colour picker /
sonner extras stay deferred until asked for, and MUI X stays out of scope.
Every other MUI/shadcn entry already has a component or an equivalent under
another name.

## Run 51 — twenty-fourth block run (no new component)

Run 50 closed the prop-*value* audit, but its scan only read the props a
component declares itself. Re-running the audit with inheritance resolved —
`Combobox`/`MultiSelect` inherit the shared `ComboboxBaseProps` and
`SplitButton` inherits `ButtonProps` — found a whole field surface no block
had ever set: neither select ever carried a `name`, a custom `filter`, an
`error` or a `disabled` instance, `MultiSelect` never used `allowCustomValue`
or `placeholder`, `SplitButton` was only ever drawn at its default
`variant`/`size` without a `prefix`, `loading` or `fullWidth`, and every
`toast()` call in the blocks used only `title`/`description` — never
`action`/`onAction`/`duration`. A dispatch desk needs exactly that cluster,
so this run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 51 | **`app-26` — Dispatch desk, field controls** (Application) | One coherent job assignment that needs all of them: a `Combobox` (route, `name`, prefix `filter`, state-driven `error` cleared on change) beside a `disabled` locked-depot `Combobox`, a free-solo `MultiSelect` (channels, `name`, prefix `filter`, `placeholder`, `allowCustomValue`, state-driven `error`) beside a `disabled` locked-channels `MultiSelect`, a `SplitButton` (`variant="secondary"`, `size="lg"`, `prefix` icon, `loading` while assigning, secondary actions) beside a `fullWidth` withdraw `SplitButton`, and `toast()` confirmations with `action`/`onAction`/`duration` — pinned at `Infinity` and short at 3000ms. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 49 lines), and `ds template app-26` answers with its 8 components in order (`toast` is a call, not JSX, so the index counts only the rendered parts). |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done, and with inheritance resolved the
only props still in no block are modal-at-mount `defaultOpen`/`open`/
`onOpenChange` on `AlertDialog`/`Drawer`/`Modal`/`SwipeableDrawer`/
`CommandMenu` (opening a modal at mount fights every other control on the
page, as in runs 45–50), `BottomNavigation` `position="fixed"` (viewport
pinning) and `"static"` (the default), `triggerClass` styling hooks on
`ContextMenu`/`Popover`, and `rel`/`target` pass-throughs on
`CardMedia`/`Item`/`SidebarMenuButton` whose parents already draw them
(`Card` in app-25, `SidebarMenuButton`'s `target` in app-24). No component
needed refining: the first typecheck passed on the block as written, and
the `blocks` Bombadil spec passes against the built preview. `Form` stays
deferred (no form-state library), colour picker / sonner extras stay
deferred until asked for, and MUI X stays out of scope. Every other
MUI/shadcn entry already has a component or an equivalent under another
name.

## Run 52 — twenty-fifth block run (no new component)

Run 51 closed the prop audit with inheritance resolved, but its scan read only
props a component declares itself. Re-running the audit two ways — over the
fields inside data-array items (options, steps, menu and command entries, tab
items, chart series) and over boundary states — found drawn behaviours in
both dismissals: no block ever set `CommandItem.keywords`, a `ChartSeries`
`color`, a `StepperStep` `icon` or `disabled`, a `Radio`/`Choicebox` option
`description` or a disabled option in those two, a `Select`/`NativeSelect`
option `disabled`, or a disabled `TabItem`; and no block ever drew `Progress`
or `Gauge` at 0 and 100, an unrated `Rating` (`value={0}`), a one-page
`Pagination` (`total={1}`), a `Slider` pinned at `min === max`, or a `Chart`
with `data={[]}`. A first day needs exactly that cluster — everything starts
empty, full, single or fixed — so this run adds a block instead of another
component:

| # | Block | Why |
|---|---|---|
| 52 | **`app-27` — First day, at the edges** (Application) | One coherent welcome desk that needs all of them: a `NavigationMenu` (active `href` item, a `content` panel, a `disabled` item), a `CommandMenu` whose entries carry `group`/`shortcut`/`icon`/`keywords`, a `Stepper` with an `icon` + `completed` first step and a `disabled` badge-photo step, `Radio`/`Choicebox` options with `description`s and a disabled option each, a `Select` with a disabled option, a `NativeSelect` with a disabled `optgroup` option, `Tabs` with a disabled item, `Progress` and `Gauge` at 0 and 100, an unrated `Rating`, a `Slider` pinned at `min={5} max={5}`, a one-page `Pagination`, and a coloured-series `Chart` beside an empty one. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 99 lines), and `ds template app-27` answers with its 18 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done, and the boundary states checked in
source (`Progress`/`Gauge`/`Rating`/`Slider`/`Chart` clamps, `Stepper`'s
empty-steps guard, `Avatar`'s blank-name guard) already hold, so no component
needed refining. The remaining never-drawn values are defaults or mirrors
(`size="md"`, `orientation="horizontal"`, `placement="bottom-start"`,
`lazy`), modal-at-mount `open`/`defaultOpen` on `AlertDialog`/`Drawer`/
`Modal`/`SwipeableDrawer`/`CommandMenu` (opening a modal at mount fights
every other control on the page, as in runs 45–51), `class` styling hooks,
`triggerClass`, and `rel`/`target` pass-throughs on parents that already
draw them. `Form` stays deferred (no form-state library), colour picker /
sonner extras stay deferred until asked for, and MUI X stays out of scope.
Every other MUI/shadcn entry already has a component or an equivalent under
another name.

## Run 53 — twenty-sixth block run (no new component)

Run 52 closed the data-array and boundary-state audits, but its dismissal of
modal-at-mount `open`/`defaultOpen` on `AlertDialog`/`Drawer`/`Modal`/
`SwipeableDrawer`/`CommandMenu` — "opening a modal at mount fights every other
control on the page" — only holds for a page that shows several at once. A
block whose whole job is first paint, remounting one dialog at a time so
`defaultOpen` really fires on mount, is the host for exactly that dismissal:
no block had ever set `defaultOpen` (or controlled `open`) on any of the five,
and none had drawn `AppBar` `position="absolute"` or `BottomNavigation`
`position="fixed"`:

| # | Block | Why |
|---|---|---|
| 53 | **`app-28` — First paint, open on load** (Application) | One coherent launch desk that needs all of them: a launcher mounts a `Modal`, `AlertDialog`, `Drawer`, `SwipeableDrawer` or `CommandMenu` with `defaultOpen` (the Modal is open on first paint; picking again unmounts and remounts, so the initial state replays instead of stacking), the same three run host-controlled through `open`/`onOpenChange` pinned by switches, an `AppBar` pins `position="absolute"` inside a bordered host so it stays on the host, not the viewport, and a `BottomNavigation` switches between `static` and `fixed` behind a host switch. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 79 lines), and `ds template app-28` answers with its 14 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The two props runs 48–50 called dead
were re-verified in source, not assumed: `AiContextContent` takes the shared
`AiContextProps` (so `placement` is in its index entry) but the standalone
body renders no `Popover` to place, and `MenubarContent`/`MenubarSubContent`
inherit `disabled` from the shared `ClassChildren` interface but render
`MenuContent`, which has no disabled concept — neither is a block-visible
behaviour, so neither was forced. `AppBar` `position="fixed"` stays
unexercised on purpose (viewport pinning, as in runs 38–52; the block uses
the contained `absolute` pin and gates `BottomNavigation` `fixed` behind a
switch instead). The remaining never-drawn values are `class`/`triggerClass`
styling hooks, `rel`/`target` pass-throughs on parents that already draw
them, `aria-*` plumbing, callbacks already drawn as readouts, and defaults.
The `blocks` Bombadil spec passes against the built preview (60s), `app-28`
measures zero horizontal overflow at 390/768/1280px, and closing the initial
Modal then picking the AlertDialog was exercised live — the dialog opens on
mount, not on a trigger. No component needed refining: the first typecheck
passed on the block as written. `Form` stays deferred (no form-state
library), colour picker / sonner extras stay deferred until asked for, and
MUI X stays out of scope. Every other MUI/shadcn entry already has a
component or an equivalent under another name.

## Run 54 — twenty-seventh block run (no new component)

Run 53 closed the *initial-open* audit, but a prop-by-prop scan of every exported
prop against all 86 blocks (tag-aware, so a prop counts only when set on that
component) still left 21 never-used props: three were dead — `AiContextContent`
accepted `placement` though the standalone body renders no popover to place, and
`MenubarContent`/`MenubarSubContent` inherited `disabled` from `ClassChildren`
though a panel has no disabled state — and the rest were drawn behaviours, not
plumbing. Refining the components first, then adding a block for the rest:

| # | Block | Why |
|---|---|---|
| 54 | **`app-29` — Named fields, host-pinned alert** (Application) | One coherent review intake that needs all of them: a `Switch`-owned `AlertDialog` through controlled `open`/`onOpenChange` (action/cancel report back), a `Field` pinned to `id="app-29-coupon"` so its label, description and error ids derive from the host's name, label-less fields named only by `aria-label`/`aria-labelledby` (`NumberField` reporting `onInput`/`onKeyDown`, `Textarea`, `ModelSelector`/`ReasoningEffortSelector`), and external links carrying `target`/`rel` through `CardMedia`, `Item` and `SidebarMenuButton`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-29` answers with its 17 components in order. |

Component refinement in the same run: `AiContextContent` now takes a named
`AiContextContentProps` (every `AiContextProps` field except `placement`, written
out so the CLI index still lists them), and `MenubarContent`/`MenubarSubContent`
take named `MenubarContentProps`/`MenubarSubContentProps` (`class`/`children`
only). The regenerated index is therefore *not* purely additive this time: the
three dead props (`placement`, two `disabled`) disappear from it, and nothing
else does. Two `@ts-expect-error` guards in `tests/AiContext.test.tsx` and
`tests/Menubar.test.tsx` fail typecheck if either dead prop comes back.

What was checked and left alone: `Popover`/`ContextMenu` `triggerClass` stay
unexercised (styling hooks, as in runs 50–53), and `AppBar` `position="fixed"`
stays unexercised on purpose (viewport pinning, as in runs 38–53). The `blocks`
Bombadil spec passes against the built preview. `Form` stays deferred (no
form-state library), colour picker / sonner extras stay deferred until asked
for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a
component or an equivalent under another name.

## Run 55 — twenty-eighth block run (no new component)

Run 54 closed the *initial-open* and dead-prop audits, but its dismissal of the
last never-used props as "styling hooks" was re-checked with a tag-aware audit
built on the index generator's own `readTag`/`blank` readers (a prop counts only
when set on that component, bare shorthand included), over every exported prop
in `packages/cli/index.json` against all 87 blocks. Excluding the generic
`children`/`class`/`style`, exactly three prop *names* were still in no block —
`Popover.triggerClass`, `ContextMenu.triggerClass` and
`Textarea.aria-labelledby` — plus one prop *value* every run left alone,
`AppBar position="fixed"`. A desk whose triggers belong to the host needs
exactly that cluster, so this run adds a block instead of another component:

| # | Block | Why |
|---|---|---|
| 55 | **`app-30` — Host-styled triggers, pinned bar** (Application) | One coherent note desk that needs all of them: a `Popover` and a `ContextMenu` restyled wholesale through `triggerClass` (the custom classes carry the whole trigger — primary pill, filled panel — because the default trigger class is replaced, not extended, with a default-trigger `Popover` beside it for contrast), a `Textarea` named only by `aria-labelledby` (no `label`, no `aria-label`), and an `AppBar` switched between `static` and `fixed`, defaulting to `static` and reserving its line with a spacer while pinned, as `app-28` gated `BottomNavigation`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-30` answers with its 10 components in order. |

Component refinement in the same run: `ContextMenu` was the only `triggerClass`
consumer without the blank guard `Popover` and `Menu` already have — `props.triggerClass ?? "ds-context-menu__trigger"`
let `""` (or whitespace) unstyle the trigger entirely. It now reads a blank or
non-string value as the default, the same accessor as `Popover`; the
regenerated index changes only that prop's description. No unit test was added
for the block, per the brief; the guard is covered by the existing
`ContextMenu` suite, which passes.

What was checked and left alone: with `app-30` no exported prop name (outside
`children`/`class`/`style`) is in no block, and every prop value that draws a
behaviour distinct from a default is drawn somewhere; the rest are `class`
styling hooks, `aria-*` pass-throughs on parents that already draw them,
callbacks already drawn as readouts, or defaults. `Form` stays deferred (no
form-state library), colour picker / sonner extras stay deferred until asked
for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a
component or an equivalent under another name. `npm run typecheck`, `npm test`
(2436 tests) and `npm run test:cli` (697) pass, and the `blocks` Bombadil spec
passes against the built preview; live, the custom triggers render, the
`Popover` opens from its host-styled trigger, the `Textarea` carries only
`aria-labelledby`, and flipping the switch computes the `AppBar` to `fixed`
with zero horizontal overflow.

## Run 56 — twenty-ninth block run (no new component)

Run 55 closed the prop-*name* audit, but its scan read props one at a time, never
two on the same control. A co-occurrence audit — DOTALL tag text over all 88
blocks, a pair counts only when both props sit on one tag — found thirteen
pairs that were always drawn apart: `Stepper` `nonLinear` + `alternativeLabel`,
`Popover` `arrow` + `placement`, `Chip` `onDelete` + `avatar` (+ `tone`),
`NumberField` `decimalScale` + `prefix`, `FormGroup` `row` + `disabled`,
`DataTable` `sort` + `defaultSelected` / `filterColumn`, `Menu` `placement` +
`triggerShape`, `Combobox` `allowCustomValue` + `error`, `TextField` `prefix` +
`suffix` + `error`, `Select` `error` + `disabled`, and `Calendar` `weekStart` +
`defaultValue`. An approval desk needs all of them at once, so this run adds a
block instead of another component:

| # | Block | Why |
|---|---|---|
| 56 | **`app-31` — Purchase order approval** (Application) | One coherent approval that needs all thirteen: a `nonLinear` `alternativeLabel` `Stepper` (stages, jumpable), a `DataTable` with controlled `sort`, `defaultSelected` and `filterColumn="item"`, an approver `Chip` carrying `onDelete` + `avatar` + `tone`, a `NumberField` with `decimalScale={2}` and a euro `prefix`, a `TextField` with `prefix` + `suffix` and a state-driven `error`, a free-solo `Combobox` (`allowCustomValue`) with an `error`, a disabled `Select` with an `error`, a `FormGroup` `row` disabled by a finance-lock switch, a Monday-first `Calendar` (`weekStart={1}`) with a `defaultValue` deadline, an `arrow` `Popover` at `placement="top"` beside a circle `Menu` at `placement="left-start"`, and the decision in a `Modal`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 114 lines), and `ds template app-31` answers with its 21 components in order. |

Component refinement in the same run: an enum-guard sweep over the last
components still reading a variant/size/orientation with a bare `??` fallback —
`Badge` (`tone`/`size`, plus `mono` only as boolean `true`), `Bubble` and
`BubbleReactions` (`variant`/`align`/`side`), `Radio` (`size`/`orientation`)
and `Field` (`orientation`). An unknown value now reads as the default, as in
`Note`, `Chip` and `Spinner`, instead of drawing an unstyled class nothing
styles. No unit test was added for the block, per the brief; the existing
`Badge`/`Bubble`/`Radio`/`Field` suites pass unchanged (2436 tests).

What was checked and left alone: combinations that are dead by construction
were not drawn — `Stepper` `alternativeLabel` is ignored vertically,
`Textarea` `resize` is ignored with `autoResize`, and `Rating` `readOnly`
with `onChange` has nothing to report. `Modal` `size` + `showClose` was
already drawn together in `app-17`, and the only prop value still in no block
is the default `placement="bottom-start"`. `Form` stays deferred (no
form-state library), colour picker / sonner extras stay deferred until asked
for, and MUI X stays out of scope. Every other MUI/shadcn entry already has a
component or an equivalent under another name. `npm run typecheck`,
`npm test` (2436 tests) and `npm run test:cli` pass, and the `blocks`
Bombadil spec passes against the built preview.

## Run 57 — thirtieth block run (no new component)

Run 56 closed *pairs* (both props on one tag). Going one level deeper — triples,
all three props on one tag — the first audit, requiring every pair of the triple
to have been drawn apart, found only three: the dead `Stepper`
`alternativeLabel` + `nonLinear` + `orientation` (vertical ignores
`alternativeLabel`, as in run 56) and two `Text` triples. Widening to every
boolean/union triple never on one tag found 118; most are combinations that
contradict each other (a disabled control with `checked`/`indeterminate` state,
`defaultChecked` + `disabled`, …) or the initial-open equivalents already drawn
controlled (`Popover`/`SwipeableDrawer`/`Modal` `defaultOpen`, `Reasoning`
`open`). An incident desk draws the live, coherent subset — 29 of them:

| # | Block | Why |
|---|---|---|
| 57 | **`app-32` — Incident response desk** (Application) | One coherent incident, INC-2041, that needs the triples at once: a mono large danger `Badge`; loading large primary / pill danger / full-width pill loading secondary `Button`s and a loading circle; a large outline vertical multiple `ToggleGroup` beside a small single one; vertical secondary large `Tabs` beside disabled vertical small ones; bar/area/line `Chart`s each with `grid` + `legend` or `tooltip`; large danger `Gauge` and large success `Progress` with values shown; a large current-color determinate `Spinner` with its value; a large full-width striped hoverable wrapping `Table` with plain headers; a tri-state `Checkbox`; muted `Item`s and a disabled small outline `Item`; a large close-free controlled `Modal`; a host-controlled `SwipeableDrawer` locked against swiping open *and* closed; streaming `Reasoning` starting open and auto-closing; a disabled large `Switch`; a disabled read-only large `NumberField`; and a host-controlled arrow `Popover` placed `top`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-32` answers with its 27 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done, and with `app-32` every boolean/union
triple whose pairs were all drawn apart is drawn (except the dead `Stepper`
one). The remaining never-together triples are contradictory states or
initial-open equivalents of controlled forms already drawn, as above. No
component needed refining: the build surfaced no defect, and the first
typecheck passed on the block as written. The `blocks` Bombadil spec passes
against the built preview, and `app-32` measures zero horizontal overflow at
390/768/1280px. `Form` stays deferred (no form-state library), colour picker /
sonner extras stay deferred until asked for, and MUI X stays out of scope.
Every other MUI/shadcn entry already has a component or an equivalent under
another name.

## Run 58 — thirty-first block run (no new component)

Run 57 closed *names* in triples, but the same scan at the next level —
quadruples of prop names, every triple subset drawn apart — finds none at
all, and the only pair-complete triple left is the dead `Stepper` one
(verified against all 90 blocks). The unswept level is therefore prop
*values* on one tag: 581 value pairs, each value drawn singly somewhere
but never together on one tag. Most are a default value paired with
anything, an explicit `{false}` (the default-off state), a contradictory
state (`disabled` + `checked`/`indeterminate`, a `div`/`li` `Item` with
`type`), an initial-open `defaultOpen` already drawn controlled, or
`Text`'s 293 typographic-axis combinations (drawn singly across every
block). A shared kiosk draws the coherent, non-default subset:

| # | Block | Why |
|---|---|---|
| 58 | **`app-33` — Reception kiosk, locked down** (Application) | One shared lobby terminal that needs the locked pairs at once: square `Avatar`s at xs/sm/lg/xl, large and mono `Badge`s in info/warning/solid/outline, pulsing neutral/info/danger `StatusDot`s, ghost `Button`s (large, pill, circle, full-width) beside small and full-width danger ones, `Gauge`s at primary-lg/success-sm-md/danger-md with hidden values, small success/danger `Progress`, bar `Chart`s with grid only, legend only and neither, `Grid` justify+align pairs and `Stack` align+justify pairs, a live small horizontal `Radio` beside its disabled required copy, disabled small/large `Select`s, disabled small and large read-only `Rating`s, a disabled selectable `Chip`, a disabled multiple `Choicebox`, a disabled open `Collapse`, `defaultChecked` disabled and large `Switch`es, disabled numeric/text `InputOtp`s, a disabled clearable `DatePicker`, locked `Menu`s at bottom/top/left-start/right-start, arrow `Popover`s at bottom-end/right/start, underline/secondary/large `Tabs` disabled and underline tabs drawn horizontal and vertical, interactive `Card`s at none/sm/lg padding, a user `Message` with avatar, a small striped hoverable wrapping full-width `Table`, inverted `Tooltip`s on all six edges, a vertical non-decorative `Separator`, an end `InputGroupAddon` ignoring the pointer, swipe-locked `SwipeableDrawer`s from start/right/bottom, and a disabled flat `Fab`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json`, and `ds template app-33` answers with its 40 components in order. |

Component refinement in the same run: `Drawer` was the last overlay still
reading `side` with a bare `?? "end"` and passing an unknown value
straight into a `ds-drawer--<unknown>` class, while `SwipeableDrawer`
already guarded it with `sideOf`. `Drawer` now uses the same whitelist,
so an unknown `side` reads as `"end"`; the regenerated index changes only
`Drawer`'s `side` description, and the existing `Drawer` suite passes
unchanged (no new unit test, per the brief).

What was checked and left alone: no component was missing or partial —
every Missing and Partial row above is done. The remaining value pairs
are defaults, explicit `{false}`, contradictory or invalid states,
initial-open equivalents of controlled forms already drawn, or the
`Text` axes above; `Item` `as`/`type` pairs that do not apply (a `div`
or `li` has no `type`) were not forced. The `blocks` Bombadil spec
passes against the built preview (60s), and `app-33` measures zero
horizontal overflow at 390/768/1280px. `Form` stays deferred (no
form-state library), colour picker / sonner extras stay deferred until
asked for, and MUI X stays out of scope. Every other MUI/shadcn entry
already has a component or an equivalent under another name.

## Run 59 — thirty-second block run (no new component)

Run 58 closed *value pairs*, but its scan paired values one pair at a time.
Going one level deeper — value *triples*, three specific prop values on one
tag — a tag-aware scan of every union-typed prop in `packages/cli/index.json`
against all 91 blocks (each value drawn singly somewhere, the triple never on
one tag, default values excluded) found only five components with a
non-default triple left, and most of the rest were `Text`'s typographic axes
(drawn singly across every block, as in run 58) or `Item` `as`/`type` pairs
that do not apply (a `div`/`li`/`section` has no button `type`). A studio
booking desk draws the live, coherent subset:

| # | Block | Why |
|---|---|---|
| 59 | **`app-34` — Studio booking desk** (Application) | One coherent desk that needs the triples at once: a `row`/`center`/`end` `Stack` status bar, `secondary`/`sm`/`vertical` `Tabs` (Desk, Schedule, Gear), a `multiple`/`sm`/`vertical` `ToggleGroup` of services and an `outline`/`sm`/`vertical` one of gear, `outline`/`sm` `section` and `muted`/`sm` `button` `Item`s — the button ones carrying `type="submit"` / `type="reset"` inside a real `<form>` — and seven `Button`s each pairing a non-default variant, size and shape (`secondary` sm pill / lg circle, `ghost` sm pill / lg pill / lg circle, `danger` sm circle / lg pill). No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 79 lines), and `ds template app-34` answers with its 14 components in order. |

Component refinement in the same run: `Toast` was the last overlay still
reading a union prop with a bare `?? "default"` — `p.type ?? "default"` drew a
`ds-toast--<unknown>` class no stylesheet styles. It now uses the same
whitelist style as `Drawer`/`SwipeableDrawer`, so an unknown tone reads as
`"default"`; the regenerated index gains only the prop's description, and the
existing `Toast` suite passes unchanged (no new unit test, per the brief).

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The remaining never-together triples
are `Text`'s `as`/`size`/`weight`/`color` axes, `Item` `type` on a non-button
`as`, or triples containing a default value. `AppBar`/`BottomNavigation`
`position="fixed"` stays unexercised on purpose (viewport pinning, as in runs
38–58). The `blocks` Bombadil spec passes against the built preview, and
`app-34` measures zero horizontal overflow at 390/768/1280px. `Form` stays
deferred (no form-state library), colour picker / sonner extras stay deferred
until asked for, and MUI X stays out of scope. Every other MUI/shadcn entry
already has a component or an equivalent under another name.

## Run 60 — thirty-third block run (no new component)

Run 59 closed *value triples*. Going one level deeper — value *quadruples*, four
specific prop values on one tag — a tag-aware scan of every union-typed prop in
`packages/cli/index.json` against all 92 blocks found only three components with
four union props at all: `ToggleGroup`, `Text` and `Item`. `ToggleGroup` had only
three full quadruples drawn; `Item`'s `type` applies only when `as="button"`, so
only 18 of its 72 combinations are applicable, and `app-34` had already drawn the
two non-default `sm` button rows. A preferences desk draws the live coherent
subset:

| # | Block | Why |
|---|---|---|
| 60 | **`app-35` — Workspace preferences** (Application) | One desk that needs the quadruples at once: four `ToggleGroup`s written out in full — `multiple`/`outline`/`sm`/`vertical` (the only all-non-default quadruple left), `single`/`outline`/`lg`/`vertical`, `single`/`outline`/`sm`/`horizontal` and `multiple`/`default`/`lg`/`vertical`; four `Item`s as buttons with variant, size, `as` and `type` all explicit, including the never-drawn plain `type="button"` rows; three `Text`s with all four typographic values (`h5`/`sm`/`semibold`/`danger`, `em`/`sm`/`semibold`/`primary`, `span`/`xs`/`medium`/`warning`); and the three-union-plus-boolean quadruples the same controls admit — a `secondary`/`lg`/`pill` `Button` with `loading`, a `ghost`/`sm`/`pill` `Button` with `fullWidth`, and an `underline`/`sm`/`vertical` `Tabs` with `disabled`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 71 lines), and `ds template app-35` answers with its 12 components in order. |

Component refinement in the same run: `Field` was the last labelled control still
reading `disabled` loosely — its control getter and root class took any truthy
value, while `Label` already required boolean `true`. `Field` now guards
`disabled` with `=== true` in all three places (control, root class, label), so a
truthy string such as `"false"` no longer disables the control; the regenerated
index changes only that prop's description, and the existing `Field` suite passes
unchanged (no new unit test, per the brief).

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The remaining `ToggleGroup` quadruples
each contain a default value (`size="md"`, `variant="default"` with
`orientation="horizontal"`, or `type="single"` with a default elsewhere), the
remaining applicable `Item` quadruples are explicit-default variants of rows
already drawn, and `Item` `type` on a non-button `as` does not apply.
`AppBar`/`BottomNavigation` `position="fixed"` stays unexercised on purpose
(viewport pinning, as in runs 38–59). The `blocks` Bombadil spec passes against
the built preview, and `app-35` measures zero horizontal overflow at
390/768/1280px. `Form` stays deferred (no form-state library), colour picker /
sonner extras stay deferred until asked for, and MUI X stays out of scope.
Every other MUI/shadcn entry already has a component or an equivalent under
another name.

## Run 61 — thirty-fourth block run (no new component)

Run 60 closed *value quadruples*. The unswept level is boolean *pairs*: a
presence audit of every boolean prop pair (a pair counts only when both props
sit on one tag, expressions included) against all 93 blocks found 65 pairs
never together. Most are the same state written two ways
(`checked` + `defaultChecked`, `open` + `defaultOpen`), a disabled control with
an error on it, or a contradictory state (`disabled` + `checked` /
`indeterminate`). The coherent, live subset — controls that start in a state
and cannot be changed — draws as one locked console:

| # | Block | Why |
|---|---|---|
| 61 | **`app-36` — Pre-set and locked** (Application) | One console that needs all thirteen at once: a `Chip` `defaultSelected` + `disabled`, a `Field` `disabled` + `required`, a `NativeSelect` `fullWidth` + `invalid`, `ListItem`s `dense` + `disabled` and `disableGutters` + `disabled`, a `MenubarItem` `danger` + `inset`, a `Plan` `defaultOpen` + `streaming`, a `StackTrace` `defaultOpen` + `defaultShowInternal`, a `Collapse` `open` + `disabled`, a `Questionnaire` `busy` + `disabled`, a `ResizableHandle` `disabled` + `withHandle`, a `Popover` `arrow` + `defaultOpen`, a `Tooltip` `defaultOpen` + `inverted`, and a `SpeedDial` `defaultOpen` + `disabled`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (94 templates), and `ds template app-36` answers with its 26 components in order. |

Component refinement in the same run: `StatusDot` was the last dot still
reading `pulse` loosely — `props.pulse &&` let a truthy string such as
`"false"` pulse the dot, while `tone` already whitelists. It now guards
`pulse === true`, as the rest of the catalog does; the regenerated index
changes only that prop's description, and the existing `StatusDot` suite
passes unchanged (no new unit test, per the brief).

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The remaining boolean pairs are
same-state duplicates, disabled-with-error or contradictory states, or
initial-open forms of `SwipeableDrawer` locks already drawn controlled in
`app-32`/`app-33`. `AppBar`/`BottomNavigation` `position="fixed"` stays
unexercised on purpose (viewport pinning, as in runs 38–60). The `blocks`
Bombadil spec passes against the built preview, and `app-36` measures zero
horizontal overflow at desktop width. `Form` stays deferred (no form-state
library), colour picker / sonner extras stay deferred until asked for, and
MUI X stays out of scope. Every other MUI/shadcn entry already has a
component or an equivalent under another name.

## Run 62 — thirty-fifth block run (no new component)

Run 61 closed *boolean pairs* as far as the coherent subset went, but its
dismissal of the rest as "same state written two ways, or a disabled control
with an error on it" was too coarse. Re-scanning every boolean prop pair
against all 94 blocks with a tag parser that counts shorthand attributes and
tags inside `<For>`/`<Show>` callbacks found 56 pairs still never on one tag:
most are indeed duplicates (`open` + `defaultOpen`, `checked` +
`defaultChecked`, `selected` + `defaultSelected`, `pressed` +
`defaultPressed`, `expanded` + `defaultExpanded`), but a coherent residue
remained — locked-on states, selected-and-disabled rows, and host-controlled
open disclosures. A handover audit draws exactly that residue:

| # | Block | Why |
|---|---|---|
| 62 | **`app-37` — Settled, not editable** (Application) | One signed-off audit that needs all of them: `ListItemButton`s `dense`/`disableGutters`/`disabled` each with `selected`, a `Chip` `selected` + `disabled`, nine `Checkbox`es covering `checked`/`defaultChecked`/`indeterminate` × `disabled`/`required`/`invalid`, an `InputOtp` and an `InputGroup` `disabled` + `invalid`, a `MenubarCheckboxItem` `defaultChecked` + `disabled` beside an `inset` `disabled` `MenubarItem`, a `MessageAction` `pressed` + `disabled`, a `Reasoning` `streaming` with host-controlled `open`, a `SpeedDial` `open` + `disabled`, `Tooltip`s `inverted` + `disabled`, `disabled` + `toggle`, `toggle` + `open` and `inverted` + `open`, and a `Modal` `defaultOpen` + `showClose={false}` beside a `SwipeableDrawer` `defaultOpen` with both swipe locks, remounted one at a time. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (95 templates), and `ds template app-37` answers with its 32 components in order. |

Component refinement in the same run: a boolean-flag sweep over the display
flags still reading a prop truthily — `Popover` `arrow`, `Progress` and
`Slider` `showValue`, `Pagination` `showLabels`, and `DatePicker` `clearable`
and `disabled` (trigger, native input and clear-button gate). Each now counts
only boolean `true`, as the rest of the catalog does, so a truthy string such
as `"false"` draws no arrow, readout or labels and does not disable the field;
the JSDoc states it, the regenerated index changes only those prop
descriptions, and the existing suites pass unchanged (no new unit test, per
the brief).

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The boolean pairs still in no block are
now only the same-state duplicates, `Checkbox` `defaultChecked` +
`indeterminate` (the mixed flag, not the initial check, is what the eye
reads), and `Tooltip` `disabled` + `open` / `disabled` + `defaultOpen` (a
disabled tooltip asked to be open contradicts `disabled`). `AppBar` /
`BottomNavigation` `position="fixed"` stays unexercised on purpose (viewport
pinning, as in runs 38–61). The `blocks` Bombadil spec passes against the
built preview, and `app-37` measures zero horizontal overflow at
390/768/1280px. `Form` stays deferred (no form-state library), colour picker /
sonner extras stay deferred until asked for, and MUI X stays out of scope.
Every other MUI/shadcn entry already has a component or an equivalent under
another name.


## Run 63 — thirty-sixth block run (no new component)

Run 62 closed *boolean pairs*, but its re-audit never looked at the two levels
below them: boolean *triples* (three booleans on one tag) and boolean-plus-union
pairs (a boolean with a non-default union value on one tag). A tag-aware scan of
every boolean triple against all 95 blocks found only 51 missing, most of them
the same state written two ways (`checked` with `defaultChecked`, `open` with
`defaultOpen`) or a contradiction (`disabled` with `checked`/`indeterminate`
already drawn in run 62). A boolean-plus-union scan found 152 missing pairs,
most a default `md`/`default`/`horizontal` value paired with anything, a
`Text` typographic axis, or a viewport-pinned `position="fixed"`. A handover
terminal draws the coherent residue of both:

| # | Block | Why |
|---|---|---|
| 63 | **`app-38` — Locked in, at every size** (Application) | One signed-off terminal that needs the residue at once: small checked/mixed/required `Checkbox`es, a small checked and a large preset `Switch`, a small disabled/required vertical `Radio`, small disabled `Select`, large full-width invalid `NativeSelect`, small disabled and large read-only `NumberField`s, explicit medium read-only/disabled `Rating`s, a disabled large vertical outline `ToggleGroup` beside preset `Toggle`s, horizontal disabled/required `Field`s, ghost/small loading `Button`s, a full-width primary `Button`, interactive flat/muted `Card`s at `padding="md"`, a medium primary `showValue` `Progress` and a small primary `showValue` `Spinner`, dense/gutterless `ListItem`s (disabled, and selected), a danger/inset/disabled `MenubarItem`, mixed-invalid-required `Checkbox` triples, an arrow `defaultOpen` `Popover` at `bottom-start`, drawers opening `defaultOpen` on the physical left/right/bottom, inverted toggle `Tooltip`s (host-open, and disabled), a busy `MessageScroller` at `defaultScrollPosition="end"`, static text/circle `Skeleton`s, an explicit medium striped/hoverable/wrapping plain-header `Table`, a wrapping column `Stack`, a pointer-proof start `InputGroupAddon`, and truncated/mono `Text` axes drawn together. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (96 templates), and `ds template app-38` answers with its 45 components in order. |

Component refinement in the same run: `Field` `required` and `Radio`
`required`/`disabled` (group and option) were the last public controls still
reading those flags truthily — `Field` passed any truthy value through its
control getter, and `Radio` set `aria-required`/`required`/`disabled` on any
truthy value, while `Checkbox`, `Switch` and `Label` already guard with
`=== true`. All three now count only boolean `true`; the regenerated index
changes only those three prop descriptions, and the existing `Field` and
`Radio` suites pass unchanged (no new unit test, per the brief).

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The remaining boolean triples are
same-state duplicates (`checked`+`defaultChecked`, `open`+`defaultOpen`, …)
or initial-open forms of controlled disclosures already drawn; the remaining
boolean-plus-union pairs are defaults, `Text` axes, `Stepper` `alternativeLabel`
on a vertical orientation (dead, as in run 32), or viewport-pinning
(`AppBar`/`BottomNavigation` `position="fixed"`), as in runs 38–62. The
`blocks` Bombadil spec passes against the built preview. `Form` stays
deferred (no form-state library), colour picker / sonner extras stay
deferred until asked for, and MUI X stays out of scope. Every other
MUI/shadcn entry already has a component or an equivalent under another
name.

## Run 64 — thirty-seventh block run (no new component)

Run 63 closed *boolean triples* and boolean-plus-union pairs. Going one level deeper —
boolean *quadruples*, four booleans on one tag — a tag-aware scan of every component
with four or more boolean props against all 96 blocks found the remaining quadruples
mostly the same state written two ways (`checked` with `defaultChecked`, `open` with
`defaultOpen`) or a contradiction (`disabled` asked to be open). Two coherent families
were left, verified by grep rather than by the scan alone:

| # | Block | Why |
|---|---|---|
| 64 | **`app-39` — Four at once** (Application) | One sign-off ledger that needs all four at once: `Checkbox`es that are `indeterminate`/`checked`/`defaultChecked` **and** `disabled`, `invalid` and `required` (the small one too — `size="sm"` with all four flags), and a `ListItemButton` that is `dense`, `disableGutters`, `disabled` **and** `selected` (its three-flag forms were drawn in runs 56–63, never all four). The rest of the ledger is supporting locked controls, including a `disabled` `invalid` large full-width `NativeSelect` — a disabled `NativeSelect` had never been drawn at all. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 79 lines; 97 templates), and `ds template app-39` answers with its 14 components in order. |

Component refinement in the same run: `NativeSelect`'s option cleaner was the last
one still reading `disabled` truthily — `Select`, `Combobox`, `Choicebox` and
`ToggleGroup` all require boolean `true` for an option's `disabled`, but
`NativeSelect` accepted any truthy value for both option and group entries, so a
truthy string such as `"false"` disabled the option. Both now require `=== true`,
as the rest of the catalog does; the regenerated index is unchanged for the
component (the fields live on the option interfaces), and the existing
`NativeSelect` suite passes unchanged (no new unit test, per the brief).

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The remaining boolean quadruples are
same-state duplicates, `checked` with `indeterminate`, or a disabled control asked
to be open; `AppBar`/`BottomNavigation` `position="fixed"` stays unexercised on
purpose (viewport pinning, as in runs 38–63). The `blocks` Bombadil spec passes
against the built preview. `Form` stays deferred (no form-state library), colour
picker / sonner extras stay deferred until asked for, and MUI X stays out of scope.
Every other MUI/shadcn entry already has a component or an equivalent under another
name.

## Run 65 — thirty-eighth block run (no new component)

Run 64 closed *boolean quadruples*, but its re-audit never looked at the two
levels below the quadruples it drew: boolean *quintuples* (five booleans on
one tag) and boolean+union *triples* (a boolean with two union values, or two
booleans with one union value). A tag-aware scan of every component with four
or more boolean props, and of every boolean+union triple, against all 97
blocks found only three components with five booleans at all — `Checkbox`
(6), `Table` (5, already drawn all five in app-32) and `Tooltip` (5, whose
only quintuple asks for a disabled, open tooltip) — and 39 missing triples,
most of them the same state written twice (`checked` with `defaultChecked`,
`open` with `defaultOpen`, `pressed` with `defaultPressed`) or a disabled
control asked to be open. A sign-off ledger draws the coherent residue of
both:

| # | Block | Why |
|---|---|---|
| 65 | **`app-40` — Five at once, sized** (Application) | One ledger that needs all of them: a `Checkbox` quintuple (`checked` + `indeterminate` + `disabled` + `invalid` + `required`) beside sized checked/preset boxes (`size="sm"`/`"md"` with `checked`, `defaultChecked`, `invalid` and `required`); disabled `ToggleGroup`s written out in full (`type`/`variant`/`size`/`orientation`); a horizontal `disabled` + `required` `Field`; a `type="number"` `InputOtp` that is `disabled` + `invalid`; a disabled `Item` as a `submit` button with explicit `variant`/`size`; `Text` `mono` at `weight` (with `truncate`); `Tooltip`s pairing `inverted`/`disabled`/`toggle` with a `placement`; and a `size="lg"` `Modal` on `defaultOpen` with `showClose={false}`, remounted one at a time. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (98 templates), and `ds template app-40` answers with its 14 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The re-audit after adding the block
leaves 17 boolean+union triples undrawn, and every one is a same-state
duplicate, the dead `Stepper` `alternativeLabel` on a vertical orientation,
or a disabled control asked to be open; the remaining `Checkbox` quintuples
all pair `checked` with `defaultChecked` except the preset twin of the
quintuple drawn here. Component refinement in the same run: `Terminal`
`streaming`, the shared `Disclosure` `disabled` and `menuBase`'s `MenuItem` /
`SubMenuTrigger` `disabled`/`checked` were the last flag reads still taken
truthily — each now counts only boolean `true`, as the callers already
guaranteed; the regenerated index changes only `Terminal`'s prop
description, and the existing suites pass unchanged (no new unit test, per
the brief). The `blocks` Bombadil spec passes against the built preview,
and `app-40` measures zero horizontal overflow at 390/768/1280px. `Form`
stays deferred (no form-state library), colour picker / sonner extras stay
deferred until asked for, and MUI X stays out of scope. Every other MUI/shadcn
entry already has a component or an equivalent under another name.

## Run 66 — thirty-ninth block run (no new component)

Run 65 closed *boolean quintuples* and boolean+union *triples*, but its re-audit
never looked one level deeper: boolean *sextuples* (six booleans on one tag) and
five booleans plus a union value. A tag-aware scan of every component with
five or more boolean props, and of every five-booleans-plus-union combination,
against all 98 blocks found only three components with five booleans at all —
`Checkbox` (six), `Table` and `Tooltip` — and of the missing six-prop tags only
one coherent family: `Checkbox` quintuples written out at both explicit sizes
and `Table` with all five flags at `size="sm"` and `size="md"` (the all-five
table had only been drawn at `lg`). A sign-off ledger draws that family, plus
the `SwipeableDrawer`/`Chart`/`Tooltip` residue the same scan surfaced:

| # | Block | Why |
|---|---|---|
| 66 | **`app-41` — Six at once** (Application) | One ledger that needs all of them: a `Checkbox` with all six of its flags (`checked` + `defaultChecked` + `indeterminate` + `disabled` + `invalid` + `required` — the only six-boolean tag in the catalog), the five-flag box at `size="sm"` and `size="md"` in both its `checked` and `defaultChecked` forms (plus one unlocked four-flag small box), a `Table` with all five flags (`striped`/`hoverable`/`wrap`/`fullWidth`/`plainHeaders`) at `size="sm"` and `size="md"`, `SwipeableDrawer`s with both swipe locks `defaultOpen` on the physical `left` and `right`, a `Chart` `type="bar"` with `grid`/`legend`/`tooltip` all on, a `Tooltip` `inverted` + `disabled` + `toggle` at `placement="bottom"`, and a six-prop `Text`. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 99 templates), and `ds template app-41` answers with its 15 components in order. |

What was checked and left alone: no component was missing or partial — every
Missing and Partial row above is done. The remaining five-booleans-plus-union
tags are `Tooltip` quintuples, every one asking for a disabled, open tooltip;
the remaining `Checkbox` four-flag-plus-size tags are subsets of the five-flag
boxes drawn here (each subset's flags already sit on one tag at that size, with
one flag to spare); and the `SwipeableDrawer` `open` form of both swipe locks
is the controlled twin of the `defaultOpen` form drawn here. Component
refinement in the same run: the last raw boolean-state pass-throughs —
`createDialog`'s `open`/`defaultOpen`, `Disclosure`'s `open`/`defaultOpen`,
`Chip`'s `selected` and `Toggle`'s `pressed`/`defaultPressed` — now count only
real booleans, as `Checkbox`, `Switch`, `Menubar` and the `Modal`/`Popover`
call sites already did, so a truthy string such as `"false"` no longer opens a
dialog or presses a control; the regenerated index is unchanged for these
components, and the existing suites pass unchanged (no new unit test, per the
brief). The `blocks` Bombadil spec passes against the built preview. `Form`
stays deferred (no form-state library), colour picker / sonner extras stay
deferred until asked for, and MUI X stays out of scope. Every other MUI/shadcn
entry already has a component or an equivalent under another name.

## Run 67 — fortieth block run (no new component)

Run 66 closed *boolean sextuples*, but its re-audit never looked at the
dimension below booleans: numeric props, and whether a value outside a
component's clamp draws outside its range. A clamp scan of the catalog
found the same shape everywhere — `elevation` 0–24, `CardMedia` height
40–480, `Rating` `max` 1–10, meters 0…`max`, `Pagination` 1…`total`,
`ImageList` cols 1–12 / gap 0–32 / rowHeight 40–480, `NumberField`
min…max, `Slider` min…max, `Phone` width 120–480, `Chart` height floor
80, `Masonry` spacing 0–48, `AiContext` percent 0–100 — and none of them
had ever been drawn past an end, let alone at both ends on one block. A
calibration desk draws that residue:

| # | Block | Why |
|---|---|---|
| 67 | **`app-42` — At the clamps** (Application) | One calibration desk that needs both ends at once: `AppBar`/`Paper` elevations 0 and 24 (plus a `Paper` asked for 99 and an outlined one ignoring it), `CardMedia` heights 0→40 and 999→480, `Rating` `max` 1, 10, 99→10 and 0→5, `Progress` asked for -20 and 140, `Gauge` -5 and 250 of 200, `Capacity` -10 and 999 with 1 and 250 segments, `Spinner` -10 and 140, an `AiContext` past full, `Pagination` page 0 and 99 of 5 and total 0, `ImageList` cols/gap/rowHeight clamped low and high, `NumberField`s below `min` and above `max`, `Slider`s at both ends, `Phone` widths 60→120 and 999→480, a `Chart` asked for 20px, and `Masonry` spacing -10 and 99. No unit test (blocks are verified by Bombadil, per the run's brief); `npm run index:gen` added it to `packages/cli/index.json` (purely additive, 100 templates), and `ds template app-42` answers with its 19 components in order. |

Component refinement in the same run: `Task` was the last open-by-default
disclosure still forwarding `defaultOpen ?? true` raw into `Disclosure`,
whose `=== true` guard read a non-boolean (e.g. `"false"`) as closed —
`Task` now normalizes it the way `Plan` does (`=== false ? false : true`),
so a non-boolean reads as the open default, and `hoverOverlay`'s own
`open`/`defaultOpen` reads now count only real booleans too. The
regenerated index is unchanged for both (prop descriptions only live on
the public types), and the existing `Task` and `Tooltip` suites pass
unchanged (no new unit test, per the brief).

What was checked and left alone: no component was missing or partial —
every Missing and Partial row above is done. The `blocks` Bombadil spec
passes against the built preview. `Form` stays deferred (no form-state
library), colour picker / sonner extras stay deferred until asked for,
and MUI X stays out of scope. Every other MUI/shadcn entry already has
a component or an equivalent under another name.

## Rules for every run in this series


One component per run, in the order above unless a run says why it picked differently.
Each run, following `CONTRIBUTING.md`:

1. `packages/core/src/components/<Name>.tsx` + `<Name>.css` (one `@layer ds { … }` block,
   `--ds-*` tokens only, degenerate-prop guards in the house style: unknown
   variant/size reads as the default, only boolean `true` counts for flags, only
   functions count for callbacks, blank labels draw nothing).
2. Export from `packages/core/src/index.ts`; one line = one new
   `@neaguio/design-system/<kebab>` subpath.
3. Registry entry in `packages/cli/registry.json` (same order as `index.ts`), then
   `npm run index:gen` and commit the regenerated `packages/cli/index.json`.
4. Docs page in `src/docs/pages/components/<Name>.tsx` + one line in `src/docs/nav.ts`;
   `node tests/bombadil/gen.mjs` for its spec.
5. `tests/<Name>.test.tsx` (one file per component, `mount()`/`settle()` from
   `tests/helpers.tsx`); run `npm test`, `npm run typecheck`, `npm run test:cli` and
   `npm run check:index` before committing. Add a `CHANGELOG.md` `Unreleased` entry.
6. Mark the row done here (✅ + run number) and stop. The next run picks the next row.

## Deferred / explicitly out of scope

- **Form** (shadcn): React Hook Form binding. No form library exists here; `Field`
  covers labelled-field layout. Revisit only if a form-state library is adopted.
- **Range slider** (shadcn): ✅ **Run 18 (this run).** Extended `Slider`, no new component: a `[low, high]` tuple in `value`/`defaultValue` draws two native range inputs stacked on one track (`ds-slider__track`, filled low…high span), each labelled "minimum"/"maximum", with `onChange` getting the new tuple. Thumbs snap/clamp like the single thumb, never cross (equal allowed), inverted pairs read sorted, a malformed tuple reads as the full range, and `showValue` reads "low – high". Single-thumb behaviour and its `onChange` are unchanged apart from the widened tuple type. This was the first deferred bullet whose revisit condition (Missing table cleared) was met.
- **Colour picker / sonner extras** (shadcn, newer): no need yet. `Slider` now covers the range case above; colour picker and Toast extras stay deferred until asked for.
- **MUI X (Pro/Premium)**: Data Grid, Date/Time pickers, Tree View, charts — out of
  scope for the core catalog; `DataTable`, `DatePicker` and `TreeView` already cover
  the free-tier equivalents. Do not chase MUI X.
- **Themes / system-level MUI Lab components**: not components of this library.
