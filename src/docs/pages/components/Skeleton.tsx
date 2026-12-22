import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Skeleton } from "../../../../packages/core/src/components/Skeleton";
import "./Skeleton.css";

const props: PropRow[] = [
  ["shape", '"text" | "rect" | "circle"', '"text"', "text: a line, 1em tall with small block margins; rect: a block with panel corners; circle: round. Any other value reads as \"text\"."],
  ["width", "string | number", "100% (circle: 40)", "CSS width; numbers are px. A non-finite or negative number, or a blank or unusable string, reads as the default."],
  ["height", "string | number", "1em (rect: 80; circle: the width)", "CSS height; numbers are px. A non-finite or negative number, or a blank or unusable string, reads as the default."],
  ["static", "boolean", "false", "Turns off the shimmer, leaving a flat placeholder. Only a real boolean turns it off."],
  ["class", "string", "-", "Extra class names on the <span>. No other attributes are passed on: wrap it to add an id or data-*."],
];

export default function SkeletonPage() {
  return (
    <PageShell title="Skeleton" section="Components" description="Holds the layout of content that is still loading, so the page does not jump when data arrives.">
      <Example class="skl__demo" code={`<Skeleton shape="text" width={200} />
<Skeleton shape="rect" width={120} height={60} />
<Skeleton shape="circle" width={48} />`}>
        <Skeleton shape="text" width={200} />
        <Skeleton shape="rect" width={120} height={60} />
        <Skeleton shape="circle" width={48} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Skeleton } from "@neaguio/design-system";

<Skeleton width="60%" />`} />
      </Section>

      <Section title="Composition" description="Combine shapes to mirror the real content, such as an avatar with two lines of text.">
        <Example code={`<div style={{ display: "flex", "align-items": "center", gap: "12px", width: "320px" }}>
  <Skeleton shape="circle" width={44} />
  <div style={{ flex: 1, display: "flex", "flex-direction": "column", gap: "8px" }}>
    <Skeleton width="60%" />
    <Skeleton width="90%" />
  </div>
</div>`}>
          <div class="skl__card">
            <Skeleton shape="circle" width={44} />
            <div class="skl__lines">
              <Skeleton width="60%" />
              <Skeleton width="90%" />
            </div>
          </div>
        </Example>
      </Section>

      <Section title="Static" description={<>Set <code>static</code> to turn the shimmer off. It also stops under reduced motion.</>}>
        <Example code={`<Skeleton static width={200} />
<Skeleton static shape="circle" width={32} />`}>
          <Skeleton static width={200} />
          <Skeleton static shape="circle" width={32} />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="A fixed width never pushes past its host, and a circle with a percentage width stays round instead of collapsing to 0px tall.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Skeleton width={200} />
  <Skeleton shape="circle" width="50%" />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Skeleton width={200} />
            <Skeleton shape="circle" width="50%" />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Match the size and position of the real content so layout stays stable."]}
          dont={["Use skeletons for waits under a few hundred milliseconds, or for actions in progress. Use a Spinner there."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Skeletons are empty <code>aria-hidden</code> spans. Mark the loading region with <code>aria-busy="true"</code> and announce completion where it matters.</li>
          <li>The shimmer is disabled under <code>prefers-reduced-motion: reduce</code>, leaving a flat placeholder.</li>
          <li>Placeholder contrast is intentionally low; never convey information with it.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
