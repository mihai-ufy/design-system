import { createSignal, For, onCleanup, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Task, TaskTrigger, TaskContent, TaskItem, TaskItemFile, type TaskStatus } from "../../../../packages/core/src/components/ai/Task";
import { Button } from "../../../../packages/core/src/components/Button";
import { Badge } from "../../../../packages/core/src/components/Badge";
import "./Task.css";

const props: PropRow[] = [
  ["Task: open", "boolean", "-", "Controlled expanded state: a press then only calls onOpenChange."],
  ["Task: defaultOpen", "boolean", "true", "Initial expanded state when uncontrolled."],
  ["Task: onOpenChange", "(open: boolean) => void", "-", "Called with the new state when the trigger is pressed, also when controlled."],
  ["Task: children / class", "JSX.Element / string", "-", "Task content (TaskTrigger and TaskContent) / extra class names on the root. Task takes no other attributes."],
  ["TaskTrigger: title", "JSX.Element", "-", "Task title, in the trigger button after the status icon."],
  ["TaskTrigger: status", '"pending" | "running" | "done" | "error"', '"pending"', "Leading icon, labelled Pending, In progress, Completed or Failed for screen readers; running shows a spinner."],
  ["TaskTrigger: meta", "JSX.Element", "-", "Secondary text such as a step count."],
  ["TaskContent", "children", "-", "List (<ul>) of TaskItem steps; collapses with animation."],
  ["TaskItem: status", '"pending" | "running" | "done" | "error"', '"done"', "Colors the step (pending steps continue the line dashed) and adds hidden status text; running sets aria-current=\"step\"."],
  ["TaskItem: class / …", "string / li attributes", "-", "Extra class names; other attributes go on the <li> (aria-current is set from status)."],
  ["TaskItemFile", "children", "-", "Inline file chip for use inside a step."],
];

type Step = { text: string; file?: string };
const steps: Step[] = [
  { text: "Searching the codebase for", file: "auth/session.ts" },
  { text: "Reading", file: "middleware/token.ts" },
  { text: "Patching refresh logic to rotate tokens" },
  { text: "Updating tests in", file: "auth/session.test.ts" },
  { text: "Running the test suite" },
];

function Live() {
  const [n, setN] = createSignal(0); // number of completed steps
  const [active, setActive] = createSignal(false);
  let timer: ReturnType<typeof setInterval> | undefined;
  const stop = () => { if (timer) clearInterval(timer); timer = undefined; setActive(false); };
  const run = () => {
    stop(); setN(0); setActive(true);
    timer = setInterval(() => {
      const next = Math.min(n() + 1, steps.length);
      setN(next);
      if (next >= steps.length) stop();
    }, 1100);
  };
  onCleanup(stop);
  const status = (i: number): TaskStatus => (i < n() ? "done" : i === n() ? (active() ? "running" : "pending") : "pending");
  const overall = (): TaskStatus => (n() >= steps.length ? "done" : active() || n() > 0 ? "running" : "pending");
  return (
    <>
      <div class="tsk__row">
        <Button size="sm" variant="secondary" onClick={run}>{n() === 0 && !active() ? "Start task" : "Restart"}</Button>
        <Badge tone={overall() === "done" ? "success" : overall() === "running" ? "info" : "neutral"}>{overall()}</Badge>
      </div>
      <Task>
        <TaskTrigger title="Fix token refresh bug" status={overall()} meta={`${n()}/${steps.length}`} />
        <TaskContent>
          <For each={steps}>{(s, i) => (
            <TaskItem status={status(i())}>
              {s.text}<Show when={s.file}><TaskItemFile>{s.file}</TaskItemFile></Show>
            </TaskItem>
          )}</For>
        </TaskContent>
      </Task>
    </>
  );
}

