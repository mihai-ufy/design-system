import { PageShell } from "../../PageShell";
import { For } from "solid-js";
import { Code, DocTable, Section } from "../../kit";
import { href } from "../../router";
import "./Theming.css";

const groups: [string, string, string[]][] = [
  ["Colors", "/foundations/colors", ["--ds-bg", "--ds-bg-alt", "--ds-surface", "--ds-border", "--ds-text", "--ds-text-secondary", "--ds-text-muted", "--ds-primary", "--ds-primary-hover", "--ds-primary-soft", "--ds-on-primary", "--ds-danger", "--ds-success", "--ds-warning", "--ds-focus", "--ds-indigo-500", "…"]],
  ["Typography", "/foundations/typography", ["--ds-font", "--ds-font-display", "--ds-font-mono", "--ds-text-xs … --ds-text-4xl", "--ds-weight-*", "--ds-leading-*", "--ds-tracking-*"]],
  ["Spacing", "/foundations/spacing", ["--ds-space-1 … --ds-space-24"]],
  ["Radius", "/foundations/radius", ["--ds-radius-xs", "--ds-radius-sm", "--ds-radius-md", "--ds-radius-panel", "--ds-radius-lg", "--ds-radius-xl", "--ds-radius-full"]],
  ["Elevation", "/foundations/materials", ["--ds-shadow-sm", "--ds-shadow-md", "--ds-shadow-lg", "--ds-ring", "--ds-glow-primary", "--ds-material-*"]],
  ["Icons", "/foundations/icons", ["--ds-icon-size-sm … --ds-icon-size-xl", "--ds-icon-stroke"]],
  ["Grid", "/foundations/grid", ["--ds-grid-*", "--ds-bp-sm … --ds-bp-xl"]],
  ["Motion", "/foundations/motion", ["--ds-duration-*", "--ds-ease-*"]],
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
        description={<><code>packages/core/src/index.ts</code> imports the stylesheets in <code>packages/core/src/tokens/</code>, so importing the library brings the tokens in.</>}
      >
        <p>
          <code>tokens.css</code> defines defaults on <code>:root</code> in two layers: color primitives such as{" "}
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
          It covers surfaces, text, the soft and text variants of each status color, shadows and the focus ring. Everything
          else, including spacing, radius, type and motion, is shared with light mode.
        </p>
        <Code lang="css" code={`[data-theme="dark"] {
  --ds-bg: #0a0a0b; --ds-surface: #131315; --ds-border: #26262b;
  --ds-text: #f4f4f5; --ds-text-secondary: #a1a1aa;
  --ds-primary-hover: #7c7ff5; --ds-primary-soft: rgb(99 102 241 / 0.16);
  --ds-success-text: #34d399; --ds-danger-text: #f87171;
  /* … */
}`} />
      </Section>

      <Section
        title="Toggling the theme"
        description={<>Set the <code>data-theme</code> attribute on the document root, or drop in the <a href={href("/components/theme-switcher")}>ThemeSwitcher</a> component.</>}
      >
        <Code code={`const toggleTheme = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
};`} />
        <p>
          Without the attribute you get the light defaults. <code>ThemeSwitcher</code> offers light, system and dark, and
          its system option reads <code>prefers-color-scheme</code> when picked. Neither persists the choice; the docs header stores
          it in <code>localStorage</code> (see <code>src/docs/App.tsx</code>).
        </p>
        <Code code={`import { ThemeSwitcher } from "@neaguio/design-system";

<ThemeSwitcher onChange={(theme) => localStorage.setItem("theme", theme)} />`} />
      </Section>

      <Section
        title="Customizing tokens"
        description="Override variables in your own stylesheet."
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
          If you change <code>--ds-primary</code>, update <code>--ds-primary-hover</code>, <code>--ds-primary-soft</code>,{" "}
          <code>--ds-focus</code>, <code>--ds-ring</code> and <code>--ds-glow-primary</code> too: they are separate tokens and
          are not derived automatically.
        </p>
      </Section>

      <Section
        title="Overriding component styles"
        description={<>The library's CSS is in a cascade layer, <code>@layer ds</code>, so your own rules win over it.</>}
      >
        <p>
          Any rule of yours that is not in a layer beats the library's, whatever its specificity and whichever stylesheet
          loads first. A class you pass to a component is enough:
        </p>
        <Code code={`<Button class="wide">Save</Button>

/* your CSS */
.wide { padding-inline: 32px; }`} />
        <p>
          Broad rules reach inside components too. Keep resets such as <code>{"* { margin: 0 }"}</code> in a layer ordered
          before the library's. The order statement must come before the library's CSS loads: in a <code>&lt;style&gt;</code>{" "}
          in <code>index.html</code>, or at the top of a stylesheet imported before the first component.
        </p>
        <Code lang="css" code={`@layer reset, ds;

@layer reset {
  * { margin: 0; }
}`} />
        <p>
          With Tailwind v4, put <code>@layer theme, base, ds, components, utilities;</code> before{" "}
          <code>@import "tailwindcss"</code> so its preflight stays under the library and its utilities stay above it.
        </p>
      </Section>

      <Section
        title="Theme generator"
        description={<>The <a href={href("/create")}>Create</a> page generates a full set of tokens for you.</>}
      >
        <p>
          Pick a preset, base color (Neutral, Slate, Stone, Zinc), accent, radius, shadow strength and font, preview them
          on many components, and export the resulting CSS. The same
          engine is in <code>src/theme/theme.ts</code>: <code>themeToCss(config)</code> returns the stylesheet and{" "}
          <code>applyTheme(config)</code> injects it at runtime. Hover, soft and on-primary colors are derived from the
          accent for you, and dark mode is generated alongside light.
        </p>
      </Section>

      <Section
        title="Token groups"
        description={<>You can also list tokens from the command line with <code>ds tokens [query]</code>.</>}
      >
        <DocTable wrap columns={["Group", "Tokens"]}>
          <For each={groups}>
            {([g, path, vars]) => (
              <tr>
                <td><a href={href(path)}>{g}</a></td>
                <td><div class="theming__vars"><For each={vars}>{(v) => <code>{v}</code>}</For></div></td>
              </tr>
            )}
          </For>
        </DocTable>
      </Section>
    </PageShell>
  );
}
