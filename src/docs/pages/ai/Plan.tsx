import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Button } from "../../../components/Button";
import { Plan, type PlanStep } from "../../../components/ai/Plan";
import "./Plan.css";

const props = [
  ["title", "JSX.Element", "-", "Plan heading."],
  ["description", "JSX.Element", "-", "Short summary under the title."],
  ["steps", "PlanStep[]", "-", "Ordered steps: { id, title, detail?, status } where status is pending, active, done, error or skipped."],
  ["onStepToggle", "(id, done) => void", "-", "Makes steps checkable (done / pending). Omit for a read-only plan."],
  ["actions", "JSX.Element", "-", "Footer content such as Approve and Reject buttons."],
  ["open / defaultOpen", "boolean", "true", "Controlled or initial expanded state."],
  ["onOpenChange", "(open) => void", "-", "Called when the plan is expanded or collapsed."],
  ["streaming", "boolean", "false", "Shows a spinner while the agent is still drafting."],
];

const initial: PlanStep[] = [
  { id: "a", status: "done", title: "Audit the existing auth flow", detail: "Found session handling in 4 files; tokens are stored in localStorage." },
  { id: "b", status: "active", title: "Move tokens to httpOnly cookies", detail: "Updating the login and refresh endpoints, then the client fetch wrapper." },
  { id: "c", status: "pending", title: "Add CSRF protection to mutating routes", detail: "Double-submit token checked in middleware." },
  { id: "d", status: "pending", title: "Update tests and run the suite" },
  { id: "e", status: "skipped", title: "Migrate legacy sessions (not needed)" },
];

export default function PlanPage() {
  const [steps, setSteps] = createSignal<PlanStep[]>(initial);
  const [approved, setApproved] = createSignal(false);
  const toggle = (id: string, done: boolean) =>
    setSteps((s) => s.map((x) => (x.id === id ? { ...x, status: done ? "done" : "pending" } : x)));
  const approve = () => {
    setApproved(true);
    setSteps((s) => { let first = true; return s.map((x) => x.status === "pending" && first ? (first = false, { ...x, status: "active" as const }) : x); });
  };
  const reset = () => { setApproved(false); setSteps(initial); };

  return (
    <PageShell title="Plan" section="AI Elements">
      <div class="plp">
        <p>Plan shows an agent's intended steps and its progress through them. It collapses, expands step details, and can let the user check steps off.</p>
        <h2>Interactive</h2>
        <div class="plp__stage">
          <Plan
            title="Harden authentication"
            description="Replace localStorage tokens with secure cookies and add CSRF protection."
            steps={steps()}
            onStepToggle={toggle}
            actions={<>
              <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>
              <Button size="sm" disabled={approved()} onClick={approve}>{approved() ? "Approved" : "Approve plan"}</Button>
            </>}
          />
        </div>

        <h2>Read-only, streaming</h2>
        <div class="plp__stage">
          <Plan streaming title="Drafting plan" steps={[
            { id: "1", status: "done", title: "Read the repository" },
            { id: "2", status: "error", title: "Run the type checker", detail: "tsc exited with 3 errors." },
          ]} />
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
          <li>Do show a plan before the agent starts long or destructive work, with Approve and Reject actions.</li>
          <li>Do keep step titles short and put the explanation in <code>detail</code>.</li>
          <li>Don't make steps checkable when the agent owns their status.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Steps are an ordered list; the active step carries <code>aria-current="step"</code> and each step's status is announced as text.</li>
          <li>Checkable steps are toggle buttons with <code>aria-pressed</code>.</li>
          <li>The plan and step details use disclosure buttons that work with Enter and Space.</li>
          <li>Progress is exposed as a labelled <code>progressbar</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
