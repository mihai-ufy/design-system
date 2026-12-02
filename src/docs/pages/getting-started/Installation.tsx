import { PageShell } from "../../PageShell";
import { Code, DocTable, Section } from "../../kit";

export default function InstallationPage() {
  return (
    <PageShell
      title="Installation"
      section="Getting started"
      description="Set up a Solid 2.0 project, import the library and learn the day-to-day commands."
    >
      <Section title="Prerequisites">
        <ul>
          <li>Node.js with npm (the repo is an ES module project, <code>"type": "module"</code>).</li>
          <li>A Vite 6 build, with TypeScript 5.6 or newer.</li>
          <li>Solid 2.0 packages. The library does not work with Solid 1.x.</li>
        </ul>
      </Section>

      <Section title="Install dependencies" description="Runtime dependencies first, then build tooling.">
        <Code lang="bash" code={`npm install solid-js @solidjs/web @kobalte/core
npm install -D vite vite-plugin-solid@next typescript`} />
        <DocTable
          columns={["Package", "Version", "Purpose"]}
          rows={[
            [<code>solid-js</code>, <span dir="ltr">^2.0.4</span>, "Reactive core"],
            [<code>@solidjs/web</code>, <span dir="ltr">^2.0.4</span>, "DOM renderer and JSX types"],
            [<code>@kobalte/core</code>, <span dir="ltr">^2.0.0</span>, "Accessible primitives behind overlays, menus and form controls"],
            [<code>vite-plugin-solid</code>, <span dir="ltr">^3.0.0-next.27</span>, "JSX compilation for Solid 2.0"],
            [<code>vite</code>, <span dir="ltr">^6.0.0</span>, "Dev server and bundler"],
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
        title="Import the library"
        description={<>Everything is exported from one entry point, <code>src/index.ts</code>, published as <code>design-system</code>.</>}
      >
        <p>Importing it also loads the token and component stylesheets as side effects, so there is no separate CSS import.</p>
        <Code code={`import { Button, Card, TextField } from "design-system";`} />
        <p>
          Every component has a page under Components, and <code>npm run ds -- docs list</code> prints the full
          list from the terminal.
        </p>
      </Section>

      <Section title="First component">
        <Code code={`import { Button, Card, TextField } from "design-system";

export function Subscribe() {
  return (
    <Card title="Newsletter">
      <TextField label="Email" type="email" hint="We never share it" />
      <Button onClick={() => alert("Subscribed")}>Subscribe</Button>
    </Card>
  );
}`} />
        <p>
          <code>Button</code> accepts <code>variant</code> (<code>primary</code>, <code>secondary</code>, <code>ghost</code>,{" "}
          <code>danger</code>) and <code>size</code> (<code>sm</code>, <code>md</code>, <code>lg</code>). <code>TextField</code> needs a{" "}
          <code>label</code> (or an <code>aria-label</code>).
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
        <p>You can also run it with <code>node cli/ds.mjs</code>.</p>
      </Section>
    </PageShell>
  );
}
