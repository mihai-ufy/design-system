import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Link } from "../../../../packages/core/src/components/Link";

const props: PropRow[] = [
  ["href", "string", "-", "Link target. A blank or dangerous (`javascript:`/`data:`/`vbscript:`) href draws no `href`, so it navigates nowhere."],
  ["color", '"primary" | "inherit" | "secondary" | "danger" | "success" | "warning"', '"primary"', "Colour. Any other value reads as `\"primary\"`; `\"inherit\"` takes the surrounding text colour."],
  ["underline", '"hover" | "always" | "none"', '"hover"', "Underlines on hover and focus, always, or never. Any other value reads as `\"hover\"`."],
  ["size", '"inherit" | "sm" | "md" | "lg"', '"inherit"', "Font size. `\"inherit\"` keeps the surrounding text size. Any other value reads as `\"inherit\"`."],
  ["children", "JSX.Element", "-", "Link text. Blank or empty children draw nothing."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "anchor attributes", "-", "Forwarded to the `<a>`; `target=\"_blank\"` gets `rel=\"noopener noreferrer\"` unless a non-blank `rel` is given."],
];

export default function LinkPage() {
  return (
    <PageShell title="Link" section="Components" description="An inline text link for use inside sentences and paragraphs — distinct from ButtonLink, which is a link styled as a button.">
      <Example code={`<p>
  Read the <Link href="/docs">getting started guide</Link> before your first build.
</p>`}>
        <p>Read the <Link href="#/components/link">getting started guide</Link> before your first build.</p>
      </Example>

      <Section title="Usage">
        <Example code={`import { Link } from "@neaguio/design-system";

<Link href="/docs">Documentation</Link>`}>
          <Link href="#/components/link">Documentation</Link>
        </Example>
      </Section>

      <Section title="Colours and underline">
        <Example code={`<Link href="/docs">Primary (underlines on hover)</Link>{" "}
<Link href="/docs" underline="always">Always underlined</Link>{" "}
<Link href="/docs" underline="none">Never underlined</Link>{" "}
<Link href="/docs" color="inherit">Inherited colour</Link>{" "}
<Link href="/docs" color="secondary">Secondary</Link>{" "}
<Link href="/docs" color="danger">Danger</Link>{" "}
<Link href="/docs" color="success">Success</Link>{" "}
<Link href="/docs" color="warning">Warning</Link>`}>
          <p style={{ "line-height": "2" }}>
            <Link href="#/components/link">Primary (underlines on hover)</Link>{" "}
            <Link href="#/components/link" underline="always">Always underlined</Link>{" "}
            <Link href="#/components/link" underline="none">Never underlined</Link>{" "}
            <Link href="#/components/link" color="inherit">Inherited colour</Link>{" "}
            <Link href="#/components/link" color="secondary">Secondary</Link>{" "}
            <Link href="#/components/link" color="danger">Danger</Link>{" "}
            <Link href="#/components/link" color="success">Success</Link>{" "}
            <Link href="#/components/link" color="warning">Warning</Link>
          </p>
        </Example>
      </Section>

      <Section title="Sizes">
        <Example code={`<Link href="/docs" size="sm">Small</Link>{" "}
<Link href="/docs" size="md">Medium</Link>{" "}
<Link href="/docs" size="lg">Large</Link>`}>
          <p>
            <Link href="#/components/link" size="sm">Small</Link>{" "}
            <Link href="#/components/link" size="md">Medium</Link>{" "}
            <Link href="#/components/link" size="lg">Large</Link>
          </p>
        </Example>
      </Section>

      <Section title="Opening in a new tab">
        <Example code={`<Link href="https://example.com" target="_blank">Example (new tab)</Link>`}>
          <Link href="https://example.com" target="_blank">Example (new tab)</Link>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it inside text and for navigation that should read as a link.", "Use `underline=\"always\"` when the link is the only cue that text is clickable (e.g. in body copy).", "Use `color=\"inherit\"` inside already-coloured text so the link blends in."]}
          dont={["Use it as a button-styled call to action — use `ButtonLink` instead.", "Put a link inside a link or a button.", "Underline a link that is also a button; the button affordance is enough."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>It is a native anchor, so Tab, Enter and the middle-click / long-press behaviours work as usual.</li>
          <li>The link text is its accessible name: make it descriptive on its own (“getting started guide”, not “click here”).</li>
          <li>Focus shows the underline and a focus ring, so keyboard users can see where they are.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
