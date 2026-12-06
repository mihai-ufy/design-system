import { createSignal, For, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Button } from "../../../components/Button";
import { Bubble, BubbleContent } from "../../../components/ai/Bubble";
import { Checkpoint, CheckpointIcon, CheckpointLabel, CheckpointTrigger } from "../../../components/ai/Checkpoint";
import "./Checkpoint.css";

const checkpointProps: PropRow[] = [
  ["active", "boolean", "false", "Highlights the checkpoint as the currently restored point: the text and the rule take the primary color."],
  ["children", "JSX.Element", "-", "Icon, label and trigger parts, followed automatically by a decorative rule."],
  ["class", "string", "-", "Extra class names on the root <div>."],
  ["...rest", "div attributes", "-", "Forwarded to the root <div>: id, aria-*, data-*, handlers."],
];

const iconProps: PropRow[] = [
  ["children", "JSX.Element", "bookmark icon", "Custom icon replacing the default bookmark (which is aria-hidden). CheckpointIcon takes no class or other attributes."],
];

const labelProps: PropRow[] = [
  ["children", "JSX.Element", "-", "Small text that doesn't wrap, e.g. a timestamp. CheckpointLabel takes no class or other attributes."],
];

const triggerProps: PropRow[] = [
  ["tooltip", "JSX.Element", "-", "Wraps the button in a Tooltip: it opens at once on keyboard focus, after 300 ms on hover, and describes the button while open."],
  ["onClick", "(e: MouseEvent) => void", "-", "Called on a press; restoring is up to you. Not called while disabled or aria-disabled=\"true\"."],
  ["children", "JSX.Element", "-", "The button's label."],
  ["aria-label", "string", "-", "A specific name, e.g. \"Restore checkpoint from 10:02\"."],
  ["variant", "ButtonProps[\"variant\"]", '"ghost"', "Button variant."],
  ["size", "ButtonProps[\"size\"]", '"sm"', "Button size."],
  ["...rest", "ButtonProps", "-", "Every other Button prop and button attribute (disabled, aria-disabled, class...) goes to the <button>."],
];

interface Msg { id: number; role: "user" | "ai"; text: string; checkpoint?: string }

const initial: Msg[] = [
  { id: 1, role: "user", text: "Set up a Solid project with a button component." },
  { id: 2, role: "ai", text: "Done. I scaffolded the project and added Button with four variants.", checkpoint: "10:02" },
  { id: 3, role: "user", text: "Now add a dark mode toggle." },
  { id: 4, role: "ai", text: "Added a theme toggle that persists to localStorage.", checkpoint: "10:09" },
  { id: 5, role: "user", text: "Rewrite everything in Vue." },
  { id: 6, role: "ai", text: "Rewriting the components in Vue now...", checkpoint: "10:15" },
];

