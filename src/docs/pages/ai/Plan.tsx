import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Button } from "../../../../packages/core/src/components/Button";
import { Plan, type PlanStep } from "../../../../packages/core/src/components/ai/Plan";
import "./Plan.css";

const props: PropRow[] = [
  ["title", "JSX.Element", "-", "Plan heading."],
  ["description", "JSX.Element", "-", "Short summary under the title."],
  ["steps", "PlanStep[]", "-", "Ordered steps: { id, title, detail?, status } where status is pending, active, done, error or skipped. Only usable steps are shown: a non-array reads as none, steps without a usable id or title drop out, duplicate ids keep the first, and an unknown status reads as \"pending\"."],
  ["onStepToggle", "(id, done) => void", "-", "Makes every step but the active one checkable (done / pending). Omit for a read-only plan."],
  ["actions", "JSX.Element", "-", "Footer content such as Approve and Reject buttons."],
  ["open / defaultOpen", "boolean", "true", "Controlled or initial expanded state. Only booleans count."],
  ["onOpenChange", "(open) => void", "-", "Called when the plan is expanded or collapsed. Only a function counts."],
  ["streaming", "boolean", "false", "Shows a spinner while the agent is still drafting. Only boolean true counts."],
  ["class", "string", "-", "Extra class names. Only a non-blank string counts."],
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
    <PageShell title="Plan" section="AI Elements" description="Shows an agent's intended steps and its progress through them; it collapses, expands step details and can let the user check steps off.">
      <Example align="stretch" padding="sm" minHeight={0} code={`<Plan
  title="Harden authentication"
  description="Replace localStorage tokens with secure cookies and add CSRF protection."
  steps={steps()}
  onStepToggle={toggle}
  actions={<>
    <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>
    <Button size="sm" aria-disabled={approved() ? "true" : undefined} onClick={approve}>{approved() ? "Approved" : "Approve plan"}</Button>
  </>}
/>`}>
        <div class="plp__stage">
          <Plan
            title="Harden authentication"
            description="Replace localStorage tokens with secure cookies and add CSRF protection."
            steps={steps()}
            onStepToggle={toggle}
            actions={<>
              <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>
              <Button size="sm" aria-disabled={approved() ? "true" : undefined} onClick={approve}>{approved() ? "Approved" : "Approve plan"}</Button>
            </>}
          />
        </div>
      </Example>


      <Section title="Narrow hosts" description="In a 160px host the plan stays inside it: long titles break inside, the toggle keeps its place and the footer actions wrap instead of crushing each other.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Plan title="Supercalifragilisticplan" steps={[
    { id: "1", status: "done", title: "Supercalifragilisticresearch" },
    { id: "2", status: "active", title: "Supercalifragilisticdraft" },
  ]} actions={<><Button size="sm">Reset</Button><Button size="sm">Approve</Button></>} />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Plan title="Supercalifragilisticplan" steps={[
              { id: "1", status: "done", title: "Supercalifragilisticresearch" },
              { id: "2", status: "active", title: "Supercalifragilisticdraft" },
            ]} actions={<><Button size="sm">Reset</Button><Button size="sm">Approve</Button></>} />
          </div>
        </Example>
      </Section>

      <Section title="Usage">
        <Code code={`import { Plan } from "@neaguio/design-system";

<Plan
  title="Harden authentication"
  steps={[
    { id: "a", status: "done", title: "Audit the existing auth flow" },
    { id: "b", status: "active", title: "Move tokens to httpOnly cookies", detail: "…" },
  ]}
/>`} />
      </Section>

      <Section title="Read-only, streaming" description={<>Omit <code>onStepToggle</code> for a read-only plan; <code>streaming</code> shows a spinner while drafting.</>}>
        <Example align="stretch" padding="sm" minHeight={0} code={`<Plan
  streaming
  title="Drafting plan"
  steps={[
    { id: "1", status: "done", title: "Read the repository" },
    { id: "2", status: "error", title: "Run the type checker", detail: "tsc exited with 3 errors." },
  ]}
/>`}>
          <div class="plp__stage">
            <Plan streaming title="Drafting plan" steps={[
              { id: "1", status: "done", title: "Read the repository" },
              { id: "2", status: "error", title: "Run the type checker", detail: "tsc exited with 3 errors." },
            ]} />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Show a plan before the agent starts long or destructive work, with Approve and Reject actions.", <>Keep step titles short and put the explanation in <code>detail</code>.</>]}
          dont={["Make steps checkable when the agent owns their status."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Steps are an ordered list; the active step carries <code>aria-current="step"</code> and each step's status is announced as text.</li>
          <li>Checkable steps are toggle buttons with <code>aria-pressed</code>.</li>
          <li>The plan and step details use disclosure buttons that work with Enter and Space.</li>
          <li>Progress is exposed as a labelled <code>progressbar</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
