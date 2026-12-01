import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import {
  Confirmation, ConfirmationTitle, ConfirmationRequest, ConfirmationAccepted,
  ConfirmationRejected, ConfirmationActions, ConfirmationAction, type ConfirmationState,
} from "../../../components/ai/Confirmation";
import { Button } from "../../../components/Button";
import "./Confirmation.css";

const props = [
  ["Confirmation.state", '"approval-requested" | "approved" | "denied"', '"approval-requested"', "Which part of the confirmation is visible."],
  ["ConfirmationTitle", "div props", "-", "Heading describing the tool being run."],
  ["ConfirmationRequest", "div props", "-", "Content shown only while approval is requested."],
  ["ConfirmationAccepted", "div props", "-", "Status shown after approval (announced via role=status)."],
  ["ConfirmationRejected", "div props", "-", "Status shown after denial (announced via role=status)."],
  ["ConfirmationActions", "div props", "-", "Button row, visible only while approval is requested."],
  ["ConfirmationAction", "ButtonProps", "size=sm", "A Button; use variant to distinguish approve and deny."],
];

function Demo(p: { tool: string; path: string; initial?: ConfirmationState }) {
  const [state, setState] = createSignal<ConfirmationState>(p.initial ?? "approval-requested");
  return (
    <Confirmation state={state()} aria-label={`Approval for ${p.tool}`}>
      <ConfirmationTitle>{p.tool}</ConfirmationTitle>
      <ConfirmationRequest>
        The assistant wants to run <code class="cnf__path">{p.tool}</code> on <code class="cnf__path">{p.path}</code>. Allow this action?
      </ConfirmationRequest>
      <ConfirmationAccepted>You approved this tool execution.</ConfirmationAccepted>
      <ConfirmationRejected>You denied this tool execution.</ConfirmationRejected>
      <ConfirmationActions>
        <ConfirmationAction variant="secondary" onClick={() => setState("denied")}>Deny</ConfirmationAction>
        <ConfirmationAction onClick={() => setState("approved")}>Approve</ConfirmationAction>
      </ConfirmationActions>
      {state() !== "approval-requested" && (
        <Button size="sm" variant="ghost" class="cnf__reset" onClick={() => setState("approval-requested")}>Reset</Button>
      )}
    </Confirmation>
  );
}

export default function ConfirmationPage() {
  return (
    <PageShell title="Confirmation" section="AI Elements">
      <div class="cnf">
        <p>Confirmation asks the user to approve or deny a tool call before the assistant runs it, then shows the outcome.</p>
        <h2>Examples</h2>
        <div class="cnf__stack">
          <Demo tool="delete_file" path="/var/log/app.log" />
          <Demo tool="send_email" path="team@example.com" initial="approved" />
          <Demo tool="drop_table" path="users" initial="denied" />
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Part</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use it for side-effecting tools (writes, sends, deletes) before they execute.</li>
          <li>Do state exactly what will run and on what target.</li>
          <li>Don't use it for read-only, low-risk tools; it adds friction.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The root has <code>role="group"</code>; give it an <code>aria-label</code>.</li>
          <li>Outcome messages use <code>role="status"</code> so the result is announced.</li>
          <li>Actions are real buttons, reachable by Tab and activated with Enter or Space.</li>
        </ul>
      </div>
    </PageShell>
  );
}