export default function CheckpointPage() {
  const [msgs, setMsgs] = createSignal<Msg[]>(initial);
  const [active, setActive] = createSignal<number | null>(null);
  const restore = (id: number) => { setMsgs(initial.filter((m) => m.id <= id)); setActive(id); };

  return (
    <PageShell title="Checkpoint" section="AI Elements" description="Marks a point in a conversation you can return to, with a button that restores it; what restoring does is up to your onClick.">
      <Example align="stretch" layout="column" minHeight={0} code={`const initial = [
  { id: 1, role: "user", text: "Set up a Solid project with a button component." },
  { id: 2, role: "ai", text: "Done. I scaffolded the project and added Button with four variants.", checkpoint: "10:02" },
  { id: 3, role: "user", text: "Now add a dark mode toggle." },
  { id: 4, role: "ai", text: "Added a theme toggle that persists to localStorage.", checkpoint: "10:09" },
  { id: 5, role: "user", text: "Rewrite everything in Vue." },
  { id: 6, role: "ai", text: "Rewriting the components in Vue now...", checkpoint: "10:15" },
];
const [msgs, setMsgs] = createSignal(initial);
const [active, setActive] = createSignal<number | null>(null);
// Restoring drops every message after the checkpoint.
const restore = (id: number) => { setMsgs(initial.filter((m) => m.id <= id)); setActive(id); };

<For each={msgs()}>{(m) => (
  <>
    <Bubble variant="secondary" align={m.role === "user" ? "end" : "start"}><BubbleContent>{m.text}</BubbleContent></Bubble>
    <Show when={m.checkpoint}>
      <Checkpoint active={active() === m.id}>
        <CheckpointIcon />
        <CheckpointLabel>{m.checkpoint}</CheckpointLabel>
        <CheckpointTrigger
          tooltip="Restore checkpoint"
          aria-label={\`Restore checkpoint from \${m.checkpoint}\`}
          aria-disabled={active() === m.id ? "true" : undefined}
          onClick={() => restore(m.id)}
        >
          {active() === m.id ? "Restored" : "Restore"}
        </CheckpointTrigger>
      </Checkpoint>
    </Show>
  </>
)}</For>
<Button variant="secondary" size="sm" onClick={() => { setMsgs(initial); setActive(null); }}>Reset</Button>`}>
        <For each={msgs()}>{(m) => (
          <>
            <Bubble variant="secondary" align={m.role === "user" ? "end" : "start"}><BubbleContent>{m.text}</BubbleContent></Bubble>
            <Show when={m.checkpoint}>
              <Checkpoint active={active() === m.id}>
                <CheckpointIcon />
                <CheckpointLabel>{m.checkpoint}</CheckpointLabel>
                <CheckpointTrigger
                  tooltip="Restore checkpoint"
                  aria-label={`Restore checkpoint from ${m.checkpoint}`}
                  aria-disabled={active() === m.id ? "true" : undefined}
                  onClick={() => restore(m.id)}
                >
                  {active() === m.id ? "Restored" : "Restore"}
                </CheckpointTrigger>
              </Checkpoint>
            </Show>
          </>
        )}</For>
        <div class="cpd__actions">
          <Button variant="secondary" size="sm" onClick={() => { setMsgs(initial); setActive(null); }}>Reset</Button>
        </div>
      </Example>

      <Section title="Usage">
        <Code code={`import {
  Checkpoint,
  CheckpointIcon,
  CheckpointLabel,
  CheckpointTrigger,
} from "@neaguio/design-system";

const restore = () => {
  // Drop the messages after this point.
};

<Checkpoint>
  <CheckpointIcon />
  <CheckpointLabel>10:02</CheckpointLabel>
  <CheckpointTrigger tooltip="Restore checkpoint" aria-label="Restore checkpoint from 10:02" onClick={restore}>
    Restore
  </CheckpointTrigger>
</Checkpoint>`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Place a checkpoint after meaningful assistant turns that change state.", "Confirm or make restore undoable if it discards content."]}
          dont={["Add one after every message; it becomes noise."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The root has no role (a <code>separator</code> would hide the trigger from screen readers); the rule and the default icon are decorative (<code>aria-hidden</code>); the trigger is a real button reachable by Tab.</li>
          <li>Give each trigger a specific <code>aria-label</code> so it is distinguishable in a list.</li>
          <li>The tooltip opens at once on keyboard focus and after 300 ms on hover, and describes the button (<code>aria-describedby</code>) while open.</li>
          <li>The demo marks the restored trigger <code>aria-disabled="true"</code> rather than <code>disabled</code>: it ignores presses but keeps focus.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Checkpoint"><PropsTable rows={checkpointProps} /></SubSection>
        <SubSection title="CheckpointIcon"><PropsTable rows={iconProps} /></SubSection>
        <SubSection title="CheckpointLabel"><PropsTable rows={labelProps} /></SubSection>
        <SubSection title="CheckpointTrigger"><PropsTable rows={triggerProps} /></SubSection>
      </Section>
    </PageShell>
  );
}
