import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { TreeView, type TreeNode } from "../../../components/TreeView";

const props: PropRow[] = [
  ["nodes", "TreeNode[]", "-", "Tree data: { id, label, children? }."],
  ["selected", "string", "-", "Selected node id (controlled)."],
  ["onSelect", "(id: string) => void", "-", "Called when a node is activated."],
  ["defaultExpanded", "string[]", "[]", "Ids of initially expanded nodes."],
  ["label", "string", "-", "Accessible name of the tree."],
  ["class", "string", "-", "Extra class names."],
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
    { id: "components", label: "components", children: […] },
    { id: "index", label: "index.ts" },
  ] },
  { id: "pkg", label: "package.json" },
];

<TreeView label="Project files" nodes={nodes} defaultExpanded={["src"]} onSelect={setSel} />`}>
        <TreeView label="Project files" nodes={nodes} defaultExpanded={["src"]} onSelect={setSel} />
        <span>Selected: <code>{sel() || "none"}</code></span>
      </Example>

      <Section title="Usage">
        <Code code={`import { TreeView, type TreeNode } from "@mihai-ufy/design-system";

<TreeView label="Files" nodes={nodes} onSelect={(id) => open(id)} />`} />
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
          <li>One tab stop; Up/Down move, Right expands or enters a branch, Left collapses or goes to the parent, Home/End jump, Enter or Space selects.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
