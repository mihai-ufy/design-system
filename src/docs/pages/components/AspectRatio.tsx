import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { AspectRatio } from "../../../../packages/core/src/components/AspectRatio";
import "./AspectRatio.css";

const props: PropRow[] = [
  ["ratio", "number", "1", "Width divided by height, e.g. 16 / 9. Non-finite, non-positive or non-number values read as 1, and the ratio clamps to 1/16…16."],
  ["class", "string", "-", "Extra class names."],
  ["style", "JSX.CSSProperties", "-", "Extra inline styles (object form)."],
];

const Box = (p: { label: string }) => <div class="asr__box">{p.label}</div>;

export default function AspectRatioPage() {
  return (
    <PageShell title="Aspect ratio" section="Components" description="Displays content within a desired width-to-height ratio, filling the width of its container.">
      <Example class="asr__demo" code={`<AspectRatio ratio={16 / 9}>
  <img src="…" alt="…" />
</AspectRatio>`}>
        <div class="asr__cell asr__cell--hero"><AspectRatio ratio={16 / 9}><Box label="16 / 9" /></AspectRatio></div>
      </Example>

      <Section title="Narrow hosts" description="The box gives up width first: in a 160px host it shrinks to the host and keeps its ratio instead of pushing the page sideways.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <AspectRatio ratio={16 / 9}>…</AspectRatio>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <AspectRatio ratio={16 / 9}><Box label="16 / 9 in 160px" /></AspectRatio>
          </div>
        </Example>
      </Section>

      <Section title="Usage">
        <Code code={`import { AspectRatio } from "@neaguio/design-system";

<AspectRatio ratio={16 / 9}>…</AspectRatio>`} />
      </Section>

      <Section title="Ratios" description="Pass a number; it defaults to 1 (square).">
        <Example class="asr__demo" code={`<AspectRatio ratio={16 / 9}>…</AspectRatio>
<AspectRatio ratio={4 / 3}>…</AspectRatio>
<AspectRatio>…</AspectRatio>`}>
          <div class="asr__cell"><AspectRatio ratio={16 / 9}><Box label="16 / 9" /></AspectRatio></div>
          <div class="asr__cell"><AspectRatio ratio={4 / 3}><Box label="4 / 3" /></AspectRatio></div>
          <div class="asr__cell"><AspectRatio><Box label="1 (default)" /></AspectRatio></div>
        </Example>
      </Section>

      <Section title="Guidelines" description={<>Direct <code>img</code>, <code>video</code>, <code>iframe</code>, <code>canvas</code> and <code>svg</code> children fill the box and are cropped to cover.</>}>
        <DoDont
          do={["Use it for images, video and embeds so layout does not shift while they load.", "Pass a number such as 16 / 9."]}
          dont={["Use it for text content that may overflow; it is clipped."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders a plain <code>div</code> with no role; it is purely presentational.</li>
          <li>Give images inside meaningful <code>alt</code> text and iframes a <code>title</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
