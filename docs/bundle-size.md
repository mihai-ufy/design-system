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
