import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "../../../components/Resizable";
import "./Resizable.css";

const props = [
  ["ResizablePanelGroup direction", '"horizontal" | "vertical"', '"horizontal"', "Layout axis of the panels."],
  ["ResizablePanelGroup onLayout", "(sizes: number[]) => void", "-", "Called with all panel sizes (percent) after each change."],
  ["ResizablePanel defaultSize", "number", "-", "Initial size in percent. Panels without one share the remainder equally."],
  ["ResizablePanel minSize", "number", "0", "Minimum size in percent."],
  ["ResizablePanel maxSize", "number", "100", "Maximum size in percent."],
  ["ResizableHandle withHandle", "boolean", "false", "Show a visible grip on the divider."],
  ["ResizableHandle disabled", "boolean", "false", "Prevent resizing and remove it from the tab order."],
  ["class", "string", "-", "Extra class names (all parts)."],
];

const Cell = (p: { children: string }) => <div class="rsz__cell">{p.children}</div>;

export default function ResizablePage() {
  return (
    <PageShell title="Resizable" section="Components">
      <div class="rsz">
        <p>Resizable panel groups with a draggable, keyboard-operable divider.</p>

        <h2>Horizontal</h2>
        <div class="rsz__box">
          <ResizablePanelGroup direction="horizontal">
            <ResizablePanel defaultSize={50} minSize={20}><Cell>One</Cell></ResizablePanel>
            <ResizableHandle aria-label="Resize panels" />
            <ResizablePanel defaultSize={50} minSize={20}><Cell>Two</Cell></ResizablePanel>
          </ResizablePanelGroup>
        </div>

        <h2>Vertical, with grip</h2>
        <div class="rsz__box">
          <ResizablePanelGroup direction="vertical">
            <ResizablePanel defaultSize={25}><Cell>Header</Cell></ResizablePanel>
            <ResizableHandle withHandle aria-label="Resize header" />
            <ResizablePanel defaultSize={75}><Cell>Content</Cell></ResizablePanel>
          </ResizablePanelGroup>
        </div>

        <h2>Nested</h2>
        <div class="rsz__box rsz__box--tall">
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
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do give the group a definite height (and width) so panels can size against it.</li>
          <li>Do set <code>minSize</code> so content never collapses unusably.</li>
          <li>Do place a handle between every pair of panels.</li>
          <li>Don't use it for fixed layouts that never need resizing; use plain flex or grid.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Each handle is a focusable <code>role="separator"</code> with <code>aria-valuenow</code>, <code>aria-valuemin</code> and <code>aria-valuemax</code> (percent of the preceding panel).</li>
          <li>Arrow keys along the group axis resize by 5%; Home and End jump to the limits.</li>
          <li>Provide an <code>aria-label</code> describing what the handle resizes.</li>
        </ul>
      </div>
    </PageShell>
  );
}
