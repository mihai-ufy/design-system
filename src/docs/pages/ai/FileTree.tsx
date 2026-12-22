import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { FileTree, type FileChange } from "../../../../packages/core/src/components/ai/FileTree";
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

const props: PropRow[] = [
  ["files", "FileChange[]", "-", "Changed files: { path, status?: \"added\" | \"modified\" | \"deleted\" }, with slash-separated paths. Folders are built from them and listed first, then by name. Degenerate entries (non-string paths, blank segments, unknown statuses) draw nothing, and a path with children is a folder."],
  ["selected", "string", "-", "Selected file path; setting it makes the selection controlled."],
  ["onSelect", "(path: string) => void", "-", "Called with the file's path on a click, Enter or Space on a file, also when it is already selected and when controlled. Folders open or close instead."],
  ["defaultExpanded", "string[]", "all folders", "Folder paths open at first; a non-array reads as none and blank or unknown paths drop out. Read once at mount, so a folder that only appears in a later files starts closed."],
  ["aria-label", "string", "\"Changed files\"", "Accessible name of the tree; a blank value falls back to the default."],
  ["class", "string", "-", "Extra class names on the root list; no other attributes are passed through."],
];

export default function FileTreePage() {
  const [sel, setSel] = createSignal<string>();
  return (
    <PageShell title="File Tree" section="AI Elements" description="Shows the files an agent changed as a folder tree, with status badges for added, modified and deleted files.">
      <Example align="stretch" class="ftp__row" code={`const files: FileChange[] = [
  { path: "src/components/Button.tsx", status: "modified" },
  { path: "src/components/Button.css", status: "modified" },
  { path: "src/components/IconButton.tsx", status: "added" },
  { path: "src/components/LegacyButton.tsx", status: "deleted" },
  { path: "src/hooks/useHotkey.ts", status: "added" },
  { path: "src/index.ts", status: "modified" },
  { path: "tests/button.test.tsx", status: "added" },
  { path: "package.json", status: "modified" },
];
const [sel, setSel] = createSignal<string>();

<FileTree files={files} onSelect={setSel} />
<p>Selected: {sel() ?? "none"}</p>`}>
        <FileTree files={files} onSelect={setSel} />
        <p class="ftp__sel">Selected: {sel() ?? "none"}</p>
      </Example>

      <Section title="Usage">
        <Code code={`import { createSignal } from "solid-js";
import { FileTree } from "@neaguio/design-system";

const [selected, setSelected] = createSignal("src/index.ts");

<FileTree
  files={[
    { path: "src/index.ts", status: "modified" },
    { path: "tests/button.test.tsx", status: "added" },
  ]}
  selected={selected()}
  onSelect={setSelected}
/>`} />
      </Section>

      <Section title="Collapsed by default" description={<>Use <code>defaultExpanded</code> to choose which folders start open.</>}>
        <Example align="stretch" class="ftp__row" code={`<FileTree files={files} defaultExpanded={["src"]} aria-label="Changes (collapsed)" />`}>
          <FileTree files={files} defaultExpanded={["src"]} aria-label="Changes (collapsed)" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Pass flat slash-separated paths; folders are built and sorted automatically.", "Use it to summarise an agent's edits next to a diff or code view."]}
          dont={["Use it for browsing very large file systems; it renders every visible row."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Uses the ARIA tree pattern: <code>treeitem</code> rows with <code>aria-level</code>, <code>aria-setsize</code> and <code>aria-posinset</code>; folders have <code>aria-expanded</code>, files <code>aria-selected</code>.</li>
          <li>One tab stop: the last focused row (before that, the selected file, else the first row). Up/Down move between visible rows, Right opens a folder or moves into it, Left closes it or goes to the parent folder, Home/End jump to the first/last visible row; Left and Right swap in right-to-left layouts. Arrow keys only move focus: Enter or Space selects a file or opens or closes a folder, as a click does.</li>
          <li>Status is conveyed by a letter (A, M, D) and the status name as the badge's label, not colour alone; deleted files are also struck through.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
