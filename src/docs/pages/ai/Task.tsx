import { createSignal, For, onCleanup, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Task, TaskTrigger, TaskContent, TaskItem, TaskItemFile, type TaskStatus } from "../../../components/ai/Task";
import { Button } from "../../../components/Button";
import { Badge } from "../../../components/Badge";
import "./Task.css";

const props = [
  ["Task: open / defaultOpen", "boolean", "defaultOpen = true", "Controlled or initial expanded state."],
  ["Task: onOpenChange", "(open: boolean) => void", "-", "Called when the user toggles the task."],
  ["TaskTrigger: title", "JSX.Element", "-", "Heading of the task."],
  ["TaskTrigger: status", '"pending" | "running" | "done" | "error"', '"pending"', "Leading icon; running shows a spinner."],
  ["TaskTrigger: meta", "JSX.Element", "-", "Secondary text such as a step count."],
  ["TaskContent", "children", "-", "List of TaskItem steps; collapses with animation."],
  ["TaskItem: status", '"pending" | "running" | "done" | "error"', '"done"', "Styles the step; running sets aria-current=\"step\"."],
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
    <div class="tsk__stack">
      <div class="tsk__row">
        <Button size="sm" onClick={run}>{n() === 0 && !active() ? "Start task" : "Restart"}</Button>
        <Badge tone={overall() === "done" ? "success" : overall() === "running" ? "info" : "neutral"}>{overall()}</Badge>
      </div>
      <Task>
        <TaskTrigger title="Fix token refresh bug" status={overall()} meta={`${Math.min(n(), steps.length)}/${steps.length}`} />
        <TaskContent>
          <For each={steps}>{(s, i) => (
            <TaskItem status={status(i())}>
              {s.text}<Show when={s.file}><TaskItemFile>{s.file}</TaskItemFile></Show>
            </TaskItem>
          )}</For>
        </TaskContent>
      </Task>
    </div>
  );
}

export default function TaskPage() {
  return (
    <PageShell title="Task" section="AI Elements">
      <div class="tsk">
        <p>Task shows the steps an agent takes as it works. It is a collapsible group with a status icon, a title and a list of steps, which can reference files.</p>
        <h2>Live example</h2>
        <Live />

        <h2>Statuses</h2>
        <div class="tsk__stack">
          <Task defaultOpen={false}><TaskTrigger title="Install dependencies" status="done" meta="2 steps" />
            <TaskContent><TaskItem>Resolved 214 packages</TaskItem><TaskItem>Wrote <TaskItemFile>pnpm-lock.yaml</TaskItemFile></TaskItem></TaskContent></Task>
          <Task><TaskTrigger title="Build project" status="error" meta="failed" />
            <TaskContent><TaskItem status="done">Compiled 41 modules</TaskItem><TaskItem status="error">Type error in <TaskItemFile>api/client.ts</TaskItemFile></TaskItem></TaskContent></Task>
          <Task defaultOpen={false}><TaskTrigger title="Deploy preview" status="pending" /><TaskContent><TaskItem status="pending">Waiting for build</TaskItem></TaskContent></Task>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Part / prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul class="tsk__ul">
          <li>Do compose <code>Task</code>, <code>TaskTrigger</code>, <code>TaskContent</code> and <code>TaskItem</code>.</li>
          <li>Do update item status as work progresses so users can follow along.</li>
          <li>Don't put long output in steps; link to a Terminal or Tool panel instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul class="tsk__ul">
          <li>The trigger is a button with <code>aria-expanded</code>, toggled with Enter or Space.</li>
          <li>Status icons carry text labels; the running step has <code>aria-current="step"</code>.</li>
          <li>Steps are an unordered list. Animation is disabled under reduced motion.</li>
        </ul>
      </div>
    </PageShell>
  );
}
