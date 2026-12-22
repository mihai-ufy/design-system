import { createSignal } from "solid-js";
import { Button } from "../../../../../packages/core/src/index";
import { Plan, type PlanStep } from "../../../../../packages/core/src/components/ai/Plan";
import { Queue, type QueueItemData } from "../../../../../packages/core/src/components/ai/Queue";
import { Task, TaskContent, TaskItem, TaskItemFile, TaskTrigger } from "../../../../../packages/core/src/components/ai/Task";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Agent plan and task progress", category: "AI", description: "Approvable plan, live task groups and a work queue for a coding agent.", height: 820 };

export default function Ai03() {
  const [steps, setSteps] = createSignal<PlanStep[]>([
    { id: "1", title: "Audit current auth middleware", status: "done", detail: "Found 3 routes that skip session validation." },
    { id: "2", title: "Add token refresh endpoint", status: "active", detail: "Implementing rotation with a 7 day sliding window." },
    { id: "3", title: "Update client interceptor", status: "pending" },
    { id: "4", title: "Write integration tests", status: "pending" },
  ]);
  const [queue, setQueue] = createSignal<QueueItemData[]>([
    { id: "q1", title: "Run type check", description: "npm run typecheck", completed: true },
    { id: "q2", title: "Update changelog", description: "Add entry for token rotation" },
    { id: "q3", title: "Open pull request", attachments: [{ name: "diff.patch" }] },
  ]);
  const toggle = (id: string, done: boolean) => setSteps((s) => s.map((x) => (x.id === id ? { ...x, status: done ? "done" : "pending" } : x)));
  return (
    <div style={{ display: "grid", gap: "var(--ds-space-4)", padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", "max-width": "720px", margin: "0 auto", "box-sizing": "border-box" }}>
      <Plan title="Refresh-token rotation" description="The agent proposes these steps before touching code." steps={steps()} onStepToggle={toggle}
        actions={<><Button size="sm" variant="ghost">Reject</Button><Button size="sm">Approve plan</Button></>} />
      <Task>
        <TaskTrigger title="Implement refresh endpoint" status="running" meta="2/3 steps" />
        <TaskContent>
          <TaskItem status="done">Read <TaskItemFile>src/auth/session.ts</TaskItemFile></TaskItem>
          <TaskItem status="done">Created <TaskItemFile>src/auth/refresh.ts</TaskItemFile></TaskItem>
          <TaskItem status="running">Editing <TaskItemFile>src/routes/token.ts</TaskItemFile></TaskItem>
        </TaskContent>
      </Task>
      <Queue items={queue()} onToggle={(id, c) => setQueue((q) => q.map((i) => (i.id === id ? { ...i, completed: c } : i)))}
        onRemove={(id) => setQueue((q) => q.filter((i) => i.id !== id))} />
    </div>
  );
}
