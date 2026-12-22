import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Card } from "../../../../packages/core/src/components/Card";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "../../../../packages/core/src/components/Resizable";
import "./Resizable.css";

const groupProps: PropRow[] = [
  ["direction", '"horizontal" | "vertical"', '"horizontal"', "Layout axis of the panels. Any other value reads as \"horizontal\"."],
  ["onLayout", "(sizes: number[]) => void", "-", "Called with all panel sizes (percent) after each change. A non-function reads as no handler."],
  ["class", "string", "-", "Extra class names."],
];
const panelProps: PropRow[] = [
  ["defaultSize", "number", "-", "Initial size in percent. Panels without one share the remainder equally; sizes that do not total 100 are scaled to 100."],
  ["minSize", "number", "0", "Minimum size in percent, clamped to 0..100."],
  ["maxSize", "number", "100", "Maximum size in percent, clamped to 0..100 and never below minSize."],
  ["class", "string", "-", "Extra class names."],
];
const handleProps: PropRow[] = [
  ["withHandle", "boolean", "false", "Show a visible grip on the divider. Only boolean true counts."],
  ["disabled", "boolean", "false", "Prevent resizing and remove it from the tab order. Only boolean true counts."],
  ["aria-label", "string", "-", "Describes what the handle resizes."],
  ["class", "string", "-", "Extra class names."],
];

const Cell = (p: { children: string }) => <div class="rsz__cell">{p.children}</div>;

export default function ResizablePage() {
  return (
    <PageShell title="Resizable" section="Components" description="Resizable panel groups with a draggable, keyboard-operable divider.">
      <Example align="stretch" padding="sm" code={`<ResizablePanelGroup direction="horizontal">
  <ResizablePanel defaultSize={50} minSize={20}>One</ResizablePanel>
  <ResizableHandle aria-label="Resize panels" />
  <ResizablePanel defaultSize={50} minSize={20}>Two</ResizablePanel>
</ResizablePanelGroup>`}>
        <Card padding="none" class="rsz__box">
          <ResizablePanelGroup direction="horizontal">
            <ResizablePanel defaultSize={50} minSize={20}><Cell>One</Cell></ResizablePanel>
            <ResizableHandle aria-label="Resize panels" />
            <ResizablePanel defaultSize={50} minSize={20}><Cell>Two</Cell></ResizablePanel>
          </ResizablePanelGroup>
        </Card>
      </Example>

      <Section title="Usage">
        <Code code={`import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@neaguio/design-system";

<ResizablePanelGroup direction="horizontal" style={{ height: "200px" }}>
  <ResizablePanel defaultSize={50}>…</ResizablePanel>
  <ResizableHandle aria-label="Resize panels" />
  <ResizablePanel defaultSize={50}>…</ResizablePanel>
</ResizablePanelGroup>`} />
      </Section>

      <Section title="Vertical, with grip" description={<>Set <code>direction="vertical"</code> and <code>withHandle</code> to show a grip on the divider.</>}>
        <Example align="stretch" padding="sm" code={`<ResizablePanelGroup direction="vertical">
  <ResizablePanel defaultSize={25}>Header</ResizablePanel>
  <ResizableHandle withHandle aria-label="Resize header" />
  <ResizablePanel defaultSize={75}>Content</ResizablePanel>
</ResizablePanelGroup>`}>
          <Card padding="none" class="rsz__box">
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={25}><Cell>Header</Cell></ResizablePanel>
              <ResizableHandle withHandle aria-label="Resize header" />
              <ResizablePanel defaultSize={75}><Cell>Content</Cell></ResizablePanel>
            </ResizablePanelGroup>
          </Card>
        </Example>
      </Section>

      <Section title="Nested" description="Groups can nest to build editor-style layouts, with min and max sizes limiting each panel.">
        <Example align="stretch" padding="sm" code={`<ResizablePanelGroup direction="horizontal">
  <ResizablePanel defaultSize={25} minSize={15} maxSize={40}>Sidebar</ResizablePanel>
  <ResizableHandle withHandle aria-label="Resize sidebar" />
  <ResizablePanel>
    <ResizablePanelGroup direction="vertical">
      <ResizablePanel defaultSize={60}>Editor</ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize terminal" />
      <ResizablePanel>Terminal</ResizablePanel>
    </ResizablePanelGroup>
  </ResizablePanel>
</ResizablePanelGroup>`}>
          <Card padding="none" class="rsz__box rsz__box--tall">
            <ResizablePanelGroup direction="horizontal">
              <ResizablePanel defaultSize={25} minSize={15} maxSize={40}><Cell>Sidebar</Cell></ResizablePanel>
              <ResizableHandle withHandle aria-label="Resize sidebar" />
              <ResizablePanel>
                <ResizablePanelGroup direction="vertical">
                  <ResizablePanel defaultSize={60}><Cell>Editor</Cell></ResizablePanel>
                  <ResizableHandle withHandle aria-label="Resize terminal" />
                  <ResizablePanel><Cell>Terminal</Cell></ResizablePanel>
                </ResizablePanelGroup>
              </ResizablePanel>
            </ResizablePanelGroup>
          </Card>
        </Example>
      </Section>

      <Section title="Narrow hosts" description="Panels give up width first: in a 160px host the group stays inside the host and long unbreakable words break inside their panel instead of pushing the page sideways.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <ResizablePanelGroup direction="horizontal" style={{ height: "160px" }}>
    <ResizablePanel defaultSize={50} minSize={20}>Supercalifragilisticexpialidocious</ResizablePanel>
    <ResizableHandle aria-label="Resize panels in 160px" />
    <ResizablePanel defaultSize={50} minSize={20}>Two</ResizablePanel>
  </ResizablePanelGroup>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <ResizablePanelGroup direction="horizontal" style={{ height: "160px" }}>
              <ResizablePanel defaultSize={50} minSize={20}><Cell>Supercalifragilisticexpialidocious</Cell></ResizablePanel>
              <ResizableHandle aria-label="Resize panels in 160px" />
              <ResizablePanel defaultSize={50} minSize={20}><Cell>Two</Cell></ResizablePanel>
            </ResizablePanelGroup>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            "Give the group a definite height (and width) so panels can size against it.",
            <>Set <code>minSize</code> so content never collapses unusably.</>,
            "Place a handle between every pair of panels.",
          ]}
          dont={["Use it for fixed layouts that never need resizing; use plain flex or grid."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Each handle is a focusable <code>role="separator"</code> with <code>aria-valuenow</code>, <code>aria-valuemin</code> and <code>aria-valuemax</code> (percent of the preceding panel).</li>
          <li>Arrow keys along the group axis resize by 5%; Home and End jump to the limits.</li>
          <li>Provide an <code>aria-label</code> describing what the handle resizes.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="ResizablePanelGroup"><PropsTable rows={groupProps} label="ResizablePanelGroup props" /></SubSection>
        <SubSection title="ResizablePanel"><PropsTable rows={panelProps} label="ResizablePanel props" /></SubSection>
        <SubSection title="ResizableHandle"><PropsTable rows={handleProps} label="ResizableHandle props" /></SubSection>
      </Section>
    </PageShell>
  );
}
