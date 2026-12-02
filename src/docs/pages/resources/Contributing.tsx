import { PageShell } from "../../PageShell";
import { Code, DocTable, Section } from "../../kit";

const structure = [
  ["src/tokens", "CSS variables (--ds-*) with a [data-theme=\"dark\"] override"],
  ["src/components", "Component sources, each with its own Name.css; field-base.css and input-base.css are shared by the form components"],
  ["tests", "One Vitest file per component (tests/Name.test.tsx)"],
  ["src/index.ts", "Public exports; also imports the token and global theme CSS (components import their own)"],
  ["src/docs/nav.ts", "Single source of truth for docs sections and pages"],
  ["src/docs/pages/<section>/<Page>.tsx", "One docs page per nav entry, rendered with PageShell"],
  ["src/docs/router.ts", "Small hash router (#/components/button)"],
  ["cli/ds.mjs, cli/registry.json", "Agent CLI and the component registry it reads"],
];

const component = `import type { JSX } from "@solidjs/web";
import "./Badge.css";

export function Badge(props: { tone?: "neutral" | "info"; children: JSX.Element }) {
  return <span class={\`ds-badge ds-badge--\${props.tone ?? "neutral"}\`}>{props.children}</span>;
}`;

const navLine = `{ title: "Badge", path: "/components/badge", component: lazy(() => import("./pages/components/Badge")) },`;

export default function ContributingPage() {
  return (
    <PageShell
      title="Contributing"
      section="Resources"
      description={<>The repository layout and the steps for adding a component or a docs page. Run <code>npm install</code> and <code>npm run dev</code> to start the docs site locally.</>}
    >
      <Section title="Repository structure">
        <DocTable
          wrap
          columns={["Path", "Purpose"]}
          rows={structure.map((r) => [<code>{r[0]}</code>, r[1]])}
        />
      </Section>

      <Section title="Adding a component" description="Six steps, from source file to docs page.">
        <ol>
          <li>Create <code>src/components/Name.tsx</code>. Import JSX types from <code>@solidjs/web</code>. This is Solid 2.0, so use <code>omit</code> instead of <code>splitProps</code>.</li>
          <li>Add styles in <code>src/components/Name.css</code>, imported from the component, under a <code>ds-name</code> class prefix with BEM-style modifiers such as <code>ds-name--variant</code>.</li>
          <li>Export the component, and its props type if it has one, from <code>src/index.ts</code>.</li>
          <li>Add tests in <code>tests/Name.test.tsx</code>.</li>
          <li>Add a registry entry (see below).</li>
          <li>Add a docs page (see below).</li>
        </ol>
        <Code code={component} />
      </Section>

      <Section
        title="Adding a docs page"
        description={<>Create <code>src/docs/pages/&lt;section&gt;/Name.tsx</code> with a default export that renders <code>PageShell</code>.</>}
      >
        <p>Build the page from the docs kit and keep page styles in a sibling CSS file with a unique class prefix. Then add one line to the matching section in <code>src/docs/nav.ts</code>.</p>
        <Code code={navLine} />
      </Section>

      <Section
        title="Registry entry and validation"
        description={<>The CLI reads <code>cli/registry.json</code>; validation fails when it and the exports in <code>src/index.ts</code> drift apart.</>}
      >
        <p>Each component needs a name, status, category, description, <code>useWhen</code> and <code>avoidWhen</code> lists, keywords, props, an example and related components. Use <code>status: "available"</code> only when the component is exported from <code>src/index.ts</code>. Use <code>"planned"</code> for components that are documented but not built yet.</p>
        <Code lang="bash" code="npm run ds -- validate" />
        <p>Run it before every commit that touches components.</p>
      </Section>

      <Section title="Before you open a pull request">
        <Code lang="bash" code={"npm run typecheck\nnpm test\nnpm run build\nnpm run ds -- validate"} />
      </Section>

      <Section title="Conventions">
        <ul>
          <li>Use <code>--ds-*</code> tokens for color, spacing, radius and type. Do not hard-code values.</li>
          <li>Components must work in light and dark themes. Check both.</li>
          <li>Use native elements where possible, keep a visible <code>:focus-visible</code> style, and label every control.</li>
          <li>Extend native HTML attributes through props so consumers can pass <code>aria-*</code>, <code>disabled</code> and similar.</li>
          <li>Keep docs prose plain and short, and show live examples.</li>
        </ul>
      </Section>
    </PageShell>
  );
}
