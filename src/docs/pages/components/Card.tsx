import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Card } from "../../../components/Card";
import { Button } from "../../../components/Button";
import "./Card.css";

const props: PropRow[] = [
  ["title", "string", "-", "Heading at the top, an h3; not set as the title attribute."],
  ["variant", '"default" | "muted" | "flat"', '"default"', "Background: muted is --ds-bg-alt, flat is transparent. Every variant keeps the border and has no shadow."],
  ["padding", '"none" | "sm" | "md" | "lg"', '"md"', "Inner padding: 0, 12, 16 or 24px. Use none for edge-to-edge media."],
  ["interactive", "boolean", "false", "Adds a pointer cursor, a lift on hover and a focus ring while the card or anything in it has focus."],
  ["footer", "JSX.Element", "-", "Footer under a divider; its children sit in a row, spaced apart."],
  ["href", "string", "-", "Renders the whole card as a link (<a>) with the interactive styles. An empty href renders a <section> instead."],
  ["target / rel", "string", "-", "Link attributes, for use with href. target=\"_blank\" gets rel=\"noopener noreferrer\" unless you pass rel."],
  ["children", "JSX.Element", "-", "Card body, between the title and the footer."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "section or a attributes", "-", "Forwarded to the root: id, tabindex, aria-*, event handlers and so on."],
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
        <Code code={`import { Button, Card } from "@neaguio/design-system";

<Card title="Deployment" footer={<Button size="sm">Redeploy</Button>}>
  Production is live and healthy.
</Card>`} />
      </Section>

      <Section title="Variants" description="Default is the surface color, muted is --ds-bg-alt and flat is transparent; all three keep the border.">
        <Example class="cardp__row" code={`<Card variant="default" title="default"><p>A default card.</p></Card>
<Card variant="muted" title="muted"><p>A muted card.</p></Card>
<Card variant="flat" title="flat"><p>A flat card.</p></Card>`}>
          <For each={["default", "muted", "flat"] as const}>{(v) => (
            <Card variant={v} title={v}><p>A {v} card.</p></Card>
          )}</For>
        </Example>
      </Section>

      <Section title="Padding" description={<>Use <code>none</code> for edge-to-edge media.</>}>
        <Example class="cardp__row" code={`<Card padding="none"><p>No padding</p></Card>
<Card padding="sm"><p>Padding sm</p></Card>
<Card padding="md"><p>Padding md</p></Card>
<Card padding="lg"><p>Padding lg</p></Card>`}>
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

      <Section title="Interactive" description="Adds a pointer cursor, a lift on hover and a focus ring.">
        <Example class="cardp__demo" code={`<Card interactive tabindex={0} title="Open dashboard">
  <p>Hover to lift it; focus shows a ring.</p>
</Card>`}>
          <Card interactive tabindex={0} title="Open dashboard"><p>Hover to lift it; focus shows a ring.</p></Card>
        </Example>
      </Section>

      <Section title="Link card" description={<>With <code>href</code> the whole card is one link, with the interactive hover and focus styles. Don't put buttons or other links inside it.</>}>
        <Example class="cardp__demo" code={`<Card href="#/components/card" title="Read the card guide" footer="2 min read">
  <p>Variants, padding and footers.</p>
</Card>`}>
          <Card href="#/components/card" title="Read the card guide" footer="2 min read"><p>Variants, padding and footers.</p></Card>
        </Example>
      </Section>

      <Section title="Long words" description="A word that does not fit (a URL in a title or body) breaks inside the card instead of spilling past its border.">
        <Example class="cardp__demo" code={`<Card title="https://example.com/very/long/project-name">Body with a https://example.com/very/long/path word.</Card>`}>
          <Card title="https://example.com/very/long/project-name" footer="https://example.com/very/long/project-name">Body with a https://example.com/very/long/path word.</Card>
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
          <li>The card renders a <code>section</code> (an <code>a</code> with <code>href</code>, named by its whole text); the title is an <code>h3</code>, so keep heading levels in order.</li>
          <li>An interactive card should contain a real link or button, or be given a role and <code>tabindex</code> with key handling.</li>
          <li>Interactive and link cards show a ring in the focus color while they or anything in them has focus.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
