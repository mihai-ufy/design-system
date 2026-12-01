import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Queue, type QueueItemData } from "../../../components/ai/Queue";
import "../components/Browser.css";

const props = [
  ["items", "QueueItemData[]", "-", "Items with id, title, description?, completed?, attachments?. Split by completed."],
  ["onToggle", "(id, completed) => void", "-", "Called when an item's checkbox is toggled."],
  ["onRemove", "(id) => void", "-", "Shows a remove button on each item when provided."],
  ["pendingLabel", "string", "\"Queued\"", "Heading of the pending section."],
  ["completedLabel", "string", "\"Completed\"", "Heading of the completed section."],
  ["empty", "JSX.Element", "-", "Shown when there are no items."],
  ["class", "string", "-", "Extra class names."],
];

const initial: QueueItemData[] = [
  { id: "1", title: "Audit token usage", description: "Find hardcoded colours in components", attachments: [{ name: "tokens.css" }] },
  { id: "2", title: "Write Queue docs", description: "Props table and accessibility notes" },
  { id: "3", title: "Add dark mode screenshots" },
  { id: "4", title: "Set up CI", description: "Run typecheck on every push", completed: true },
  { id: "5", title: "Scaffold AI components", completed: true, attachments: [{ name: "Chat.tsx" }, { name: "Plan.tsx" }] },
];

export default function QueuePage() {
  const [items, setItems] = createSignal(initial);
  return (
    <PageShell title="Queue" section="AI Elements">
      <div class="brw">
        <p>Queue shows an agent's todo list, split into remaining and completed sections that can be collapsed.</p>
        <h2>Interactive example</h2>
        <Queue
          items={items()}
          onToggle={(id, completed) => setItems((l) => l.map((i) => (i.id === id ? { ...i, completed } : i)))}
          onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))}
        />

        <h2>Empty</h2>
        <Queue items={[]} empty="No tasks yet." />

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
          <li>Do keep items state in your app and update <code>completed</code> from <code>onToggle</code>.</li>
          <li>Don't use it for long-running task progress; use Progress or Plan instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Section headers are disclosure buttons, operable with Enter and Space.</li>
          <li>Each item indicator is a <code>role="checkbox"</code> button with <code>aria-checked</code> and a descriptive label.</li>
          <li>Lists are labelled with their section name and counts are shown visually.</li>
        </ul>
      </div>
    </PageShell>
  );
}
