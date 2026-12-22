import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Book } from "../../../../packages/core/src/components/Book";

const props: PropRow[] = [
  ["title", "string", "required", "Cover title."],
  ["subtitle", "string", "-", "Secondary line under the title."],
  ["color", "string", "var(--ds-primary)", "Any CSS color for the cover."],
  ["width", "number", "180", "Cover width in px; height follows a 3:4 ratio. A non-finite or non-positive value falls back to 180 and values below 96 clamp up to 96."],
  ["children", "JSX.Element", "-", "Extra cover content such as an illustration."],
  ["class", "string", "-", "Extra class names."],
];

export default function BookPage() {
  return (
    <PageShell title="Book" section="Components" description="A titled cover for guides, docs or publications.">
      <Example code={`<Book title="Design Systems" subtitle="A practical guide" />`}>
        <Book title="Design Systems" subtitle="A practical guide" />
      </Example>

      <Section title="Usage">
        <Code code={`import { Book } from "@neaguio/design-system";

<Book title="Tokens" subtitle="Color and space" color="#0a7a5a" width={140} />`} />
      </Section>

      <Section title="Color and size" description={<>Set <code>color</code> for the cover and <code>width</code> to scale it.</>}>
        <Example code={`<Book title="Tokens" subtitle="Color and space" color="#0a7a5a" width={140} />`}>
          <Book title="Tokens" subtitle="Color and space" color="#0a7a5a" width={140} />
        </Example>
      </Section>

      <Section title="Long titles and narrow hosts" description="Long words break inside the cover instead of scrolling past it, a too-small width clamps up to 96px, and the cover shrinks to fit a narrow host.">
        <Example code={`<Book title="Supercalifragilisticexpialidocious" width={140} />
<Book title="Tokens" width={10} />
<div style={{ width: "200px", "max-width": "100%" }}><Book title="Design Systems" subtitle="A practical guide" /></div>`}>
          <Book title="Supercalifragilisticexpialidocious" width={140} />
          <Book title="Tokens" width={10} />
          <div style={{ width: "200px", "max-width": "100%" }}><Book title="Design Systems" subtitle="A practical guide" /></div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it to represent a guide or publication visually.", "Keep titles short so they fit the cover."]}
          dont={["Use it as a button; wrap it in a link if it navigates."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders with <code>role="img"</code> and an <code>aria-label</code> combining title and subtitle.</li>
          <li>Cover text is hidden from assistive tech to avoid double announcement; ensure white text contrasts with the chosen color.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
