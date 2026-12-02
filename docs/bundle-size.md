# Bundle size

## Where the bytes go

**Importing everything** from the root (what bundlephobia-style tools measure): 578 KB raw / **170 KB gz JS** plus 159 KB raw / 23 KB gz CSS. This includes ~116 KB raw of lazy icon-set chunks. This number is probably what users quote, but real apps tree-shake and never pay it.

**A realistic app** importing 14 common components (Button, TextField, Select, Modal, Tooltip, Tabs, Checkbox, Switch, Toaster, Menu, Icon, Card, Badge, Popover): **87 KB gz JS + 6.2 KB gz CSS**. Unminified attribution:

| Source | Raw | Share of non-Solid code |
|---|---:|---:|
| `@kobalte/core` | 225 KB | |
| `@floating-ui/*` | 47 KB | |
| `@solid-primitives/*` (via Kobalte) | ~50 KB | |
| **Kobalte + its deps** | **~320 KB** | **~85%** |
| this library's own code (incl. 22.6 KB Lucide set) | 53.5 KB | ~15% |

For comparison, a similar-sized app using **only components that don't use Kobalte** (Button, TextField, NativeSelect, Card, Badge, Icon, Radio, Toggle, Textarea, Table, Pagination, Spinner) is **27 KB gz JS**, about **3× smaller**.

## Kobalte only where it pays

Checkbox, Switch, Avatar, Collapse/CollapseGroup, Accordion, Tabs, ToggleGroup and the AI disclosures (Reasoning, Tool, Task, Sources, ChainOfThought, Plan, Subagent, Trace) no longer use Kobalte. They are built on native inputs and two small in-house helpers: `src/components/disclosure.tsx` (show/hide parts, exit animation, accordion groups) and `src/components/roving.ts` (arrow-key focus). An app that uses only these and the other simple components never loads `@kobalte/core`.

Gzipped JS of a minified Vite build of an app importing one component from the root, Solid runtime included (Button alone: 16.4 KB):

| Component | Before | After |
|---|---:|---:|
| Tabs | 38.1 KB | 15.8 KB |
| ToggleGroup | 35.9 KB | 19.2 KB |
| Accordion | 35.8 KB | 17.0 KB |
| Checkbox | 29.5 KB | 17.8 KB |
| Reasoning | 29.2 KB | 19.2 KB |
| Collapse | 28.5 KB | 18.5 KB |
| Task, Tool | 27.9 KB | 17.4 KB |
| Switch | 21.5 KB | 15.8 KB |
| Avatar | 19.2 KB | 12.9 KB |
| Button, TextField, Card, Badge, Checkbox, Switch, Tabs, Accordion, Collapse, Avatar, ToggleGroup | 46.2 KB | 26.2 KB |
| Reasoning, Tool, Task, Sources, ChainOfThought, Plan, Message | 33.5 KB | 23.4 KB |
| The realistic 14-component app above | 89.2 KB | 86.6 KB |

The realistic app barely moves because Select, Modal, Tooltip, Menu, Popover and Toaster still bring Kobalte's shared core; that cost is now paid only by apps using menus, selects or overlays. Next candidates: Tooltip and the hover cards (InlineCitation, RelativeTimeCard, Description, ContextCard) via the `popover` attribute plus anchor positioning or `@floating-ui/dom`, depending on the browser-support target. After that, `@kobalte/core` could become an optional peer dependency.
