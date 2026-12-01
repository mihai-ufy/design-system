import { PageShell } from "../../PageShell";

const pre = {
  background: "var(--ds-color-surface, transparent)",
  padding: "var(--ds-space-3, 12px)",
  "border-radius": "var(--ds-radius-md, 6px)",
  overflow: "auto",
} as const;
const cell = { "text-align": "left", padding: "var(--ds-space-2, 8px)" } as const;

export default function Solid2SupportPage() {
  return (
    <PageShell title="Solid 2.0 support" section="Getting started">
      <p>
        This design system targets Solid 2.0 only. It depends on <code>solid-js ^2.0.4</code>,{" "}
        <code>@solidjs/web ^2.0.4</code> and builds with <code>vite-plugin-solid</code> 3.x (pre-release).
        Solid 1 is not supported.
      </p>

      <h2>What is different</h2>
      <table style={{ "border-collapse": "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th style={cell}>Solid 1</th>
            <th style={cell}>Solid 2 (used here)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={cell}><code>{`import type { JSX } from "solid-js"`}</code></td>
            <td style={cell}><code>{`import type { JSX } from "@solidjs/web"`}</code></td>
          </tr>
          <tr>
            <td style={cell}><code>splitProps(props, [...])</code></td>
            <td style={cell}><code>omit(props, "a", "b")</code> from <code>solid-js</code></td>
          </tr>
        </tbody>
      </table>
      <p>
        Components such as <code>Button</code> and <code>TextField</code> use <code>omit</code> to strip
        their own props before spreading the rest onto the native element:
      </p>
      <pre style={pre}>
        <code>{`import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}

export function Button(props: ButtonProps) {
  const rest = omit(props, "variant", "class", "children");
  return <button type="button" {...rest} class={\`ds-btn \${props.class ?? ""}\`}>{props.children}</button>;
}`}</code>
      </pre>

      <h2>Kobalte compatibility</h2>
      <p>
        <code>@kobalte/core 2.0.0</code> declares Solid 2 peers and is our headless layer. The{" "}
        <code>Switch</code> component wraps Kobalte's Switch and works with our Solid 2 setup. Other
        Kobalte-backed components (Tabs, Tooltip, Collapse) are planned and not yet implemented.
      </p>
      <table style={{ "border-collapse": "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th style={cell}>Library</th>
            <th style={cell}>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr><td style={cell}>@kobalte/core 2.0.0</td><td style={cell}>Ready</td></tr>
          <tr><td style={cell}>@zag-js/solid</td><td style={cell}>Only the <code>next</code> tag</td></tr>
          <tr><td style={cell}>@ark-ui/solid, corvu</td><td style={cell}>Solid 1 only</td></tr>
        </tbody>
      </table>
      <p>Peer ranges are not runtime verification, so smoke-test third-party libraries before adopting them.</p>

      <h2>Migration notes for consumers</h2>
      <ul>
        <li>Upgrade to <code>solid-js@^2</code> and <code>@solidjs/web@^2</code>.</li>
        <li>Use <code>vite-plugin-solid@next</code> (3.x); the <code>latest</code> 2.x is Solid 1 only.</li>
        <li>Import JSX types from <code>@solidjs/web</code> in your own wrappers.</li>
        <li>Replace <code>splitProps</code> with <code>omit</code> when forwarding props to our components.</li>
        <li>
          Check third-party peers first with <code>npm view &lt;pkg&gt; peerDependencies</code>. Solid 1
          snippets from other libraries may not apply.
        </li>
      </ul>
    </PageShell>
  );
}
