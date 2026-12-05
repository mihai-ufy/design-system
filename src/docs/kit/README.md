# Docs kit

Every docs page is built from these blocks (`src/docs/kit/index.tsx`, styles in `kit.css`). The goal is a calm page:
lots of space, one idea per section, the eye going **heading → one sentence → live demo**. Reference page:
`src/docs/pages/components/Button.tsx`.

```tsx
import { PageShell } from "../../PageShell";
import { Code, DoDont, DocTable, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
```

| Block | Use for |
| --- | --- |
| `PageShell description` | One sentence under the title saying what the thing is. Replaces the old intro `<p>`. |
| `Section title description?` | Every h2. `description` is **one** short sentence (optional). |
| `SubSection title description?` | h3 inside a section, e.g. one subcomponent in "API reference". |
| `Example code? layout? align? padding? minHeight? class? label?` | A live demo on a centred canvas with its source folded underneath ("View code"). |
| `Code code lang? title?` | Standalone highlighted code with copy (imports, CSS, shell). `lang`: `tsx` (default), `css`, `bash`, `text`. |
| `PropsTable rows` | Props: `[name, type, default, description]`. Renders 3 columns (Prop, Type, Default); the description sits behind an ⓘ button and is still exported by "View as markdown". Use `"-"` for no default. |
| `DocTable columns rows? / children? wrap?` | Any other table (tokens, keys, comparisons). Same look, scrolls sideways. |
| `DoDont do dont` | Usage guidance as two cards. One line per item. |

## Page anatomy (component pages)

1. `PageShell` with `description`.
2. A hero `Example` (no section) with the most typical use.
3. `Section "Usage"`: a `Code` block with `import { X } from "@neaguio/design-system";` and a minimal snippet.
4. One `Section` per variant/feature, each with a short description and an `Example code=…`.
5. `Section "Guidelines"` with `DoDont` (was "Usage" Do/Don't).
6. `Section "Accessibility"`: a short list.
7. `Section "API reference"`: `PropsTable` (one `SubSection` per subcomponent when there are several).

## Rules

- Say less. One sentence per description; move detail into the API reference or drop it.
- `Example` code must be real, copy-pasteable usage of the real props (check the component source). Keep it short:
  elide long data with `…`, omit docs-only wrappers.
- Demo layout: the canvas is already a centred, wrapping flex row with a 12px gap. Use `layout="column"`,
  `align="stretch"` (forms, lists, tables), `padding="none"` (edge-to-edge demos) or `minHeight` before adding CSS.
  Page CSS files only hold demo-specific layout; no prose, heading, table or box styles.
- Use the library's own components (Note, Badge, KeyboardInput…) inside docs where they fit.
- RTL: code always reads left to right (`pre`/`code`/`samp` are `direction: ltr` from `tokens.css`; `Code` and
  `Example` put `dir="ltr"` on their `<pre>`), while titles, copy buttons and "View code" follow the page direction.
  Code-like values outside `<code>` (version ranges, signed numbers) need `<span dir="ltr">`.
