import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Marker, MarkerIcon, MarkerContent } from "../../../components/ai/Marker";
import "./Marker.css";

const props = [
  ["Marker: variant", '"default" | "border" | "separator"', '"default"', "Inline note, note with bottom rule, or centered label between rules."],
  ["Marker: role", "string", "-", 'Forwarded. Use role="status" for live progress markers.'],
  ["Marker: class", "string", "-", "Extra class names."],
  ["MarkerIcon", "children", "-", "Decorative icon slot, aria-hidden."],
  ["MarkerContent: shimmer", "boolean", "false", "Animates the text for streaming/in-progress (static under reduced motion)."],
];

const Dot = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="5" /><path d="M8 5.5V8l1.5 1.5" /></svg>
);

export default function MarkerPage() {
  return (
    <PageShell title="Marker" section="AI">
      <div class="mk">
        <p>Marker adds inline status updates, system notes and labeled dividers to a conversation timeline.</p>

        <h2>Separator</h2>
        <div class="mk__box">
          <Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
          <Marker variant="separator"><MarkerContent>New messages</MarkerContent></Marker>
        </div>

        <h2>Default and border</h2>
        <div class="mk__box">
          <Marker><MarkerIcon><Dot /></MarkerIcon><MarkerContent>Conversation resumed</MarkerContent></Marker>
          <Marker variant="border"><MarkerContent>Model switched to Sonnet</MarkerContent></Marker>
        </div>

        <h2>Status</h2>
        <div class="mk__box">
          <Marker role="status"><MarkerIcon><Dot /></MarkerIcon><MarkerContent shimmer>Searching the web</MarkerContent></Marker>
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
          <li>Do use the separator variant for dates and unread boundaries.</li>
          <li>Do use <code>role="status"</code> for markers that update while work is in progress.</li>
          <li>Don't use it for user-actionable checkpoints; use Checkpoint.</li>
          <li>Don't rely on an icon alone; always include text.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Labeled dividers do not use <code>role="separator"</code>, so the text is announced; the rules are CSS only.</li>
          <li>Icons are <code>aria-hidden</code>.</li>
          <li>Shimmer stops under <code>prefers-reduced-motion</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
