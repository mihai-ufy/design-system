import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Entity } from "../../../components/Entity";
import { Button } from "../../../components/Button";
import "./Entity.css";

const props = [
  ["title", "string", "-", "Primary text; also the avatar name."],
  ["subtitle", "JSX.Element", "-", "Secondary text below the title."],
  ["src", "string", "-", "Avatar image URL; initials are the fallback."],
  ["media", "JSX.Element", "-", "Replaces the avatar."],
  ["action", "JSX.Element", "-", "Trailing content such as a button."],
  ["class", "string", "-", "Extra class names."],
];

export default function EntityPage() {
  return (
    <PageShell title="Entity" section="Components">
      <div class="ent">
        <p>Entity represents a person, team or project as an avatar with a title and subtitle.</p>

        <h2>Default</h2>
        <div class="ent__row">
          <Entity title="Ada Lovelace" subtitle="ada@example.com" />
        </div>

        <h2>With action</h2>
        <div class="ent__row">
          <Entity title="Platform team" subtitle="12 members" action={<Button size="sm" variant="secondary">Invite</Button>} />
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use it in lists of people, teams or projects.</li>
          <li>Do keep the subtitle short; long text is truncated.</li>
          <li>Don't put more than one action in the action slot.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The avatar exposes the title as its name; the text is plain content.</li>
          <li>Interactive actions must be real buttons or links.</li>
        </ul>
      </div>
    </PageShell>
  );
}
