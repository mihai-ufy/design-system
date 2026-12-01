import { PageShell } from "../../PageShell";

const pre = {
  background: "var(--ds-gray-50)",
  border: "1px solid var(--ds-border)",
  "border-radius": "var(--ds-radius-md)",
  padding: "var(--ds-space-3)",
  overflow: "auto",
  "font-size": "var(--ds-text-sm)",
} as const;
const cell = { "text-align": "left", padding: "var(--ds-space-2)", "border-bottom": "1px solid var(--ds-border)" } as const;

function Code(props: { children: string }) {
  return (
    <pre style={pre}>
      <code>{props.children}</code>
    </pre>
  );
}

export default function InstallationPage() {
  return (
    <PageShell title="Installation" section="Getting started">
      <p>
        The design system is a SolidJS 2.0 component library built on Kobalte. This page covers setting up a project, importing the library and its
        styles, and the commands you will use day to day.
      </p>

      <h2>Prerequisites</h2>
      <ul>
        <li>Node.js with npm (the repo is an ES module project, <code>"type": "module"</code>).</li>
        <li>A Vite 6 build, with TypeScript 5.6 or newer.</li>
        <li>Solid 2.0 packages. The library does not work with Solid 1.x.</li>
      </ul>

      <h2>Install dependencies</h2>
      <p>Runtime dependencies:</p>
      <Code>{`npm install solid-js @solidjs/web @kobalte/core`}</Code>
      <p>Build tooling:</p>
      <Code>{`npm install -D vite vite-plugin-solid typescript`}</Code>
      <table style={{ "border-collapse": "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th style={cell}>Package</th>
            <th style={cell}>Version</th>
            <th style={cell}>Purpose</th>
          </tr>
        </thead>
        <tbody>
          <tr><td style={cell}><code>solid-js</code></td><td style={cell}>^2.0.4</td><td style={cell}>Reactive core</td></tr>
          <tr><td style={cell}><code>@solidjs/web</code></td><td style={cell}>^2.0.4</td><td style={cell}>DOM renderer and JSX types</td></tr>
          <tr><td style={cell}><code>@kobalte/core</code></td><td style={cell}>^2.0.0</td><td style={cell}>Accessible primitives behind components such as Switch</td></tr>
          <tr><td style={cell}><code>vite-plugin-solid</code></td><td style={cell}>^3.0.0-next.27</td><td style={cell}>JSX compilation for Solid 2.0</td></tr>
          <tr><td style={cell}><code>vite</code></td><td style={cell}>^6.0.0</td><td style={cell}>Dev server and bundler</td></tr>
        </tbody>
      </table>

      <h2>Configure Vite</h2>
      <Code>{`import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig({
  plugins: [solid()],
});`}</Code>

      <h2>Import the library and CSS</h2>
      <p>
        <code>src/index.ts</code> is the single entry point. It imports the token stylesheet and the component stylesheet as side effects, so
        importing any component also loads the styles:
      </p>
      <Code>{`import "./tokens/tokens.css";
import "./components/components.css";`}</Code>
      <p>
        Exports: <code>Button</code>, <code>TextField</code>, <code>Card</code>, <code>Badge</code> and <code>Switch</code>, plus the
        <code> ButtonProps</code>, <code>TextFieldProps</code> and <code>SwitchProps</code> types.
      </p>
      <Code>{`import { Button, Card, TextField } from "./index";`}</Code>

      <h2>First component</h2>
      <Code>{`import { Button, Card, TextField } from "./index";

export function Subscribe() {
  return (
    <Card title="Newsletter">
      <TextField label="Email" type="email" hint="We never share it" />
      <Button variant="primary" onClick={() => alert("Subscribed")}>
        Subscribe
      </Button>
    </Card>
  );
}`}</Code>
      <p>
        <code>Button</code> accepts <code>variant</code> (<code>primary</code>, <code>secondary</code>, <code>ghost</code>,{" "}
        <code>danger</code>) and <code>size</code> (<code>sm</code>, <code>md</code>, <code>lg</code>). <code>TextField</code> requires a{" "}
        <code>label</code>.
      </p>

      <h2>Scripts</h2>
      <table style={{ "border-collapse": "collapse", width: "100%" }}>
        <thead>
          <tr><th style={cell}>Command</th><th style={cell}>What it does</th></tr>
        </thead>
        <tbody>
          <tr><td style={cell}><code>npm run dev</code></td><td style={cell}>Starts the Vite dev server (<code>vite --host 0.0.0.0</code>)</td></tr>
          <tr><td style={cell}><code>npm run build</code></td><td style={cell}>Production build with <code>vite build</code></td></tr>
          <tr><td style={cell}><code>npm run typecheck</code></td><td style={cell}>Runs <code>tsc --noEmit</code></td></tr>
          <tr><td style={cell}><code>npm run ds -- &lt;command&gt;</code></td><td style={cell}>Runs the <code>ds</code> CLI</td></tr>
        </tbody>
      </table>

      <h2>The ds CLI</h2>
      <p>
        <code>ds</code> is a zero-dependency CLI (<code>cli/ds.mjs</code>) that reads <code>cli/registry.json</code> and the token file. Run it
        with <code>npm run ds -- &lt;command&gt;</code> or <code>node cli/ds.mjs</code>.
      </p>
      <Code>{`npm run ds -- docs suggest "settings page with email field and save"
npm run ds -- docs search button
npm run ds -- docs list --category forms
npm run ds -- docs categories
npm run ds -- docs lookup Button --json
npm run ds -- tokens color
npm run ds -- validate`}</Code>
      <ul>
        <li><code>docs suggest</code> recommends components for a task description.</li>
        <li><code>docs lookup</code> prints props, use and avoid guidance, an example and related components.</li>
        <li><code>tokens</code> lists CSS variables from <code>tokens.css</code>, optionally filtered.</li>
        <li><code>validate</code> fails if the exports in <code>src/index.ts</code> and the registry drift apart.</li>
      </ul>
      <p>Components marked <code>planned</code> in the registry are documented but not implemented, so do not import them.</p>
    </PageShell>
  );
}
