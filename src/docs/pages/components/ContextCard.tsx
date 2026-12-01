import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { ContextCard } from "../../../components/ContextCard";
import "./ContextCard.css";

const props = [
  ['children', 'JSX.Element', 'required', 'Trigger content.'],
  ['content', 'JSX.Element', 'required', 'Card content.'],
  ['href', 'string', '-', 'Link target of the trigger.'],
  ['placement', '\'bottom-start\' | \'bottom\' | \'bottom-end\' | \'top-start\' | \'top\' | \'top-end\' | \'right\' | \'left\'', '\'bottom-start\'', 'Preferred side.'],
  ['openDelay', 'number', '300', 'Milliseconds before opening.'],
  ['closeDelay', 'number', '200', 'Milliseconds before closing.'],
];

export default function ContextCardPage() {
  return (
    <PageShell title="Context card" section="Components">
      <div class="ctx">
        <p>ContextCard reveals a preview of related information when a link is hovered or focused, like a user profile or reference summary.</p>
        <h2>Example</h2>
        <div class="ctx__row">
          <span>Maintained by <ContextCard href="#/components/context-card" content={<><strong>Ada Lovelace</strong><br />Design systems engineer.</>}>@ada</ContextCard>.</span>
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
          <li>Do keep it a non-essential preview of something the link already leads to.</li>
          <li>Don't put required actions or forms inside; touch users cannot hover.</li>
          <li>Don't use it for plain labels; use Tooltip.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Opens on keyboard focus as well as hover, and closes on Escape.</li>
          <li>Content is supplementary: the trigger link must work on its own.</li>
          <li>Not available on touch; the link navigates instead.</li>
        </ul>
      </div>
    </PageShell>
  );
}
