import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import {
  Confirmation, ConfirmationTitle, ConfirmationRequest, ConfirmationAccepted,
  ConfirmationRejected, ConfirmationActions, ConfirmationAction, type ConfirmationState,
} from "../../../../packages/core/src/components/ai/Confirmation";
import { Button } from "../../../../packages/core/src/components/Button";
import "./Confirmation.css";

const rootProps: PropRow[] = [
  ["state", '"approval-requested" | "approved" | "denied"', '"approval-requested"', "Which parts are visible: the request and actions, or one of the outcomes. Any other value reads as \"approval-requested\"."],
  ["aria-label", "string", "-", "Accessible name of the group, e.g. the tool being approved."],
  ["class", "string", "-", "Extra class names. Other div attributes are forwarded."],
];

const partRows: PropRow[] = [
  ["ConfirmationTitle", "div props", "-", "Heading describing the tool being run."],
  ["ConfirmationRequest", "div props", "-", "Content shown only while approval is requested."],
  ["ConfirmationAccepted", "div props", "-", "Status shown after approval (announced via role=status)."],
  ["ConfirmationRejected", "div props", "-", "Status shown after denial (announced via role=status)."],
  ["ConfirmationActions", "div props", "-", "Button row, visible only while approval is requested."],
  ["ConfirmationAction", "ButtonProps", 'size="sm"', "A Button; use variant to distinguish approve and deny. An unknown size reads as \"sm\" and an unknown variant as \"primary\"."],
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
    <PageShell title="Confirmation" section="AI Elements" description="Asks the user to approve or deny a tool call before the assistant runs it, then shows the outcome.">
      <Example align="stretch" layout="column" minHeight={0} class="cnf__stack" code={`<Confirmation state={state()} aria-label="Approval for delete_file">
  <ConfirmationTitle>delete_file</ConfirmationTitle>
  <ConfirmationRequest>
    The assistant wants to run delete_file on /var/log/app.log. Allow this action?
  </ConfirmationRequest>
  <ConfirmationAccepted>You approved this tool execution.</ConfirmationAccepted>
  <ConfirmationRejected>You denied this tool execution.</ConfirmationRejected>
  <ConfirmationActions>
    <ConfirmationAction variant="secondary" onClick={() => setState("denied")}>Deny</ConfirmationAction>
    <ConfirmationAction onClick={() => setState("approved")}>Approve</ConfirmationAction>
  </ConfirmationActions>
</Confirmation>`}>
        <Demo tool="delete_file" path="/var/log/app.log" />
      </Example>

      <Section title="Usage">
        <Code code={`import {
  Confirmation,
  ConfirmationTitle,
  ConfirmationRequest,
  ConfirmationActions,
  ConfirmationAction,
} from "@neaguio/design-system";

<Confirmation state="approval-requested">
  <ConfirmationTitle>delete_file</ConfirmationTitle>
  <ConfirmationRequest>Allow this action?</ConfirmationRequest>
  <ConfirmationActions>
    <ConfirmationAction variant="secondary">Deny</ConfirmationAction>
    <ConfirmationAction>Approve</ConfirmationAction>
  </ConfirmationActions>
</Confirmation>`} />
      </Section>

      <Section title="Outcomes" description={<>Set <code>state</code> to show the approved or denied result instead of the request.</>}>
        <Example align="stretch" layout="column" class="cnf__stack" code={`<Confirmation state="approved">…</Confirmation>
<Confirmation state="denied">…</Confirmation>`}>
          <Demo tool="send_email" path="team@example.com" initial="approved" />
          <Demo tool="drop_table" path="users" initial="denied" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for side-effecting tools (writes, sends, deletes) before they execute.", "State exactly what will run and on what target."]}
          dont={["Use it for read-only, low-risk tools; it adds friction."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The root has <code>role="group"</code>; give it an <code>aria-label</code>.</li>
          <li>Outcome messages use <code>role="status"</code> so the result is announced.</li>
          <li>Actions are real buttons, reachable by Tab and activated with Enter or Space.</li>
          <li>Approve or Deny hides the pressed button, so focus moves to the outcome; when going back to the request removes the focused control (a Reset button), focus moves to the request. A state change made elsewhere leaves focus where it is.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Confirmation"><PropsTable rows={rootProps} /></SubSection>
        <SubSection title="Parts" description="Each part accepts the props of the element it renders."><PropsTable rows={partRows} /></SubSection>
      </Section>
    </PageShell>
  );
}
