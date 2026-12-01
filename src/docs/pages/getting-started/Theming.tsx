import { PageShell } from "../../PageShell";

const pre = {
  background: "var(--ds-surface)",
  border: "1px solid var(--ds-border)",
  "border-radius": "var(--ds-radius-md)",
  padding: "var(--ds-space-4)",
  overflow: "auto",
  "font-size": "var(--ds-text-sm)",
};
const cell = { padding: "var(--ds-space-2) var(--ds-space-3)", "border-bottom": "1px solid var(--ds-border)", "text-align": "start", "vertical-align": "top" } as const;
const table = { width: "100%", "border-collapse": "collapse", "font-size": "var(--ds-text-sm)" } as const;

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
    <PageShell title="Theming" section="Getting started">
      <p>
        Theming is done entirely with CSS custom properties. Every component reads its colors, spacing, radii and type
        from <code>--ds-*</code> variables defined in <code>src/tokens/tokens.css</code>, so you can restyle the system
        without touching component code.
      </p>

      <h2>How tokens are loaded</h2>
      <p>
        <code>src/index.ts</code> imports <code>./tokens/tokens.css</code>, so importing the library brings the tokens
        in. The file defines defaults on <code>:root</code> in two layers: color primitives such as{" "}
        <code>--ds-indigo-500</code>, and semantic tokens such as <code>--ds-primary</code> that point at them.
      </p>
      <pre style={pre}><code>{`:root {
  --ds-indigo-500: #6366f1;
  --ds-primary: var(--ds-indigo-500);
  --ds-bg: var(--ds-gray-50);
  --ds-surface: var(--ds-gray-0);
  --ds-text: var(--ds-gray-900);
}`}</code></pre>
      <p>Prefer semantic tokens in your own styles so they follow the theme.</p>

      <h2>Dark mode</h2>
      <p>
        Dark mode is a <code>[data-theme="dark"]</code> block in the same file. It overrides only the tokens that
        change: <code>--ds-bg</code>, <code>--ds-surface</code>, <code>--ds-border</code>, <code>--ds-text</code>,{" "}
        <code>--ds-text-muted</code>, <code>--ds-primary-soft</code>, <code>--ds-danger-soft</code> and{" "}
        <code>--ds-success-soft</code>. Everything else is shared with light mode.
      </p>
      <pre style={pre}><code>{`[data-theme="dark"] {
  --ds-bg: #0e1013; --ds-surface: #181b20; --ds-border: #2a2f37;
  --ds-text: #eceef2; --ds-text-muted: #9aa1ad;
  --ds-primary-soft: #1d2a4d; --ds-danger-soft: #3a1c1c; --ds-success-soft: #173323;
}`}</code></pre>

      <h2>Toggling the theme</h2>
      <p>
        Set the <code>data-theme</code> attribute on the document root. The docs site's header button does exactly this
        (see <code>src/docs/App.tsx</code>):
      </p>
      <pre style={pre}><code>{`const toggleTheme = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
};`}</code></pre>
      <p>
        Removing the attribute, or setting it to anything other than <code>dark</code>, gives the light defaults. The
        attribute is not persisted or derived from <code>prefers-color-scheme</code> automatically; add that yourself
        if you need it.
      </p>

      <h2>Customizing tokens</h2>
      <p>
        Override variables in your own stylesheet, loaded after the library CSS. Override a semantic token to change
        one role, or a primitive to change every token that references it.
      </p>
      <pre style={pre}><code>{`:root {
  --ds-primary: #7c3aed;
  --ds-primary-hover: #6d28d9;
  --ds-radius-md: 4px;
}

/* Dark-only adjustment */
[data-theme="dark"] {
  --ds-surface: #11151b;
}`}</code></pre>
      <p>
        Variables cascade, so you can also scope an override to a subtree, for example a single card:
      </p>
      <pre style={pre}><code>{`<div style={{ "--ds-primary": "#d93b3b" }}>
  <Button>Scoped</Button>
</div>`}</code></pre>
      <p>
        If you change <code>--ds-primary</code>, update <code>--ds-primary-hover</code>, <code>--ds-primary-soft</code>{" "}
        and <code>--ds-focus</code> too: they are separate tokens and are not derived automatically.
      </p>

      <h2>Theme generator</h2>
      <p>
        Hand-editing tokens works, but like shadcn's theme builder you can also generate them. The{" "}
        <a href="#/create">Create</a> page lets you pick a preset, base color (Neutral, Slate, Stone, Zinc), accent,
        radius, shadow strength and font, previews them on many components, and exports the resulting CSS. The same
        engine is in <code>src/theme/theme.ts</code>: <code>themeToCss(config)</code> returns the stylesheet and{" "}
        <code>applyTheme(config)</code> injects it at runtime. Hover, soft and on-primary colors are derived from the
        accent for you, and dark mode is generated alongside light.
      </p>

      <h2>Token groups</h2>
      <table style={table}>
        <thead>
          <tr>
            <th style={cell}>Group</th>
            <th style={cell}>Variables</th>
            <th style={cell}>Purpose</th>
          </tr>
        </thead>
        <tbody>
          {groups.map(([g, v, p]) => (
            <tr>
              <td style={cell}>{g}</td>
              <td style={cell}><code>{v}</code></td>
              <td style={cell}>{p}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        You can also list tokens from the command line with <code>ds tokens [query]</code>.
      </p>
    </PageShell>
  );
}
