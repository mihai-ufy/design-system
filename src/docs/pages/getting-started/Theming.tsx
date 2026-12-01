import { PageShell } from "../../PageShell";
import { Code, DocTable, Section } from "../../kit";

const groups: [string, string, string][] = [
  ["Color primitives", "--ds-indigo-500, --ds-indigo-600, --ds-indigo-100, --ds-red-500, --ds-red-100, --ds-green-500, --ds-green-100, --ds-gray-0, --ds-gray-50, --ds-gray-200, --ds-gray-500, --ds-gray-900", "Raw palette values. Semantic tokens reference these."],
  ["Surfaces and text", "--ds-bg, --ds-surface, --ds-border, --ds-text, --ds-text-muted", "Page background, containers, dividers and text. Overridden in dark mode."],
  ["Primary", "--ds-primary, --ds-primary-hover, --ds-primary-soft", "Brand actions and their hover and tinted states."],
  ["Danger and success", "--ds-danger, --ds-danger-soft, --ds-success, --ds-success-soft", "Status colors and their tinted backgrounds."],
  ["Focus", "--ds-focus", "Focus ring color."],
  ["Typography", "--ds-font, --ds-text-sm, --ds-text-md, --ds-text-lg", "Font family and font sizes."],
  ["Space", "--ds-space-1, --ds-space-2, --ds-space-3, --ds-space-4, --ds-space-6", "4px, 8px, 12px, 16px and 24px."],
  ["Radius", "--ds-radius-sm, --ds-radius-md, --ds-radius-lg, --ds-radius-full", "Corner rounding."],
  ["Shadow", "--ds-shadow-sm, --ds-shadow-md", "Elevation."],
];

export default function ThemingPage() {
  return (
    <PageShell
      title="Theming"
      section="Getting started"
      description={<>Restyle the whole system with CSS custom properties: every component reads its colors, spacing, radii and type from <code>--ds-*</code> variables.</>}
    >
      <Section
        title="How tokens are loaded"
        description={<><code>src/index.ts</code> imports <code>./tokens/tokens.css</code>, so importing the library brings the tokens in.</>}
      >
        <p>
          The file defines defaults on <code>:root</code> in two layers: color primitives such as{" "}
          <code>--ds-indigo-500</code>, and semantic tokens such as <code>--ds-primary</code> that point at them.
          Prefer semantic tokens in your own styles so they follow the theme.
        </p>
        <Code lang="css" code={`:root {
  --ds-indigo-500: #6366f1;
  --ds-primary: var(--ds-indigo-500);
  --ds-bg: var(--ds-gray-50);
  --ds-surface: var(--ds-gray-0);
  --ds-text: var(--ds-gray-900);
}`} />
      </Section>

      <Section
        title="Dark mode"
        description={<>A <code>[data-theme="dark"]</code> block in the same file overrides only the tokens that change.</>}
      >
        <p>
          These are <code>--ds-bg</code>, <code>--ds-surface</code>, <code>--ds-border</code>, <code>--ds-text</code>,{" "}
          <code>--ds-text-muted</code>, <code>--ds-primary-soft</code>, <code>--ds-danger-soft</code> and{" "}
          <code>--ds-success-soft</code>. Everything else is shared with light mode.
        </p>
        <Code lang="css" code={`[data-theme="dark"] {
  --ds-bg: #0e1013; --ds-surface: #181b20; --ds-border: #2a2f37;
  --ds-text: #eceef2; --ds-text-muted: #9aa1ad;
  --ds-primary-soft: #1d2a4d; --ds-danger-soft: #3a1c1c; --ds-success-soft: #173323;
}`} />
      </Section>

      <Section
        title="Toggling the theme"
        description={<>Set the <code>data-theme</code> attribute on the document root, as the docs site's header button does (see <code>src/docs/App.tsx</code>).</>}
      >
        <Code code={`const toggleTheme = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
};`} />
        <p>
          Removing the attribute, or setting it to anything other than <code>dark</code>, gives the light defaults. The
          attribute is not persisted or derived from <code>prefers-color-scheme</code> automatically; add that yourself
          if you need it.
        </p>
      </Section>

      <Section
        title="Customizing tokens"
        description="Override variables in your own stylesheet, loaded after the library CSS."
      >
        <p>Override a semantic token to change one role, or a primitive to change every token that references it.</p>
        <Code lang="css" code={`:root {
  --ds-primary: #7c3aed;
  --ds-primary-hover: #6d28d9;
  --ds-radius-md: 4px;
}

/* Dark-only adjustment */
[data-theme="dark"] {
  --ds-surface: #11151b;
}`} />
        <p>Variables cascade, so you can also scope an override to a subtree, for example a single card:</p>
        <Code code={`<div style={{ "--ds-primary": "#d93b3b" }}>
  <Button>Scoped</Button>
</div>`} />
        <p>
          If you change <code>--ds-primary</code>, update <code>--ds-primary-hover</code>, <code>--ds-primary-soft</code>{" "}
          and <code>--ds-focus</code> too: they are separate tokens and are not derived automatically.
        </p>
      </Section>

      <Section
        title="Theme generator"
        description={<>Like shadcn's theme builder, the <a href="#/create">Create</a> page generates tokens for you.</>}
      >
        <p>
          Pick a preset, base color (Neutral, Slate, Stone, Zinc), accent,
          radius, shadow strength and font, preview them on many components, and export the resulting CSS. The same
          engine is in <code>src/theme/theme.ts</code>: <code>themeToCss(config)</code> returns the stylesheet and{" "}
          <code>applyTheme(config)</code> injects it at runtime. Hover, soft and on-primary colors are derived from the
          accent for you, and dark mode is generated alongside light.
        </p>
      </Section>

      <Section
        title="Token groups"
        description={<>You can also list tokens from the command line with <code>ds tokens [query]</code>.</>}
      >
        <DocTable
          wrap
          columns={["Group", "Variables", "Purpose"]}
          rows={groups.map(([g, v, p]) => [g, <code>{v}</code>, p])}
        />
      </Section>
    </PageShell>
  );
}
