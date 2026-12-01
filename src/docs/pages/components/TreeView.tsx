import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { TreeView, type TreeNode } from "../../../components/TreeView";
import "./TreeView.css";

const props = [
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
    <PageShell title="TreeView" section="Components">
      <div class="tv">
        <p>TreeView shows hierarchical data, such as a file system, with expandable branches.</p>

        <h2>Default</h2>
        <div class="tv__row">
          <TreeView label="Project files" nodes={nodes} defaultExpanded={["src"]} onSelect={setSel} />
          <span>Selected: {sel() || "none"}</span>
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
          <li>Do use it for genuinely nested data.</li>
          <li>Do keep labels short.</li>
          <li>Don't nest deeper than a few levels; consider breadcrumbs or search.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Uses the <code>tree</code>, <code>group</code> and <code>treeitem</code> roles with <code>aria-expanded</code> and <code>aria-selected</code>.</li>
          <li>One tab stop; Up/Down move, Right expands or enters a branch, Left collapses or goes to the parent, Home/End jump, Enter or Space selects.</li>
        </ul>
      </div>
    </PageShell>
  );
}
