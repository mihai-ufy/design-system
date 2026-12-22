import { createSignal, For, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Button } from "../../../../packages/core/src/components/Button";
import { Bubble, BubbleContent } from "../../../../packages/core/src/components/ai/Bubble";
import { Checkpoint, CheckpointIcon, CheckpointLabel, CheckpointTrigger } from "../../../../packages/core/src/components/ai/Checkpoint";
import "./Checkpoint.css";

const checkpointProps: PropRow[] = [
  ["active", "boolean", "false", "Highlights the checkpoint as the currently restored point. Only boolean `true` counts."],
  ["children", "JSX.Element", "-", "Icon, label and trigger parts, followed automatically by a rule. A blank one draws nothing, not a stray rule."],
  ["class", "string", "-", "Extra class names. Other div attributes are forwarded."],
];

const iconProps: PropRow[] = [
  ["children", "JSX.Element", "bookmark icon", "Custom icon replacing the default bookmark. A blank one draws the default."],
];

const labelProps: PropRow[] = [
  ["children", "JSX.Element", "-", "Small muted text, e.g. a timestamp. A blank one draws nothing."],
];

const triggerProps: PropRow[] = [
  ["tooltip", "JSX.Element", "-", "Tooltip content shown on hover and focus. A blank one draws no tooltip."],
  ["onClick", "(e: MouseEvent) => void", "-", "Called to restore. All Button props are accepted (variant, size, disabled...)."],
  ["children", "JSX.Element", "-", "Button label. A blank one with no `aria-label` draws no button."],
  ["variant", "ButtonProps[\"variant\"]", '"ghost"', "Button variant."],
  ["size", "ButtonProps[\"size\"]", '"sm"', "Button size."],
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
    <PageShell title="Checkpoint" section="AI Elements" description="Marks a point in a conversation you can return to. Restoring removes everything after it.">
      <Example align="stretch" layout="column" minHeight={0} code={`<Checkpoint active={active() === id}>
  <CheckpointIcon />
  <CheckpointLabel>10:02</CheckpointLabel>
  <CheckpointTrigger
    tooltip="Restore checkpoint"
    aria-label="Restore checkpoint from 10:02"
    onClick={() => restore(id)}
  >
    Restore
  </CheckpointTrigger>
</Checkpoint>`}>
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

      <Section title="Narrow hosts" description="In a 160px host the label gives up width first and breaks long unbreakable words inside the box, while the icon and the Restore trigger keep their size.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Checkpoint>
    <CheckpointIcon />
    <CheckpointLabel>checkpoint-before-the-long-redesign</CheckpointLabel>
    <CheckpointTrigger tooltip="Restore checkpoint" aria-label="Restore checkpoint" onClick={() => {}}>
      Restore
    </CheckpointTrigger>
  </Checkpoint>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Checkpoint>
              <CheckpointIcon />
              <CheckpointLabel>checkpoint-before-the-long-redesign</CheckpointLabel>
              <CheckpointTrigger tooltip="Restore checkpoint" aria-label="Restore checkpoint" onClick={() => {}}>
                Restore
              </CheckpointTrigger>
            </Checkpoint>
          </div>
        </Example>
      </Section>

      <Section title="Usage">
        <Code code={`import {
  Checkpoint,
  CheckpointIcon,
  CheckpointLabel,
  CheckpointTrigger,
} from "@neaguio/design-system";

<Checkpoint>
  <CheckpointIcon />
  <CheckpointLabel>10:02</CheckpointLabel>
  <CheckpointTrigger tooltip="Restore checkpoint" onClick={restore}>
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
          <li>The rule is decorative (<code>aria-hidden</code>); the trigger is a real button reachable by Tab.</li>
          <li>Give each trigger a specific <code>aria-label</code> so it is distinguishable in a list.</li>
          <li>The tooltip appears on focus as well as hover.</li>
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
