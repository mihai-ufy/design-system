import { createSignal, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "../../../../packages/core/src/components/Breadcrumb";
import { Button } from "../../../../packages/core/src/components/Button";

const props: PropRow[] = [
  ["Breadcrumb label", "string", '"Breadcrumb"', "Accessible name of the nav landmark; an aria-label attribute is ignored."],
  ["BreadcrumbList", "ol attributes", "-", "Ordered list of items."],
  ["BreadcrumbItem", "li attributes", "-", "Wraps a link, page or ellipsis."],
  ["BreadcrumbLink", "a or button attributes", "-", "Navigates to an ancestor page. With href it is a link; with onClick and no href it is a button styled the same (state-driven navigation)."],
  ["BreadcrumbPage", "span attributes", "-", "The current page: no href and no focus, exposed as a disabled link with aria-current=\"page\"."],
  ["BreadcrumbSeparator", "li attributes", "chevron", "Children replace the default chevron icon. Hidden from assistive tech."],
  ["BreadcrumbEllipsis", "span attributes", "-", "Marks collapsed items: a hidden icon, which gets the attributes, then a screen-reader label \"More\". Children are ignored."],
  ["class", "string", "-", "Extra class names on every part; other attributes go on each part's element."],
];

export default function BreadcrumbPage_() {
  const [folder, setFolder] = createSignal<string | null>("Reports");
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
        <Code code={`import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@neaguio/design-system";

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
    <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator>/</BreadcrumbSeparator>
    <BreadcrumbItem><BreadcrumbLink href="/components">Components</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator>/</BreadcrumbSeparator>
    <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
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
        <Example code={`<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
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
              <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbLink href="#/components">Components</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </Example>
      </Section>

      <Section title="Long crumbs" description="A long unbreakable crumb breaks inside a narrow container instead of pushing the trail past it.">
        <Example code={`<div style={{ "max-width": "200px" }}>
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbLink href="/components">SupercalifragilisticexpialidociousInternationalization</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbPage>Pneumonoultramicroscopicsilicovolcanoconiosis</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
</div>`}>
          <div style={{ "max-width": "200px" }}>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbLink href="#/components">SupercalifragilisticexpialidociousInternationalization</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>Pneumonoultramicroscopicsilicovolcanoconiosis</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </Example>
      </Section>

      <Section title="Without URLs" description={<>When navigation is app state rather than a URL, give <code>BreadcrumbLink</code> an <code>onClick</code> and no <code>href</code>: it renders a <code>button</code> that looks the same.</>}>
        <Example code={`const [folder, setFolder] = createSignal<string | null>("Reports");

<Breadcrumb label="Folder">
  <BreadcrumbList>
    <BreadcrumbItem><BreadcrumbLink onClick={() => setFolder(null)}>All files</BreadcrumbLink></BreadcrumbItem>
    <Show when={folder()}>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbPage>{folder()}</BreadcrumbPage></BreadcrumbItem>
    </Show>
  </BreadcrumbList>
</Breadcrumb>
<Show when={!folder()}><Button size="sm" variant="secondary" onClick={() => setFolder("Reports")}>Open Reports</Button></Show>`}>
          <Breadcrumb label="Folder">
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink onClick={() => setFolder(null)}>All files</BreadcrumbLink></BreadcrumbItem>
              <Show when={folder()}>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>{folder()}</BreadcrumbPage></BreadcrumbItem>
              </Show>
            </BreadcrumbList>
          </Breadcrumb>
          <Show when={!folder()}><Button size="sm" variant="secondary" onClick={() => setFolder("Reports")}>Open Reports</Button></Show>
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
          <li>The current page is not a link you can follow: a <code>span</code> with no <code>href</code> that takes no focus, exposed as a disabled link (<code>role="link"</code>, <code>aria-disabled="true"</code>) with <code>aria-current="page"</code>.</li>
          <li>Separators and the ellipsis icon are hidden from assistive tech; the ellipsis adds a visually hidden "More".</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} label="Parts and props" />
      </Section>
    </PageShell>
  );
}
