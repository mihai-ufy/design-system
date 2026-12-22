import { createSignal } from "solid-js";
import { Badge, Card, Text, TreeView } from "../../../../../packages/core/src/index";
import type { TreeNode } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "File browser tree", category: "Data", description: "Project file tree with a details pane for the selected item.", height: 440 };

const nodes: TreeNode[] = [
  { id: "src", label: "src", children: [
    { id: "src/components", label: "components", children: [
      { id: "src/components/Button.tsx", label: "Button.tsx" },
      { id: "src/components/Card.tsx", label: "Card.tsx" },
      { id: "src/components/Table.tsx", label: "Table.tsx" },
    ] },
    { id: "src/tokens", label: "tokens", children: [{ id: "src/tokens/colors.css", label: "colors.css" }, { id: "src/tokens/spacing.css", label: "spacing.css" }] },
    { id: "src/index.ts", label: "index.ts" },
  ] },
  { id: "public", label: "public", children: [{ id: "public/favicon.svg", label: "favicon.svg" }] },
  { id: "package.json", label: "package.json" },
  { id: "README.md", label: "README.md" },
];

export default function Data06() {
  const [sel, setSel] = createSignal("src/components/Button.tsx");
  const ext = () => sel().split(".").pop() ?? "";
  const isFile = () => sel().includes(".");
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box", display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: "var(--ds-space-4)", "align-content": "start" }}>
      <Card title="Files">
        <TreeView label="Project files" nodes={nodes} selected={sel()} onSelect={setSel} defaultExpanded={["src", "src/components"]} />
      </Card>
      <Card title="Details">
        <div style={{ display: "grid", gap: "var(--ds-space-3)", color: "var(--ds-text)" }}>
          <div style={{ "word-break": "break-all" }}>{sel()}</div>
          <div style={{ display: "flex", gap: "var(--ds-space-2)" }}>
            <Badge tone={isFile() ? "info" : "neutral"} size="sm">{isFile() ? "File" : "Folder"}</Badge>
            {isFile() && <Badge tone="outline" size="sm">.{ext()}</Badge>}
          </div>
          <Text color="muted">Last modified 3 days ago by Maya Chen.</Text>
        </div>
      </Card>
    </div>
  );
}
