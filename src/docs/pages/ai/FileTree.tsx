import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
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

const props: PropRow[] = [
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
    <PageShell title="File Tree" section="AI Elements" description="Shows the files an agent changed as a folder tree, with status badges for added, modified and deleted files.">
      <Example align="stretch" class="ftp__row" code={`<FileTree files={files} onSelect={setSel} />`}>
        <FileTree files={files} onSelect={setSel} />
        <p class="ftp__sel">Selected: {sel() ?? "none"}</p>
      </Example>

      <Section title="Usage">
        <Code code={`import { FileTree } from "@mihai-ufy/design-system";

<FileTree
  files={[
    { path: "src/index.ts", status: "modified" },
    { path: "tests/button.test.tsx", status: "added" },
  ]}
  onSelect={(path) => open(path)}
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
          <li>Uses the ARIA tree pattern with <code>aria-level</code>, <code>aria-expanded</code> and <code>aria-selected</code>.</li>
          <li>Single tab stop; arrow keys move, Right/Left expand and collapse, Home/End jump, Enter or Space activates.</li>
          <li>Status is conveyed by a letter and label, not colour alone.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
