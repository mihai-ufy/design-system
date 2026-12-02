# Component reuse audit

Date: 2026-12-01. Scope: every component in `src/components/` and `src/components/ai/`, and every docs page in
`src/docs/pages/components/` and `src/docs/pages/ai/`. The question was: **when a component needs something the
library already has (Button, Badge, Separator, Checkbox…), does it use that component, or does it hand-roll it?**

Method: four read-only audit subagents (core A–I, core K–Z, AI components, docs pages), then three implementation
subagents on separate files, then before/after full-page screenshots of all 106 component and AI pages.

## Summary

Reuse is mostly good. 49 of 93 component files already import other library components (for example AlertDialog→Button,
DataTable→Table/Pagination, Tool→Badge/CodeBlock/Spinner, Subagent→Badge/Spinner/StatusDot). Most remaining
hand-rolled markup can't reuse a component today because the component doesn't support it. Four gaps in the
library cause most of these:

| Missing in the library | Hand-rolled copies it causes |
| --- | --- |
| **No compact or icon-only square Button.** The smallest Button is 32px, `circle` is fully round, and `ghost` has no hover background. | Close "×" in Modal/Drawer (28px), Popover (24px), Toast (24px): three different sizes and hovers. Also SidebarTrigger, ThemeToggle, TablePagination arrows, Calendar nav (28px), Attachment remove, InlineCitation arrows, Snippet "Copy". |
| **`.ds-btn:hover` sets `transform`.** It overrides positioning transforms. | Carousel prev/next and the MessageScroller jump button can't use Button without the button jumping on hover. |
| **Checkbox and Textarea always render a visible label.** | DataTable row checkboxes, Feedback comment box, Chat/PromptInput composers. |
| **Spinner always sets `role="status"`.** No decorative mode. | Button's own `ds-btn__spinner`, TestResults' running icon. |

Fixing these (for example a Button `size="xs"`/`shape="icon"`, a hidden-label option on Checkbox/Textarea, a
decorative Spinner) would unlock about 15 more reuse changes. They are API decisions, so this pass doesn't make them.

## Changes made in this pass

### Core components
| Where | Before | After |
| --- | --- | --- |
| `TablePagination` | raw `<select>` + chevron, CSS copied from NativeSelect | `NativeSelect size="sm"` |
| `Toast` action | `<button class="ds-toast__action">` styled like a secondary button | `Button variant="secondary" size="sm"` |
| `SidebarSeparator` | `<div role="none">` 1px line | `Separator` |
| `ItemSeparator` | `<div role="none">` 1px line | `Separator` |
| `Field` label | hand-made `<label>` + `*` span | `Label` (`required`, `disabled`) |
| `DataTable` filter | raw `<input type="search">` with its own border | `TextField type="search" size="sm"` |
| `Menu` default trigger | `ds-menu__trigger` copying Button secondary md | Button classes (same as SplitButton) |

### AI components
| Where | Before | After |
| --- | --- | --- |
| `Terminal`, `StackTrace` copy | their own `copied` signal + 1500ms timer, two copies | `createCopy()` from Snippet (already shared with CodeBlock) |
| `Terminal` "Jump to latest" | raw `<button>` | `Button size="sm" variant="secondary" shape="pill"` (same as Chat) |
| `TaskItemFile` | hand-made mono chip | `Badge mono size="sm" tone="outline"` (same as Queue) |
| `ChainOfThought` pending dot | `.ds-cot__dot` span | `StatusDot tone="neutral"` |
| `StackTrace` "Show internal frames" | native checkbox | `Checkbox size="sm"` |

### Docs pages
| Page | Before | After |
| --- | --- | --- |
| AI › MessageScroller, Checkpoint, PromptInput, Suggestion | chat bubbles built from page CSS | `Bubble` |
| AI › MessageScroller | Example code used a `<MessageRow>` component that doesn't exist | real, copy-pasteable code |
| Scroller | hand-made `scr__chip` pills | `Badge` |
| Resizable | `rsz__box` re-creating `.ds-card` | `Card padding="none"` |
| Sidebar | "Ctrl/Cmd+B" as plain text | `KeyboardInput` |
| Pagination | inline-styled muted text | `Text size="sm" color="muted"` |
| Tooltip | Usage code had a raw `<button>`; code said `<Button>` while the demo used `variant="secondary"` | code matches the demo |
| Label | page CSS patched `.ds-input:disabled`, which the base style lacked | moved into `components.css` |

