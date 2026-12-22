import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { ShowMore } from "../../../../packages/core/src/components/ShowMore";
import "./ShowMore.css";

const props: PropRow[] = [
  ["collapsedHeight", "number", "80", "Collapsed height in px. A non-finite or non-positive height reads as 80."],
  ["expanded", "boolean", "-", "Controlled state. Only boolean true counts."],
  ["defaultExpanded", "boolean", "false", "Initial state when uncontrolled. Only boolean true counts."],
  ["onChange", "(expanded: boolean) => void", "-", "Called with the new state when the toggle is pressed, also when controlled."],
  ["moreLabel", "string", "\"Show more\"", "Label when collapsed. A blank label reads as \"Show more\"."],
  ["lessLabel", "string", "\"Show less\"", "Label when expanded. A blank label reads as \"Show less\"."],
  ["children", "JSX.Element", "-", "Content to clamp. Blank content draws nothing, toggle included."],
  ["class", "string", "-", "Extra class names."],
  ["style", "JSX.CSSProperties | string", "-", "Inline style on the root, e.g. --ds-showmore-fade."],
  ["...rest", "div attributes", "-", "id, data-*, aria-* and so on go to the root element."],
];

export default function ShowMorePage() {
  return (
    <PageShell title="Show more" section="Components" description="Clamps long content and lets users expand it.">
      <Example align="stretch" class="shm__canvas" code={`<ShowMore>
  <p>Design systems keep interfaces consistent. …</p>
  <p>Each component documents props, usage and accessibility. …</p>
  <p>Extra paragraph that is hidden until the content is expanded.</p>
</ShowMore>`}>
        <ShowMore>
          <p>Design systems keep interfaces consistent. They bundle tokens, components and guidance so teams ship faster.</p>
          <p>Each component documents props, usage and accessibility so it can be adopted with confidence.</p>
          <p>Extra paragraph that is hidden until the content is expanded.</p>
        </ShowMore>
      </Example>

      <Section title="Usage">
        <Code code={`import { ShowMore } from "@neaguio/design-system";

<ShowMore collapsedHeight={80} moreLabel="Read more">…</ShowMore>`} />
      </Section>

      <Section title="Height and labels" description={<>Set the clamp with <code>collapsedHeight</code> and the toggle text with <code>moreLabel</code> and <code>lessLabel</code>.</>}>
        <Example align="stretch" class="shm__canvas" code={`<ShowMore collapsedHeight={48} moreLabel="Read more" lessLabel="Read less">
  <p>Release notes: faster builds, a new Sidebar, …</p>
</ShowMore>`}>
          <ShowMore collapsedHeight={48} moreLabel="Read more" lessLabel="Read less">
            <p>Release notes: faster builds, a new Sidebar with an icon rail, keyboard-resizable panels, and a refreshed docs site with copyable examples on every page. Popovers and menus now follow the text direction.</p>
          </ShowMore>
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a host narrower than the content, long words break inside the clamp instead of spilling past it, and the toggle keeps its 24px hit strip.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <ShowMore collapsedHeight={40}>
    <p>Open https://example.com/a-very-long-unbreakable-path-segment for the full release notes.</p>
  </ShowMore>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <ShowMore collapsedHeight={40}>
              <p>Open https://example.com/a-very-long-unbreakable-path-segment for the full release notes.</p>
            </ShowMore>
          </div>
        </Example>
      </Section>

      <Section title="Fade color" description={<>The fade over the folded end ends in <code>--ds-surface</code>, the card color. Outside a card, set <code>--ds-showmore-fade</code> to the background it sits on.</>}>
        <Code code={`<ShowMore style={{ "--ds-showmore-fade": "var(--ds-bg)" }}>…</ShowMore>`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for optional detail such as long descriptions."]}
          dont={["Hide essential information behind it."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The toggle is a native button with <code>aria-expanded</code> and <code>aria-controls</code>.</li>
          <li>Collapsed content stays in the DOM; clipped text is still readable by screen readers.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
