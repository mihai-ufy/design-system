import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Queue, type QueueItemData } from "../../../../packages/core/src/components/ai/Queue";

const props: PropRow[] = [
  ["items", "QueueItemData[]", "-", "Items with id, title, description?, completed?, attachments?. Split by completed."],
  ["onToggle", "(id, completed) => void", "-", "Called when an item's checkbox is toggled."],
  ["onRemove", "(id) => void", "-", "Shows a remove button on each item when provided."],
  ["pendingLabel", "string", "\"Queued\"", "Heading of the pending section."],
  ["completedLabel", "string", "\"Completed\"", "Heading of the completed section."],
  ["empty", "JSX.Element", "\"Queue is empty.\"", "Shown when there are no items."],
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
    <PageShell
      title="Queue"
      section="AI Elements"
      description="Shows an agent's todo list, split into remaining and completed sections that can be collapsed."
    >
      <Example
        align="stretch"
        code={`const [items, setItems] = createSignal<QueueItemData[]>([…]);

<Queue
  items={items()}
  onToggle={(id, completed) => setItems((l) => l.map((i) => (i.id === id ? { ...i, completed } : i)))}
  onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))}
/>`}
      >
        <Queue
          items={items()}
          onToggle={(id, completed) => setItems((l) => l.map((i) => (i.id === id ? { ...i, completed } : i)))}
          onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))}
        />
      </Example>

      <Section title="Usage">
        <Code code={`import { Queue } from "@neaguio/design-system";

<Queue items={[{ id: "1", title: "Write docs" }, { id: "2", title: "Ship", completed: true }]} />`} />
      </Section>

      <Section title="Empty" description={<>Pass <code>empty</code> to say what is missing.</>}>
        <Example align="stretch" code={`<Queue items={[]} empty="No tasks yet." />`}>
          <Queue items={[]} empty="No tasks yet." />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[<>Keep items state in your app and update <code>completed</code> from <code>onToggle</code>.</>]}
          dont={["Use it for long-running task progress; use Progress or Plan instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Section headers are disclosure buttons, operable with Enter and Space.</li>
          <li>Each item indicator is a <code>role="checkbox"</code> button with <code>aria-checked</code> and a descriptive label.</li>
          <li>Lists are labelled with their section name and counts are shown visually.</li>
          <li>Focus follows a toggled item's checkbox into the other section; removing an item moves focus to the next item's Remove button, else the previous one's, else the section header, or the empty message once nothing is left.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