## Considered and skipped

- **Pagination items, ThemeSwitcher radios, Feedback rating:** different semantics (radio or `aria-current`) or a different look; Button/ToggleGroup would change behaviour.
- **AI disclosures (Reasoning, ChainOfThought, Task, Tool, Plan, Subagent, Sources, Trace):** they use the in-house disclosure parts (`src/components/disclosure.tsx`) with custom headers. `Collapse` is all-in-one (title + chevron at the end) and can't express them.
- **Menu/Menubar/CommandMenu/ContextMenu shortcuts:** these are plain muted `<kbd>` on purpose; `KeyboardInput` draws a keycap.
- **TextField/Textarea/Radio/Slider labels:** these share `.ds-field__*` classes, which is consistent already. Moving them to `Label`/`ErrorMessage` is a system-wide design call.
- **ButtonGroup separator:** Separator leaves out `aria-orientation` for horizontal, which the test and a11y need.
- **Capacity/Gauge vs Progress:** these are `meter`s, not progress bars.
- **FileTree vs TreeView, ModelSelector vs Menu:** the AI versions need features the base components lack.
- **PromptInput chips → Attachment, Questionnaire bar → Progress, Combobox chip → Badge, DatePicker clear → Button:** possible, but each changes visuals or loses ARIA (`aria-valuetext`). Do them after the Button size work above.
- **Docs: Field/Label raw `<input class="ds-input">`:** on purpose (Field wraps any control). **Sidebar logo tile:** a brand mark, not an avatar.

## Also noticed (not reuse)

- `NavigationMenu.css` and `Tabs.css` (docs pages) patch component internals at mobile widths. These look like component responsiveness bugs.
- The close buttons in Modal (28px, bg-alt hover), Popover (24px, primary-soft hover) and Toast (24px, bg-alt hover) are inconsistent with each other.

- After this pass, the StackTrace "Show internal frames" checkbox uses the library `Checkbox`. Unchecked, Checkbox is a circle filled with `--ds-border`, which has low contrast on `--ds-bg-alt` panels. Consider giving the unchecked control a visible border or a surface fill.

## Results

- `npm run typecheck`: clean. `npm test`: 111 files, 1131 tests pass. `npm run build`: ok. `ds validate`: ok.
- Two tests were updated for the reused components: `Field` (required marker now `.ds-label__required`) and `Menu` (the trigger carries Button classes).
- Before/after full-page screenshots of all 106 component and AI pages, pixel-diffed. 13 pages changed; 93 are pixel-identical (including Menu, NativeSelect, TextField, Phone).

| Page | Visual change |
| --- | --- |
| Field, Item, Sidebar (separator), Resizable, Pagination | none, or sub-pixel |
| Table / TablePagination | select is the standard NativeSelect sm: about 1px taller, slightly wider |
| Data table | filter is a standard TextField: md radius, about 4px taller |
| Toast | action button is a Button sm: 32px tall, 14px text |
| Menu | trigger is a real secondary Button: transparent background, 1px hover lift |
| Terminal | "Jump to latest" looks the same (pill, opaque) |
| Task | file chips are outline mono Badges (lighter, rounder) |
| ChainOfThought | pending dot is an 8px StatusDot (was 6px) |
| StackTrace | library Checkbox (see the contrast note above) |
| AI pages with chat demos | Bubbles size to their text and use the library's md text, so they're slightly larger |
| Scroller | chips are outline Badges (slightly smaller text) |
| Sidebar page | shortcut shown as keycaps |
| Tooltip page | code strings only |

---

# Follow-up pass: Blocks and Create pages

Date: 2026-12-01. Scope: the Blocks page (`src/docs/pages/blocks/Blocks.tsx` and all 60 blocks in `library/`) and the Create page
(`Create.tsx`, `Examples.tsx`, `AiExamples.tsx`). Same question as above, same method: three subagents on separate block groups, the
page shells by hand, before/after screenshots of each changed block's stage.

