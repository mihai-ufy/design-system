import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { TreeView, type TreeNode } from "../../../../packages/core/src/components/TreeView";

const props: PropRow[] = [
  ["nodes", "TreeNode[]", "-", "Root nodes: { id, label, children? }. Ids must be unique across the tree; a node with children is a branch. Non-array input, entries without a non-blank id or content, and duplicate ids draw nothing (the first wins); a non-array `children` reads as no children."],
  ["selected", "string", "-", "Selected node id (controlled)."],
  ["onSelect", "(id: string) => void", "-", "Called with the node's id on a click, Enter or Space, also when it is already selected and when controlled."],
  ["defaultExpanded", "string[]", "[]", "Ids of the branches open at first; read once at mount (expansion is not controllable). A non-array reads as none; blank, non-string, duplicate and unknown ids drop out."],
  ["label", "string", "-", "Accessible name of the tree; an aria-label attribute is ignored. A blank value draws no name."],
  ["class", "string", "-", "Extra class names; other ul attributes are passed through."],
];

const nodes: TreeNode[] = [
  { id: "src", label: "src", children: [
    { id: "components", label: "components", children: [{ id: "button", label: "Button.tsx" }, { id: "tabs", label: "Tabs.tsx" }] },
    { id: "index", label: "index.ts" },
  ] },
  { id: "pkg", label: "package.json" },
];

export default function TreeViewPage() {
  const [sel, setSel] = createSignal("");
  return (
    <PageShell title="Tree view" section="Components" description="Shows hierarchical data, such as a file system, with expandable branches.">
      <Example layout="column" minHeight={260} code={`const nodes: TreeNode[] = [
  { id: "src", label: "src", children: [
    { id: "components", label: "components", children: [{ id: "button", label: "Button.tsx" }, { id: "tabs", label: "Tabs.tsx" }] },
    { id: "index", label: "index.ts" },
  ] },
  { id: "pkg", label: "package.json" },
];
const [sel, setSel] = createSignal("");

<TreeView label="Project files" nodes={nodes} defaultExpanded={["src"]} onSelect={setSel} />
<span>Selected: <code>{sel() || "none"}</code></span>`}>
        <TreeView label="Project files" nodes={nodes} defaultExpanded={["src"]} onSelect={setSel} />
        <span>Selected: <code>{sel() || "none"}</code></span>
      </Example>

      <Section title="Usage">
        <Code code={`import { createSignal } from "solid-js";
import { TreeView, type TreeNode } from "@neaguio/design-system";

const nodes: TreeNode[] = [{ id: "docs", label: "docs", children: [{ id: "readme", label: "README.md" }] }];
const [selected, setSelected] = createSignal("readme");

<TreeView label="Files" nodes={nodes} defaultExpanded={["docs"]} selected={selected()} onSelect={setSelected} />`} />
      </Section>

      <Section title="Narrow hosts" description="A long unbreakable label breaks inside a 200px host instead of pushing the chevron out or spilling past the host.">
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <TreeView label="Project files" defaultExpanded={["src"]} nodes={[
    { id: "src", label: "src", children: [
      { id: "long", label: "averylongunbreakablefilename-that-must-break.tsx" },
      { id: "index", label: "index.ts" },
    ] },
    { id: "pkg", label: "package.json" },
  ]} />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <TreeView label="Project files" defaultExpanded={["src"]} nodes={[
              { id: "src", label: "src", children: [
                { id: "long", label: "averylongunbreakablefilename-that-must-break.tsx" },
                { id: "index", label: "index.ts" },
              ] },
              { id: "pkg", label: "package.json" },
            ]} />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for genuinely nested data.", "Keep labels short."]}
          dont={["Nest deeper than a few levels; consider breadcrumbs or search."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Uses the <code>tree</code>, <code>group</code> and <code>treeitem</code> roles with <code>aria-expanded</code> and <code>aria-selected</code>.</li>
          <li>The first item is the tab stop. Up/Down move between visible items, Right opens a branch or moves into it, Left closes it or goes to the parent, Home/End jump to the first/last visible item; Left and Right swap in right-to-left layouts. Arrow keys only move focus: Enter or Space selects the item and opens or closes a branch, as a click does.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
