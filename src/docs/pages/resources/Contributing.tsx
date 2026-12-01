import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Contributing.css";

const structure = [
  ["src/tokens", "CSS variables (--ds-*) with a [data-theme=\"dark\"] override"],
  ["src/components", "Component sources and components.css"],
  ["src/index.ts", "Public exports; also imports token and component CSS"],
  ["src/docs/nav.ts", "Single source of truth for docs sections and pages"],
  ["src/docs/pages/<section>/<Page>.tsx", "One docs page per nav entry, rendered with PageShell"],
  ["src/docs/router.ts", "Small hash router (#/components/button)"],
  ["cli/ds.mjs, cli/registry.json", "Agent CLI and the component registry it reads"],
];

const component = `import type { JSX } from "@solidjs/web";

export function Badge(props: { tone?: "neutral" | "info"; children: JSX.Element }) {
  return <span class={\`ds-badge ds-badge--\${props.tone ?? "neutral"}\`}>{props.children}</span>;
}`;

const navLine = `{ title: "Badge", path: "/components/badge", component: lazy(() => import("./pages/components/Badge")) },`;

export default function ContributingPage() {
  return (
    <PageShell title="Contributing" section="Resources">
      <div class="contrib">
        <p>This guide covers the repository layout and the steps for adding a component or a docs page. Run <code>npm install</code> and <code>npm run dev</code> to start the docs site locally.</p>

        <h2>Repository structure</h2>
        <table>
          <thead><tr><th>Path</th><th>Purpose</th></tr></thead>
          <tbody>
            <For each={structure}>{(r) => <tr><td><code>{r[0]}</code></td><td>{r[1]}</td></tr>}</For>
          </tbody>
        </table>

        <h2>Adding a component</h2>
        <ol>
          <li>Create <code>src/components/Name.tsx</code>. Import JSX types from <code>@solidjs/web</code>. This is Solid 2.0, so use <code>omit</code> instead of <code>splitProps</code>.</li>
          <li>Add styles to <code>src/components/components.css</code> under a <code>ds-name</code> class prefix, with BEM-style modifiers such as <code>ds-name--variant</code>.</li>
          <li>Export the component, and its props type if it has one, from <code>src/index.ts</code>.</li>
          <li>Add a registry entry (see below).</li>
          <li>Add a docs page (see below).</li>
        </ol>
        <pre><code>{component}</code></pre>

        <h2>Adding a docs page</h2>
        <p>Create <code>src/docs/pages/&lt;section&gt;/Name.tsx</code> with a default export that renders <code>PageShell</code>. Put page styles in a sibling CSS file with a unique class prefix. Then add one line to the matching section in <code>src/docs/nav.ts</code>.</p>
        <pre><code>{navLine}</code></pre>

        <h2>Registry entry and validation</h2>
        <p>The CLI reads <code>cli/registry.json</code>. Each component needs a name, status, category, description, <code>useWhen</code> and <code>avoidWhen</code> lists, keywords, props, an example and related components. Use <code>status: "available"</code> only when the component is exported from <code>src/index.ts</code>. Use <code>"planned"</code> for components that are documented but not built yet.</p>
        <pre><code>npm run ds -- validate</code></pre>
        <p>Validation fails when the exports in <code>src/index.ts</code> and the registry drift apart. Run it before every commit that touches components.</p>

        <h2>Before you open a pull request</h2>
        <pre><code>{"npm run typecheck\nnpm run build\nnpm run ds -- validate"}</code></pre>

        <h2>Conventions</h2>
        <ul>
          <li>Use <code>--ds-*</code> tokens for color, spacing, radius and type. Do not hard-code values.</li>
          <li>Components must work in light and dark themes. Check both.</li>
          <li>Use native elements where possible, keep a visible <code>:focus-visible</code> style, and label every control.</li>
          <li>Extend native HTML attributes through props so consumers can pass <code>aria-*</code>, <code>disabled</code> and similar.</li>
          <li>Keep docs prose plain and short, and show live examples.</li>
        </ul>
      </div>
    </PageShell>
  );
}
