import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Toolbar } from "../../../../packages/core/src/components/Toolbar";
import { Button, ButtonLink } from "../../../../packages/core/src/components/Button";
import { IconButton } from "../../../../packages/core/src/components/IconButton";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { arrowLeft, menu, search } from "@neaguio/design-system-icons/glyphs";

const props: PropRow[] = [
  ["variant", '"regular" | "dense"', '"regular"', "Height: regular is 56px, 64px from the 640px breakpoint; dense is a flat 48px. Any other value reads as \"regular\"."],
  ["disableGutters", "boolean", "false", "Only `true` counts. Drops the horizontal gutter padding (16px, 24px from 640px), so the content runs edge to edge."],
  ["children", "JSX.Element", "-", "Leading content, a spacer and trailing actions, aligned on one centre line. Blank or empty children draw nothing."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "div attributes", "-", "Forwarded to the root `<div>`; `id`, `data-*` and `aria-*` included."],
];

const spacer = <div style={{ flex: "1 1 auto" }} aria-hidden="true" />;

export default function ToolbarPage() {
  return (
    <PageShell title="Toolbar" section="Components" description="The inner bar of an app bar or drawer, and a sized action row on its own — MUI's Toolbar, in this system.">
      <Example code={`<Toolbar>
  <IconButton aria-label="Menu"><Icon name="menu" fallback={menu} /></IconButton>
  <span>Settings</span>
  {spacer}
  <Button>Save</Button>
</Toolbar>`}>
        <div style={{ background: "var(--ds-surface)", border: "1px solid var(--ds-border)", "border-radius": "var(--ds-radius-lg)", overflow: "hidden" }}>
          <Toolbar>
            <IconButton aria-label="Menu"><Icon name="menu" fallback={menu} /></IconButton>
            <span style={{ font: "var(--ds-weight-bold) var(--ds-text-lg)/1.2 var(--ds-font-display)" }}>Settings</span>
            {spacer}
            <ButtonLink href="#" variant="ghost">Cancel</ButtonLink>
            <Button>Save</Button>
          </Toolbar>
        </div>
      </Example>

      <Section title="Usage">
        <Example code={`import { Toolbar } from "@neaguio/design-system";

<Toolbar>
  <IconButton aria-label="Back"><Icon name="arrow-left" fallback={arrowLeft} /></IconButton>
  <span>Photos</span>
  {spacer}
  <IconButton aria-label="Search"><Icon name="search" fallback={search} /></IconButton>
</Toolbar>`}>
          <div style={{ background: "var(--ds-surface)", border: "1px solid var(--ds-border)", "border-radius": "var(--ds-radius-lg)", overflow: "hidden" }}>
            <Toolbar>
              <IconButton aria-label="Back"><Icon name="arrow-left" fallback={arrowLeft} /></IconButton>
              <span style={{ font: "var(--ds-weight-bold) var(--ds-text-lg)/1.2 var(--ds-font-display)" }}>Photos</span>
              {spacer}
              <IconButton aria-label="Search"><Icon name="search" fallback={search} /></IconButton>
            </Toolbar>
          </div>
        </Example>
        <p>A Toolbar draws no surface, shadow or border of its own — put it inside an <code>AppBar</code>, a <code>Drawer</code> or a plain surface and the host supplies those. The gutter padding keeps controls off the edge; drop it with <code>disableGutters</code> when the bar should run edge to edge.</p>
      </Section>

      <Section title="Dense variant">
        <Example code={`<Toolbar variant="dense">
  <IconButton aria-label="Back"><Icon name="arrow-left" fallback={arrowLeft} /></IconButton>
  <span>Photos</span>
  {spacer}
  <IconButton aria-label="Search"><Icon name="search" fallback={search} /></IconButton>
</Toolbar>`}>
          <div style={{ background: "var(--ds-surface)", border: "1px solid var(--ds-border)", "border-radius": "var(--ds-radius-lg)", overflow: "hidden" }}>
            <Toolbar variant="dense">
              <IconButton aria-label="Back"><Icon name="arrow-left" fallback={arrowLeft} /></IconButton>
              <span style={{ font: "var(--ds-weight-bold) var(--ds-text-lg)/1.2 var(--ds-font-display)" }}>Photos</span>
              {spacer}
              <IconButton aria-label="Search"><Icon name="search" fallback={search} /></IconButton>
            </Toolbar>
          </div>
        </Example>
        <p><code>variant="dense"</code> flattens the row to 48px at every width, for a secondary bar under a regular one. The gutters stay unless <code>disableGutters</code> drops them.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use a Toolbar inside an AppBar or Drawer so the bar keeps one height and gutter across the app.", "Put a flex-growing spacer between leading and trailing content to push the actions right.", "Use the dense variant for a secondary bar under a regular one."]}
          dont={["Style a Toolbar with its own background or shadow — the host surface owns those.", "Use a Toolbar as a plain action row with no height contract — use Stack or ButtonGroup.", "Name a Toolbar for assistive tech unless it is a landmark of its own; the children name themselves."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The root is a plain <code>div</code>: it adds no role, so screen readers hear the controls themselves, in order.</li>
          <li>Every control in the row needs its own accessible name — an icon-only button takes an <code>aria-label</code>.</li>
          <li>The spacer between leading and trailing content is decorative and hidden from assistive tech.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