## Page shells
| Where | Before | After |
| --- | --- | --- |
| Blocks › category filters | raw `<button class="blocks__chip" aria-pressed>` with copied toggle styles | `Toggle variant="outline"` |
| Blocks › hero lead, block descriptions | `<p>`/`<span>` styled in page CSS | `Text color="muted"` |
| Create › Presets, Random | `create-chip` buttons | `Button size="sm" variant="secondary"`, Random is `variant="ghost"` with an `Icon` prefix |
| Create › Base color | `create-chip` buttons with `aria-pressed` | `ToggleGroup variant="outline" size="sm"` (single choice, roving focus) |
| Create › Accent swatches | raw round buttons with `aria-pressed` | `Toggle size="sm"` each holding a color dot |
| Create › Icon library cards | raw buttons styled as cards | vertical `ToggleGroup variant="outline"`, each item holds the name and a preview row |
| Create › Export | two hand-styled `<pre>` blocks with `h3` labels | `CodeBlock` (`theme.css`, `App.tsx`) with their own copy button; hints are `Text` |
| Create › preview frames | `create-frame__card` re-creating `.ds-card` | `Card padding="md"/"none"` (keeps `--ds-shadow-sm` so the Shadow control still shows) |
| Create › examples layout | `create-stack` / `create-row` / `create-stat` page classes | `Stack` (column, row wrap) |
| Create › "Verify code" Field | `<input class="create-native">`, a class that didn't exist (unstyled input) | `class="ds-input"` like the Field docs |
| Create › StatusDots followed by their own text | `label="Online"` + visible "Online" (read twice) | decorative dots |
| Create › AI Sources paragraph | `<p style={{ margin: 0 }}>` | `Text` |

## Blocks (41 of 60 changed)
- Muted/caption paragraphs and spans in almost every block → `Text` (`color`, `size`, `as`), with layout-only styles left on `style`.
- Hand-built row lists → `Item`/`ItemGroup`/`ItemSeparator`: app-01 mega-menu links (`Item href`), dash-04 activity feed, data-05 paginated list (in a `Card padding="none"`), set-02 notification toggles, set-03 sessions, set-04 members.
- data-01 and set-05 bordered surfaces → `Card`; data-03 user cells → `Entity` with an `Avatar`; side-02 "Ctrl+B" mono Badge → `KeyboardInput`.
- dash-06: the card footer's wrapper didn't grow, so "Upgrade plan" never reached the right edge (`flex: 1`).

Visual changes: Item rows use Item's type scale (title 13px medium, description 13px) and a 12px inset; data-03 names are Entity's 13px semibold; text that was 14px (`0.875rem`) is now Text `sm` (13px); mkt-01's lead is 20px (`lg`, was 18px); set-05 key boxes have the Card radius. Create's Blocks-style chips now look like Toggles (muted text, primary-soft when pressed).

## Considered and skipped
- **Bold headings and 700-weight text** (every block `h1`–`h3`, hero headings, prices, stat values, unread mail names, the Create panel title). `Text` can't express them: its heaviest weight is `semibold`, which resolves to 500, it resets line-height to 1.5, and it has no size above `xl`. A `weight="bold"` (or a `Heading` component) and a `2xl` size would unlock these.
- **No 14px Text size** (`--ds-text-input`, used by Button text): app-06's search placeholder stays raw.
- **No `inherit`/on-primary Text color:** mkt-06 banner text and auth-02's testimonial on a gradient stay raw.
- **No `VisuallyHidden`:** screen-reader-only spans in data-03, set-02 and shop-05 stay hand-rolled.
- **No selected state on `Item`:** app-03's mail rows stay `<button aria-pressed>`.
- **No color picker:** Create's custom accent stays a native `<input type="color">`.
- **Create section titles** (uppercase overline): Text has no overline style.
- **Entity** in mkt-04 (shrinks the testimonial name) and set-04 (title can't hold the "You" Badge); **ButtonGroup** for data-02's two buttons (merges their borders); **Item** for app-06 notifications (one sentence, not title + description), shop-03 cart lines (64px thumbnails) and footer link columns.
- Structural flex/grid wrappers in blocks stay inline styles rather than `Stack`: blocks are copy-paste code and that would be churn without a visual gain. Plain text `<a>` links stay (no Link component).

Results: `npm run typecheck` clean, `npm test` 113 files / 1175 tests pass, `npm run build` ok, `ds validate` ok.
