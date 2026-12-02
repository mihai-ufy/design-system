import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Card } from "../../../components/Card";
import { Button } from "../../../components/Button";
import "./Card.css";

const props: PropRow[] = [
  ["title", "string", "-", "Optional heading rendered at the top."],
  ["variant", '"default" | "muted" | "flat"', '"default"', "Surface treatment. Muted uses the page background; flat removes the shadow."],
  ["padding", '"none" | "sm" | "md" | "lg"', '"md"', "Inner padding. Use none for edge-to-edge media."],
  ["interactive", "boolean", "false", "Adds hover elevation and focus ring."],
  ["footer", "JSX.Element", "-", "Footer area separated by a divider."],
  ["children", "JSX.Element", "-", "Card body."],
  ["class", "string", "-", "Extra class names. Other HTML attributes pass through."],
];

export default function CardPage() {
  return (
    <PageShell title="Card" section="Components" description="Groups related content and actions into a single contained surface.">
      <Example class="cardp__demo" code={`<Card title="Project settings">
  Manage the name, domain and environment of this project.
</Card>`}>
        <Card title="Project settings">Manage the name, domain and environment of this project.</Card>
      </Example>

      <Section title="Usage">
        <Code code={`import { Button, Card } from "@mihai-ufy/design-system";

<Card title="Deployment" footer={<Button size="sm">Redeploy</Button>}>
  Production is live and healthy.
</Card>`} />
      </Section>

      <Section title="Variants" description="Default, muted (page background) and flat (no shadow).">
        <Example class="cardp__row" code={`<Card variant="default" title="default">…</Card>
<Card variant="muted" title="muted">…</Card>
<Card variant="flat" title="flat">…</Card>`}>
          <For each={["default", "muted", "flat"] as const}>{(v) => (
            <Card variant={v} title={v}><p>A {v} card.</p></Card>
          )}</For>
        </Example>
      </Section>

      <Section title="Padding" description={<>Use <code>none</code> for edge-to-edge media.</>}>
        <Example class="cardp__row" code={`<Card padding="none">…</Card>
<Card padding="sm">…</Card>
<Card padding="md">…</Card>
<Card padding="lg">…</Card>`}>
          <For each={["none", "sm", "md", "lg"] as const}>{(p) => (
            <Card padding={p}><p>{p === "none" ? "No padding" : `Padding ${p}`}</p></Card>
          )}</For>
        </Example>
      </Section>

      <Section title="With footer" description="Put actions in the footer, separated by a divider.">
        <Example class="cardp__demo" code={`<Card
  title="Deployment"
  footer={<><span>Updated 2 minutes ago</span><Button size="sm">Redeploy</Button></>}
>
  Production is live and healthy.
</Card>`}>
          <Card title="Deployment" footer={<><span>Updated 2 minutes ago</span><Button size="sm">Redeploy</Button></>}>
            Production is live and healthy.
          </Card>
        </Example>
      </Section>

      <Section title="Interactive" description="Adds hover elevation and a focus ring.">
        <Example class="cardp__demo" code={`<Card interactive tabindex={0} title="Open dashboard">
  Hover or focus to see elevation.
</Card>`}>
          <Card interactive tabindex={0} title="Open dashboard"><p>Hover or focus to see elevation.</p></Card>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep one subject per card.", "Place actions in the footer.", "Make the entire card interactive only when it has a single destination."]}
          dont={["Nest cards inside cards.", "Put several unrelated primary actions in one card.", "Use a card when plain layout spacing would do."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The card renders a <code>section</code>; the title is an <code>h3</code>, so keep heading levels in order.</li>
          <li>An interactive card should contain a real link or button, or be given a role and <code>tabindex</code> with key handling.</li>
          <li>Focus is shown with a visible ring using the focus token in light and dark themes.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
