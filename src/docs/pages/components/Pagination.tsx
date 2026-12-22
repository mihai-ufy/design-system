import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Pagination } from "../../../../packages/core/src/components/Pagination";
import { Text } from "../../../../packages/core/src/components/Text";

const props: PropRow[] = [
  ["total", "number", "required", "Total pages. A total below 1 shows the two arrows only, both disabled. Fractions round down; a non-finite total reads as below 1."],
  ["page", "number", "-", "Current page, 1-based (controlled), shown clamped to 1…total. Fractions round down; infinities clamp to the ends, NaN to 1."],
  ["defaultPage", "number", "1", "Initial page when uncontrolled."],
  ["onChange", "(page: number) => void", "-", "Called with the new page, also when controlled; not when the current page is pressed."],
  ["siblings", "number", "1", "Pages shown on each side of the current page. Fractions round down; a negative or non-finite count reads as 0."],
  ["showLabels", "boolean", "false", "Show \"Previous\"/\"Next\" text beside the arrow icons (hidden below 480px)."],
  ["class", "string", "-", "Extra class on the nav."],
  ["...rest", "nav attributes", "-", "id, style, aria-*, data-* and so on go to the <nav>; an aria-label you pass replaces \"Pagination\", and children are not rendered."],
];

export default function PaginationPage() {
  const [page, setPage] = createSignal(5);
  return (
    <PageShell title="Pagination" section="Components" description="Moves between pages of a long list, collapsing distant pages into ellipses.">
      <Example layout="column" code={`const [page, setPage] = createSignal(5);

<Pagination total={20} page={page()} onChange={setPage} />
<Text size="sm" color="muted">Page {page()} of 20</Text>`}>
        <Pagination total={20} page={page()} onChange={setPage} />
        <Text size="sm" color="muted">Page {page()} of 20</Text>
      </Example>

      <Section title="Usage">
        <Code code={`import { Pagination } from "@neaguio/design-system";

<Pagination total={20} defaultPage={1} onChange={(page) => load(page)} />`} />
      </Section>

      <Section title="Few pages" description="With few pages every page number is shown.">
        <Example code={`<Pagination total={4} />`}>
          <Pagination total={4} />
        </Example>
      </Section>

      <Section title="More siblings" description={<><code>siblings</code> sets how many pages show on each side of the current one.</>}>
        <Example code={`<Pagination total={30} defaultPage={15} siblings={2} />`}>
          <Pagination total={30} defaultPage={15} siblings={2} />
        </Example>
      </Section>

      <Section title="With labels" description={<><code>showLabels</code> adds Previous and Next text beside the arrows; it is hidden on narrow screens.</>}>
        <Example code={`<Pagination total={10} defaultPage={3} showLabels />`}>
          <Pagination total={10} defaultPage={3} showLabels />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep the first and last page reachable.", "Reset to page 1 when filters change."]}
          dont={["Use it for a handful of items; show them all."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Rendered as a <code>nav</code> landmark labelled "Pagination".</li>
          <li>The current page has <code>aria-current="page"</code>; every button has an explicit label.</li>
          <li>Previous and next are <code>aria-disabled</code> at the bounds rather than disabled, so the one that runs out under focus keeps it; all controls are native buttons.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
