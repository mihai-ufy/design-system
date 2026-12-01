import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { FileTree, type FileChange } from "../../../components/ai/FileTree";
import "./FileTree.css";

const files: FileChange[] = [
  { path: "src/components/Button.tsx", status: "modified" },
  { path: "src/components/Button.css", status: "modified" },
  { path: "src/components/IconButton.tsx", status: "added" },
  { path: "src/components/LegacyButton.tsx", status: "deleted" },
  { path: "src/hooks/useHotkey.ts", status: "added" },
  { path: "src/index.ts", status: "modified" },
  { path: "tests/button.test.tsx", status: "added" },
  { path: "package.json", status: "modified" },
];

const props = [
  ["files", "FileChange[]", "-", "Changed files: { path, status?: \"added\" | \"modified\" | \"deleted\" }."],
  ["selected", "string", "-", "Controlled selected file path."],
  ["onSelect", "(path: string) => void", "-", "Called when a file is activated."],
  ["defaultExpanded", "string[]", "all folders", "Folder paths expanded initially."],
  ["aria-label", "string", "\"Changed files\"", "Accessible name of the tree."],
  ["class", "string", "-", "Extra class names."],
];

export default function FileTreePage() {
  const [sel, setSel] = createSignal<string>();
  return (
    <PageShell title="File Tree" section="AI Elements">
      <div class="ftp">
        <p>File Tree shows the files an agent changed as a folder tree, with status badges for added, modified and deleted files.</p>
        <h2>Example</h2>
        <div class="ftp__row">
          <FileTree files={files} onSelect={setSel} />
          <p class="ftp__sel">Selected: {sel() ?? "none"}</p>
        </div>

        <h2>Collapsed by default</h2>
        <div class="ftp__row">
          <FileTree files={files} defaultExpanded={["src"]} aria-label="Changes (collapsed)" />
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
          <li>Do pass flat slash-separated paths; folders are built and sorted automatically.</li>
          <li>Do use it to summarise an agent's edits next to a diff or code view.</li>
          <li>Don't use it for browsing very large file systems; it renders every visible row.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Uses the ARIA tree pattern with <code>aria-level</code>, <code>aria-expanded</code> and <code>aria-selected</code>.</li>
          <li>Single tab stop; arrow keys move, Right/Left expand and collapse, Home/End jump, Enter or Space activates.</li>
          <li>Status is conveyed by a letter and label, not colour alone.</li>
        </ul>
      </div>
    </PageShell>
  );
}