export default function TaskPage() {
  return (
    <PageShell
      title="Task"
      section="AI Elements"
      description="Shows the steps an agent takes as it works: a collapsible group with a status icon, a title and a list of steps that can reference files."
    >
      <Example
        layout="column"
        align="stretch"
        minHeight={300}
        class="tsk__demo"
        code={`<Task>
  <TaskTrigger title="Fix token refresh bug" status="running" meta="2/5" />
  <TaskContent>
    <TaskItem status="done">Searching the codebase for <TaskItemFile>auth/session.ts</TaskItemFile></TaskItem>
    <TaskItem status="done">Reading <TaskItemFile>middleware/token.ts</TaskItemFile></TaskItem>
    <TaskItem status="running">Patching refresh logic to rotate tokens</TaskItem>
    <TaskItem status="pending">Updating tests in <TaskItemFile>auth/session.test.ts</TaskItemFile></TaskItem>
    <TaskItem status="pending">Running the test suite</TaskItem>
  </TaskContent>
</Task>`}
      >
        <Live />
      </Example>

      <Section title="Usage">
        <Code code={`import { Task, TaskTrigger, TaskContent, TaskItem } from "@neaguio/design-system";

<Task>
  <TaskTrigger title="Install dependencies" status="done" />
  <TaskContent><TaskItem>Resolved 214 packages</TaskItem></TaskContent>
</Task>`} />
      </Section>

      <Section title="Statuses" description="Each task and step is pending, running, done or error.">
        <Example
          layout="column"
          align="stretch"
          class="tsk__demo"
          code={`<Task defaultOpen={false}>
  <TaskTrigger title="Install dependencies" status="done" meta="2 steps" />
  <TaskContent>
    <TaskItem>Resolved 214 packages</TaskItem>
    <TaskItem>Wrote <TaskItemFile>pnpm-lock.yaml</TaskItemFile></TaskItem>
  </TaskContent>
</Task>
<Task>
  <TaskTrigger title="Build project" status="error" meta="failed" />
  <TaskContent>
    <TaskItem status="done">Compiled 41 modules</TaskItem>
    <TaskItem status="error">Type error in <TaskItemFile>api/client.ts</TaskItemFile></TaskItem>
  </TaskContent>
</Task>
<Task defaultOpen={false}>
  <TaskTrigger title="Deploy preview" status="pending" />
  <TaskContent>
    <TaskItem status="pending">Waiting for build</TaskItem>
  </TaskContent>
</Task>`}
        >
          <Task defaultOpen={false}><TaskTrigger title="Install dependencies" status="done" meta="2 steps" />
            <TaskContent><TaskItem>Resolved 214 packages</TaskItem><TaskItem>Wrote <TaskItemFile>pnpm-lock.yaml</TaskItemFile></TaskItem></TaskContent></Task>
          <Task><TaskTrigger title="Build project" status="error" meta="failed" />
            <TaskContent><TaskItem status="done">Compiled 41 modules</TaskItem><TaskItem status="error">Type error in <TaskItemFile>api/client.ts</TaskItemFile></TaskItem></TaskContent></Task>
          <Task defaultOpen={false}><TaskTrigger title="Deploy preview" status="pending" /><TaskContent><TaskItem status="pending">Waiting for build</TaskItem></TaskContent></Task>
        </Example>
      </Section>

      <Section title="Narrow host" description="The trigger and steps stay inside a 160px host: the title and meta share the room and break long words instead of squeezing the title away.">
        <Example
          layout="column"
          align="stretch"
          class="tsk__demo"
          code={`<div style="width: 160px">
  <Task>
    <TaskTrigger title="Fix the token refresh bug" status="running" meta="3/5 steps" />
    <TaskContent>
      <TaskItem status="done">Searching the codebase for <TaskItemFile>auth/session.ts</TaskItemFile></TaskItem>
      <TaskItem status="running">Patching refresh logic to rotate tokens</TaskItem>
      <TaskItem status="pending">Running the test suite</TaskItem>
    </TaskContent>
  </Task>
</div>`}
        >
          <div class="tsk__narrow">
            <Task>
              <TaskTrigger title="Fix the token refresh bug" status="running" meta="3/5 steps" />
              <TaskContent>
                <TaskItem status="done">Searching the codebase for <TaskItemFile>auth/session.ts</TaskItemFile></TaskItem>
                <TaskItem status="running">Patching refresh logic to rotate tokens</TaskItem>
                <TaskItem status="pending">Running the test suite</TaskItem>
              </TaskContent>
            </Task>
          </div>
        </Example>
      </Section>
      <Section title="Guidelines">
        <DoDont
          do={[
            <>Compose <code>Task</code>, <code>TaskTrigger</code>, <code>TaskContent</code> and <code>TaskItem</code>.</>,
            "Update item status as work progresses so users can follow along.",
          ]}
          dont={["Put long output in steps; link to a Terminal or Tool panel instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The trigger is a button with <code>aria-expanded</code>, toggled with Enter or Space.</li>
          <li>The trigger's status icon carries a text label, so the button reads "Completed Install dependencies 2 steps".</li>
          <li>Each step ends with visually hidden status text ("(Completed)", "(In progress)", "(Pending)", "(Failed)"), so screen readers announce each step's status, which is otherwise shown only by color and the line; the running step also has <code>aria-current="step"</code>.</li>
          <li>Step text keeps 4.5:1 contrast in every status: pending steps are marked by the dashed line, not by fading, and failed steps use <code>--ds-danger-text</code>.</li>
          <li>Steps are an unordered list. Animation is disabled under reduced motion.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
