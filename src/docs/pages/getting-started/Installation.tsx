import { PageShell } from "../../PageShell";
import { Code, DocTable, Section } from "../../kit";

export default function InstallationPage() {
  return (
    <PageShell
      title="Installation"
      section="Getting started"
      description="Install the package in a Solid 2.0 project, import components and look them up from the terminal."
    >
      <Section title="Prerequisites">
        <ul>
          <li>Solid 2.0 (<code>solid-js</code> and <code>@solidjs/web</code>). The library does not work with Solid 1.x.</li>
          <li>A bundler that handles CSS imports. Vite 8 with <code>vite-plugin-solid</code> is what the library is built and tested with.</li>
          <li>TypeScript 5.7 or newer if you use TypeScript (Solid 2's own types need it); types ship with the package.</li>
        </ul>
      </Section>

      <Section title="Install" description="The package plus its peer dependencies, then build tooling.">
        <Code lang="bash" code={`npm install @neaguio/design-system solid-js @solidjs/web @kobalte/core
npm install -D vite vite-plugin-solid@next typescript`} />
        <DocTable
          columns={["Package", "Version", "Purpose"]}
          rows={[
            [<code>@neaguio/design-system</code>, <span dir="ltr">latest</span>, "Tokens, components and icon sets"],
            [<code>solid-js</code>, <span dir="ltr">^2.0.0</span>, "Reactive core (peer dependency)"],
            [<code>@solidjs/web</code>, <span dir="ltr">^2.0.0</span>, "DOM renderer and JSX types (peer dependency)"],
            [<code>@kobalte/core</code>, <span dir="ltr">^2.0.0</span>, "Overlays, menus and selects (optional peer)"],
            [<code>vite-plugin-solid</code>, <span dir="ltr">^3.0.0-next.27</span>, "JSX compilation for Solid 2.0"],
            [<code>vite</code>, <span dir="ltr">^8.4.0</span>, "Dev server and bundler"],
            [<code>typescript</code>, <span dir="ltr">&gt;=5.7</span>, "Type checking (optional)"],
          ]}
        />
      </Section>

      <Section title="Configure Vite">
        <Code title="vite.config.ts" code={`import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig({
  plugins: [solid()],
});`} />
        <p>
          The package ships compiled JavaScript plus a <code>solid</code> export condition with JSX-preserving
          source. <code>vite-plugin-solid</code> picks the latter, so server rendering and hydration (SolidStart)
          work without extra configuration.
        </p>
      </Section>

      <Section
        title="Import the library"
        description={<>Components, hooks and the default Lucide icons come from <code>@neaguio/design-system</code>; other icon sets from <code>@neaguio/design-system/icons/&lt;set&gt;</code>.</>}
      >
        <Code code={`import { Button, Card, TextField } from "@neaguio/design-system";
import { tabler } from "@neaguio/design-system/icons/tabler";`} />
        <p>
          There is no separate CSS import: the entry point loads the tokens and base styles, and each component
          loads its own stylesheet, so your bundle only carries the CSS of the components you use.
        </p>
        <p>
          Every component has a page under Components, and <code>npx ds docs list</code> prints the full list from
          the terminal.
        </p>
      </Section>

      <Section
        title="Without Kobalte"
        description={<><code>@kobalte/core</code> is an optional peer dependency. Only the overlays, menus and selects use it, so an app that does not use them can leave it out, as long as it imports from per-component entry points rather than the root.</>}
      >
        <p>
          Import each component from its own entry point (the component's file name in kebab-case). The root entry
          always needs Kobalte: bundlers resolve every module it re-exports, even the ones you do not use.
        </p>
        <Code code={`import { Button } from "@neaguio/design-system/button";
import { Tabs } from "@neaguio/design-system/tabs";`} />
        <p>
          These entry points need Kobalte: <code>alert-dialog</code>, <code>command-menu</code>,{" "}
          <code>context-menu</code>, <code>date-picker</code>, <code>drawer</code>, <code>menu</code>, <code>menubar</code>,{" "}
          <code>modal</code>, <code>popover</code>, <code>select</code>, <code>split-button</code> and <code>toast</code>,
          and the components built on them: <code>ai-context</code> and <code>model-selector</code>. Tooltip, ContextCard
          and InlineCitationCard do not, nor do the components that use them (<code>description</code>,{" "}
          <code>relative-time-card</code>, <code>message</code>, <code>checkpoint</code>).
        </p>
      </Section>

      <Section
        title="Fonts"
        description={<>The tokens name General Sans (display), DM Sans (body) and JetBrains Mono (code), with system fallbacks. The package does not bundle font files; load them in your <code>index.html</code>.</>}
      >
        <Code title="index.html" lang="text" code={`<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=general-sans@500,600,700&display=swap" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500&family=JetBrains+Mono:wght@400&display=swap" />`} />
      </Section>

      <Section title="First component">
        <Code code={`import { Button, Card, TextField } from "@neaguio/design-system";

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

      <Section
        title="The ds CLI"
        description={<>The package installs <code>ds</code>, a zero-dependency CLI that reads the component registry and the token file, so you and your agents get props, guidance and examples from the terminal.</>}
      >
        <Code lang="bash" code={`npx ds docs suggest "settings page with email field and save"
npx ds docs search button
npx ds docs list --category forms
npx ds docs categories
npx ds docs lookup Button --json
npx ds tokens color`} />
        <ul>
          <li><code>docs suggest</code> recommends components for a task description.</li>
          <li><code>docs lookup</code> prints props, use and avoid guidance, an example and related components.</li>
          <li><code>tokens</code> lists CSS variables from <code>tokens.css</code>, optionally filtered.</li>
        </ul>
      </Section>

      <Section title="Working on the design system" description="Commands in a clone of the repository.">
        <DocTable
          columns={["Command", "What it does"]}
          rows={[
            [<code>npm run dev</code>, <>Starts this docs site (<code>vite --host 0.0.0.0</code>)</>],
            [<code>npm run build</code>, <>Builds the docs site</>],
            [<code>npm run build:lib</code>, <>Builds the publishable package into <code>lib/</code></>],
            [<code>npm test</code>, <>Runs the component tests</>],
            [<code>npm run test:package</code>, <>Packs the package and builds a throwaway app against it</>],
            [<code>npm run typecheck</code>, <>Runs <code>tsc --noEmit</code></>],
            [<code>npm run ds -- validate</code>, <>Fails if the exports in <code>src/index.ts</code> and the registry drift apart</>],
          ]}
        />
      </Section>
    </PageShell>
  );
}
