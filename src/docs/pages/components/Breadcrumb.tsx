import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "../../../components/Breadcrumb";

const props: PropRow[] = [
  ["Breadcrumb label", "string", '"Breadcrumb"', "Accessible name of the nav landmark."],
  ["BreadcrumbList", "ol attributes", "-", "Ordered list of items."],
  ["BreadcrumbItem", "li attributes", "-", "Wraps a link, page or ellipsis."],
  ["BreadcrumbLink", "a attributes", "-", "Navigates to an ancestor page (href, onClick, ...)."],
  ["BreadcrumbPage", "span attributes", "-", "The current page; sets aria-current=\"page\"."],
  ["BreadcrumbSeparator", "li attributes", "chevron", "Children replace the default chevron icon."],
  ["BreadcrumbEllipsis", "span attributes", "-", "Marks collapsed items; adds a screen-reader label \"More\"."],
  ["class", "string", "-", "Extra class names on every part."],
];

export default function BreadcrumbPage_() {
  return (
    <PageShell title="Breadcrumb" section="Components" description="Shows the path to the current page and lets people jump back to any ancestor.">
      <Example code={`<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbLink href="/components">Components</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href="#/">Home</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink href="#/components">Components</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Example>

      <Section title="Usage" description="Composed of small parts so you control links and separators.">
        <Code code={`import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@mihai-ufy/design-system";

<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbPage>Current</BreadcrumbPage></BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`} />
      </Section>

      <Section title="Custom separator" description="Pass children to BreadcrumbSeparator to replace the chevron.">
        <Example code={`<Breadcrumb label="Path">
  <BreadcrumbList>
    <BreadcrumbItem>…</BreadcrumbItem>
    <BreadcrumbSeparator>/</BreadcrumbSeparator>
    <BreadcrumbItem>…</BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`}>
          <Breadcrumb label="Path">
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="#/">Home</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator>/</BreadcrumbSeparator>
              <BreadcrumbItem><BreadcrumbLink href="#/components">Components</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator>/</BreadcrumbSeparator>
              <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </Example>
      </Section>

      <Section title="Collapsed with ellipsis" description="Collapse middle levels on deep hierarchies.">
        <Example code={`<BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
<BreadcrumbSeparator />
<BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
<BreadcrumbSeparator />
…`}>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="#/">Home</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbLink href="#/components">Components</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["End the trail with BreadcrumbPage for the current location.", "Collapse middle levels with BreadcrumbEllipsis on deep hierarchies."]}
          dont={["Use breadcrumbs as the primary navigation or for flat sites."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders a <code>nav</code> landmark labelled "Breadcrumb" (override with <code>label</code>) containing an ordered list.</li>
          <li>The current page has <code>aria-current="page"</code> and is not a link.</li>
          <li>Separators and the ellipsis icon are hidden from assistive tech; the ellipsis adds a visually hidden "More".</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} label="Parts and props" />
      </Section>
    </PageShell>
  );
}
