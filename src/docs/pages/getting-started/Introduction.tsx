import { PageShell } from "../../PageShell";
import { Code, DocTable, Section } from "../../kit";
import { href } from "../../router";

export default function IntroductionPage() {
  return (
    <PageShell
      title="Introduction"
      section="Getting started"
      description="A small SolidJS 2.0 library of design tokens and accessible components, with a docs site and a CLI that lets coding agents look up the right component."
    >
      <Section title="Principles" description="Five ideas shape every component.">
        <ul>
          <li><strong>Tokens first.</strong> Color, type, spacing, radius and shadow are CSS variables prefixed with <code>--ds-</code>. Components read them, so changing a token restyles everything.</li>
          <li><strong>Native by default.</strong> Button renders a real <code>&lt;button&gt;</code>, TextField a real <code>&lt;input&gt;</code>. Native attributes pass straight through.</li>
          <li><strong>Themeable.</strong> Light is the default; a <code>[data-theme="dark"]</code> override swaps the semantic tokens.</li>
          <li><strong>Solid 2.0 native.</strong> Components use <code>@solidjs/web</code> JSX and Solid 2.0 idioms such as <code>omit</code> instead of <code>splitProps</code>.</li>
          <li><strong>Agent friendly.</strong> Every component has machine-readable guidance on when to use it and when to avoid it.</li>
        </ul>
      </Section>

      <Section title="What is included">
        <DocTable
          wrap
          columns={["Part", "Where", "What it gives you"]}
          rows={[
            ["Tokens", <code>src/tokens/tokens.css</code>, "Color scales, semantic colors, type, spacing, radius, shadows, materials, icons, grid and motion."],
            ["Components", <code>@neaguio/design-system</code>, "Over 100 components, from Button and TextField to DataTable and Chart."],
            ["Docs", <code>src/docs</code>, "This site: foundations, component pages and guides."],
            [<><code>ds</code> CLI</>, <code>cli/ds.mjs</code>, "Search and lookup of components and tokens from the terminal, with no dependencies."],
          ]}
        />
      </Section>

      <Section title="A quick look" description="Importing from the package entry also loads the token and component styles.">
        <Code code={`import { Button, Card, TextField } from "@neaguio/design-system";

export function Example() {
  return (
    <Card>
      <TextField label="Email" />
      <Button variant="primary">Save</Button>
    </Card>
  );
}`} />
      </Section>

      <Section
        title="Built for agents"
        description={<>The <code>ds</code> CLI (from <code>@neaguio/design-system-cli</code>) reads <code>packages/cli/registry.json</code> and the core package's <code>tokens.css</code>, so agents get props, guidance and examples without scraping pages.</>}
      >
        <Code lang="bash" code={`npx ds docs suggest "settings page with email field and save"
npx ds docs lookup Button --json
npx ds tokens primary`} />
      </Section>

      <Section title="Where to go next">
        <ul>
          <li><a href={href("/getting-started/installation")}>Installation</a>: add the system to a project.</li>
          <li><a href={href("/getting-started/solid-2.0-support")}>Solid 2.0 support</a>: what changes from Solid 1.x.</li>
          <li><a href={href("/getting-started/theming")}>Theming</a>: override tokens and switch to dark mode.</li>
          <li><a href={href("/foundations/colors")}>Foundations</a>: colors, typography, spacing, radius and motion.</li>
          <li><a href={href("/components/button")}>Components</a>: start with Button.</li>
        </ul>
      </Section>
    </PageShell>
  );
}
