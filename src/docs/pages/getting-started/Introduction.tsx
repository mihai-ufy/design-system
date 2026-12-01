import { PageShell } from "../../PageShell";

const pre = {
  background: "var(--ds-surface)",
  border: "1px solid var(--ds-border)",
  "border-radius": "var(--ds-radius-md)",
  padding: "var(--ds-space-3)",
  overflow: "auto",
  "font-size": "var(--ds-text-sm)",
};
const cell = { padding: "var(--ds-space-2)", "border-bottom": "1px solid var(--ds-border)", "text-align": "start" } as const;
const muted = { color: "var(--ds-text-muted)" };

export default function IntroductionPage() {
  return (
    <PageShell title="Introduction" section="Getting started">
      <p style={muted}>
        This design system is a small SolidJS 2.0 library of design tokens and accessible components, plus a docs site and a command line tool that lets coding agents look up the right component.
      </p>

      <h2>Principles</h2>
      <ul>
        <li><strong>Tokens first.</strong> Color, type, spacing, radius and shadow are CSS variables prefixed with <code>--ds-</code>. Components read them, so changing a token restyles everything.</li>
        <li><strong>Native by default.</strong> Button renders a real <code>&lt;button&gt;</code>, TextField a real <code>&lt;input&gt;</code>. Native attributes pass straight through.</li>
        <li><strong>Themeable.</strong> Light is the default; a <code>[data-theme="dark"]</code> override swaps the semantic tokens.</li>
        <li><strong>Solid 2.0 native.</strong> Components use <code>@solidjs/web</code> JSX and Solid 2.0 idioms such as <code>omit</code> instead of <code>splitProps</code>.</li>
        <li><strong>Agent friendly.</strong> Every component has machine-readable guidance on when to use it and when to avoid it.</li>
      </ul>

      <h2>What is included</h2>
      <table style={{ "border-collapse": "collapse", width: "100%" }}>
        <thead>
          <tr><th style={cell}>Part</th><th style={cell}>Where</th><th style={cell}>What it gives you</th></tr>
        </thead>
        <tbody>
          <tr><td style={cell}>Tokens</td><td style={cell}><code>src/tokens/tokens.css</code></td><td style={cell}>Color scales, semantic colors, font, text sizes, spacing, radius and shadows.</td></tr>
          <tr><td style={cell}>Components</td><td style={cell}><code>src/index.ts</code></td><td style={cell}>Button, TextField, Card, Badge and Switch (Switch is built on Kobalte).</td></tr>
          <tr><td style={cell}>Docs</td><td style={cell}><code>src/docs</code></td><td style={cell}>This site: foundations, component pages and guides.</td></tr>
          <tr><td style={cell}><code>ds</code> CLI</td><td style={cell}><code>cli/ds.mjs</code></td><td style={cell}>Search and lookup of components and tokens from the terminal, with no dependencies.</td></tr>
        </tbody>
      </table>

      <h2>A quick look</h2>
      <p>Importing from the package entry also loads the token and component styles.</p>
      <pre style={pre}><code>{`import { Button, Card, TextField } from "design-system";

export function Example() {
  return (
    <Card>
      <TextField label="Email" />
      <Button variant="primary">Save</Button>
    </Card>
  );
}`}</code></pre>

      <h2>Built for agents</h2>
      <p>
        The <code>ds</code> CLI reads <code>cli/registry.json</code> and <code>tokens.css</code>, so agents get props, guidance and examples without scraping pages.
      </p>
      <pre style={pre}><code>{`npm run ds -- docs suggest "settings page with email field and save"
npm run ds -- docs lookup Button --json
npm run ds -- tokens primary
npm run ds -- validate`}</code></pre>
      <p>
        Components marked <code>status: "planned"</code> in the registry are documented but not implemented, and the CLI flags them so they are not imported by mistake.
      </p>

      <h2>Where to go next</h2>
      <ul>
        <li><a href="#/getting-started/installation">Installation</a>: add the system to a project.</li>
        <li><a href="#/getting-started/solid-2.0-support">Solid 2.0 support</a>: what changes from Solid 1.x.</li>
        <li><a href="#/getting-started/theming">Theming</a>: override tokens and switch to dark mode.</li>
        <li><a href="#/foundations/colors">Foundations</a>: colors, typography, spacing and radius.</li>
        <li><a href="#/components/button">Components</a>: start with Button.</li>
      </ul>
    </PageShell>
  );
}
