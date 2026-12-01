import { PageShell } from "../../PageShell";
import { Code, DocTable, Section } from "../../kit";

export default function Solid2SupportPage() {
  return (
    <PageShell
      title="Solid 2.0 support"
      section="Getting started"
      description={<>This design system targets Solid 2.0 only: <code>solid-js ^2.0.4</code>, <code>@solidjs/web ^2.0.4</code> and <code>vite-plugin-solid</code> 3.x (pre-release).</>}
    >
      <Section title="What is different" description="Solid 1 is not supported. These are the changes you will notice in the source.">
        <DocTable
          columns={["Solid 1", "Solid 2 (used here)"]}
          rows={[
            [<code>{`import type { JSX } from "solid-js"`}</code>, <code>{`import type { JSX } from "@solidjs/web"`}</code>],
            [<code>splitProps(props, [...])</code>, <><code>omit(props, "a", "b")</code> from <code>solid-js</code></>],
          ]}
        />
        <p>
          Components such as <code>Button</code> and <code>TextField</code> use <code>omit</code> to strip
          their own props before spreading the rest onto the native element:
        </p>
        <Code code={`import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}

export function Button(props: ButtonProps) {
  const rest = omit(props, "variant", "class", "children");
  return <button type="button" {...rest} class={\`ds-btn \${props.class ?? ""}\`}>{props.children}</button>;
}`} />
      </Section>

      <Section
        title="Kobalte compatibility"
        description={<><code>@kobalte/core 2.0.0</code> declares Solid 2 peers and is our headless layer.</>}
      >
        <p>
          The <code>Switch</code> component wraps Kobalte's Switch and works with our Solid 2 setup. Other
          Kobalte-backed components (Tabs, Tooltip, Collapse) are planned and not yet implemented.
        </p>
        <DocTable
          columns={["Library", "Status"]}
          rows={[
            ["@kobalte/core 2.0.0", "Ready"],
            ["@zag-js/solid", <>Only the <code>next</code> tag</>],
            ["@ark-ui/solid, corvu", "Solid 1 only"],
          ]}
        />
        <p>Peer ranges are not runtime verification, so smoke-test third-party libraries before adopting them.</p>
      </Section>

      <Section title="Migration notes for consumers">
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
      </Section>
    </PageShell>
  );
}
