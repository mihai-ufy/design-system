import { PageShell } from "../../PageShell";
import { Code, DocTable, Section } from "../../kit";

export default function InstallationPage() {
  return (
    <PageShell
      title="Installation"
      section="Getting started"
      description="Set up a project with the SolidJS 2.0 library built on Kobalte, import its styles and learn the day-to-day commands."
    >
      <Section title="Prerequisites">
        <ul>
          <li>Node.js with npm (the repo is an ES module project, <code>"type": "module"</code>).</li>
          <li>A Vite 6 build, with TypeScript 5.6 or newer.</li>
          <li>Solid 2.0 packages. The library does not work with Solid 1.x.</li>
        </ul>
      </Section>

      <Section title="Install dependencies" description="Runtime dependencies first, then build tooling.">
        <Code lang="bash" code={`npm install solid-js @solidjs/web @kobalte/core`} />
        <Code lang="bash" code={`npm install -D vite vite-plugin-solid typescript`} />
        <DocTable
          columns={["Package", "Version", "Purpose"]}
          rows={[
            [<code>solid-js</code>, "^2.0.4", "Reactive core"],
            [<code>@solidjs/web</code>, "^2.0.4", "DOM renderer and JSX types"],
            [<code>@kobalte/core</code>, "^2.0.0", "Accessible primitives behind components such as Switch"],
            [<code>vite-plugin-solid</code>, "^3.0.0-next.27", "JSX compilation for Solid 2.0"],
            [<code>vite</code>, "^6.0.0", "Dev server and bundler"],
          ]}
        />
      </Section>

      <Section title="Configure Vite">
        <Code title="vite.config.ts" code={`import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig({
  plugins: [solid()],
});`} />
      </Section>

      <Section
        title="Import the library and CSS"
        description={<><code>src/index.ts</code> is the single entry point and loads the token and component stylesheets as side effects.</>}
      >
        <Code lang="tsx" code={`import "./tokens/tokens.css";
import "./components/components.css";`} />
        <p>
          Exports: <code>Button</code>, <code>TextField</code>, <code>Card</code>, <code>Badge</code> and <code>Switch</code>, plus the{" "}
          <code>ButtonProps</code>, <code>TextFieldProps</code> and <code>SwitchProps</code> types.
        </p>
        <Code code={`import { Button, Card, TextField } from "./index";`} />
      </Section>

      <Section title="First component">
        <Code code={`import { Button, Card, TextField } from "./index";

export function Subscribe() {
  return (
    <Card title="Newsletter">
      <TextField label="Email" type="email" hint="We never share it" />
      <Button variant="primary" onClick={() => alert("Subscribed")}>
        Subscribe
      </Button>
    </Card>
  );
}`} />
        <p>
          <code>Button</code> accepts <code>variant</code> (<code>primary</code>, <code>secondary</code>, <code>ghost</code>,{" "}
          <code>danger</code>) and <code>size</code> (<code>sm</code>, <code>md</code>, <code>lg</code>). <code>TextField</code> requires a{" "}
          <code>label</code>.
        </p>
      </Section>

      <Section title="Scripts">
        <DocTable
          columns={["Command", "What it does"]}
          rows={[
            [<code>npm run dev</code>, <>Starts the Vite dev server (<code>vite --host 0.0.0.0</code>)</>],
            [<code>npm run build</code>, <>Production build with <code>vite build</code></>],
            [<code>npm run typecheck</code>, <>Runs <code>tsc --noEmit</code></>],
            [<code>npm run ds -- &lt;command&gt;</code>, <>Runs the <code>ds</code> CLI</>],
          ]}
        />
      </Section>

      <Section
        title="The ds CLI"
        description={<><code>ds</code> is a zero-dependency CLI (<code>cli/ds.mjs</code>) that reads <code>cli/registry.json</code> and the token file.</>}
      >
        <Code lang="bash" code={`npm run ds -- docs suggest "settings page with email field and save"
npm run ds -- docs search button
npm run ds -- docs list --category forms
npm run ds -- docs categories
npm run ds -- docs lookup Button --json
npm run ds -- tokens color
npm run ds -- validate`} />
        <ul>
          <li><code>docs suggest</code> recommends components for a task description.</li>
          <li><code>docs lookup</code> prints props, use and avoid guidance, an example and related components.</li>
          <li><code>tokens</code> lists CSS variables from <code>tokens.css</code>, optionally filtered.</li>
          <li><code>validate</code> fails if the exports in <code>src/index.ts</code> and the registry drift apart.</li>
        </ul>
        <p>You can also run it with <code>node cli/ds.mjs</code>. Components marked <code>planned</code> in the registry are documented but not implemented, so do not import them.</p>
      </Section>
    </PageShell>
  );
}
