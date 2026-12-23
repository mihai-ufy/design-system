import { For, Show, createMemo, createSignal } from "solid-js";
import {
  Badge, Button, Card, FileTree, QueueItem, SidebarProvider, SidebarTrigger, Stack, StackTrace, Terminal,
  Text, Toaster, buildFileTree, createCopy, parseAnsi, parseStackTrace, toast, useSidebar,
  type FileChange, type QueueItemData,
} from "../../../../../packages/core/src/index";
import {
  DEFAULT_ICON_LIBRARY, ICON_LIBRARIES, ICON_NAMES, Icon, lucide, resolveIcon, type IconName,
} from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Diagnostics console", category: "AI", description: "Triage after a failed deploy: a follow-up queue, the raw terminal log and stack trace parsed down to what matters, the changed files as a tree, and the icon set the report is drawn with.", height: 1560 };

const STACK = [
  "TypeError: Cannot read properties of undefined (reading 'version')",
  "    at readBuildManifest (src/deploy/manifest.ts:64:18)",
  "    at publish (src/deploy/publish.ts:31:9)",
  "    at runJob (node_modules/runner/dist/job.js:210:7)",
].join("\n");

const LOG = "\u001b[32m✓\u001b[0m build 6.0.1 finished in 41s\n\u001b[33m!\u001b[0m manifest cache is stale\n\u001b[31m✗\u001b[0m publish failed: manifest.version is undefined\n\u001b[2m  hint: redeploy after clearing the manifest cache\u001b[0m";

const FILES: FileChange[] = [
  { path: "src/deploy/manifest.ts", status: "modified" },
  { path: "src/deploy/publish.ts", status: "modified" },
  { path: "src/deploy/manifest.test.ts", status: "added" },
  { path: "config/deploy.json", status: "deleted" },
];

const INITIAL_QUEUE: QueueItemData[] = [
  { id: "clear-cache", title: "Clear the manifest cache", description: "Stale entry from build 6.0.0 is being served.", attachments: [{ name: "manifest-cache.log" }] },
  { id: "guard-version", title: "Guard manifest.version", description: "Fail the build instead of publishing undefined." },
  { id: "redeploy", title: "Redeploy 6.0.1", completed: true },
];

const PICKABLE: IconName[] = ["check", "star", "terminal", "x"];

/** Reads the nearest SidebarProvider, so the header names the state the trigger actually set. */
function SidebarState() {
  const sidebar = useSidebar();
  return (
    <Text size="sm" color="muted">
      Sidebar {sidebar.open() ? "open" : "closed"} — useSidebar reads the provider above, not a local flag.
    </Text>
  );
}

export default function Ai08() {
  const [queue, setQueue] = createSignal<QueueItemData[]>(INITIAL_QUEUE);
  const [selected, setSelected] = createSignal("src/deploy/manifest.ts");
  const [iconName, setIconName] = createSignal<IconName>("check");
  const [output, setOutput] = createSignal(LOG);
  const [notice, setNotice] = createSignal("");
  const [copied, copy, failed] = createCopy();

  const parsed = createMemo(() => parseStackTrace(STACK));
  const spans = createMemo(() => parseAnsi(output()));
  const tree = createMemo(() => buildFileTree(FILES));
  const folderCount = createMemo(() => tree().reduce((n, node) => n + (node.folder ? 1 : 0), 0));
  const resolved = createMemo(() => resolveIcon(lucide, iconName()));
  const report = () => `Diagnostics: ${parsed().type} — ${parsed().message} (${parsed().frames.length} frames, ${parsed().frames.filter((f) => f.internal).length} internal). ${queue().filter((i) => !i.completed).length} follow-ups open.`;

  const toggleQueue = (id: string, completed: boolean) =>
    setQueue((all) => all.map((item) => (item.id === id ? { ...item, completed } : item)));
  const removeQueue = (id: string) => {
    setQueue((all) => all.filter((item) => item.id !== id));
    setNotice(`Removed follow-up: ${id}`);
  };

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Toaster />
      <SidebarProvider shortcut={false} style={{ "min-width": 0, "box-sizing": "border-box" }}>
        <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box" }}>
          <Stack direction="row" justify="between" align="start" wrap style={{ "min-width": 0 }}>
            <div style={{ "min-width": 0 }}>
              <Text weight="semibold" as="h3">Diagnostics console</Text>
              <Text size="sm" color="muted">Build 6.0.1 failed at publish. The log, the stack and the files say why; the queue is what happens next.</Text>
            </div>
            <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
              <SidebarTrigger />
              <Badge tone="danger">Failed</Badge>
            </Stack>
          </Stack>
          <SidebarState />
        </Stack>
      </SidebarProvider>

      <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box" }}>
        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Follow-ups</Text>
          <Card>
            <ul style={{ margin: 0, padding: 0, "list-style": "none", "box-sizing": "border-box" }}>
              <For each={queue()}>{(item) => <QueueItem item={item} onToggle={toggleQueue} onRemove={removeQueue} />}</For>
            </ul>
            <Text size="sm" color="muted">Standalone <code>QueueItem</code> rows — the same row <code>Queue</code> and <code>QueueSection</code> draw, here in a plain list.</Text>
          </Card>
        </Stack>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Terminal log</Text>
          <Terminal title="Deploy log" command="ds deploy 6.0.1" output={output()} onClear={() => { setOutput(""); setNotice("Deploy log cleared."); }} />
          <Card>
            <Stack gap={2} style={{ "min-width": 0 }}>
              <Text size="sm">parseAnsi split the log into <strong>{spans().length} spans</strong> (bold, dim and colour classes from the SGR codes):</Text>
              <p dir="ltr" style={{ margin: 0, "white-space": "pre-wrap", "word-break": "break-word", "font-family": "var(--ds-font-mono, monospace)", "font-size": "var(--ds-text-sm)", "line-height": 1.6, "min-width": 0 }}>
                <For each={spans()}>{(span) => <span class={span.cls || undefined}>{span.text}</span>}</For>
              </p>
            </Stack>
          </Card>
        </Stack>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Stack trace</Text>
          <Card>
            <Stack gap={2} style={{ "min-width": 0 }}>
              <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
                <Badge tone="danger" mono>{parsed().type}</Badge>
                <Text size="sm">{parsed().message}</Text>
              </Stack>
              <Text size="sm" color="muted">parseStackTrace: {parsed().frames.length} frames, first located at {parsed().frames.find((f) => f.file)?.file ?? "—"}:{parsed().frames.find((f) => f.file)?.line ?? "—"}.</Text>
            </Stack>
          </Card>
          <StackTrace trace={STACK} onFrameClick={(frame) => setNotice(`Frame: ${frame.fn ?? frame.raw}`)} />
        </Stack>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Changed files</Text>
          <Card>
            <Stack gap={2} style={{ "min-width": 0 }}>
              <Text size="sm">buildFileTree built <strong>{tree().length} top-level nodes</strong> ({folderCount()} folders) from {FILES.length} flat paths:</Text>
              <FileTree files={FILES} selected={selected()} onSelect={setSelected} />
              <Text size="sm" color="muted">Selected: {selected()}</Text>
            </Stack>
          </Card>
        </Stack>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Icon set</Text>
          <Card>
            <Stack gap={3} style={{ "min-width": 0 }}>
              <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
                <For each={PICKABLE}>{(name) => (
                  <Button variant={iconName() === name ? "primary" : "secondary"} aria-pressed={iconName() === name ? "true" : "false"} onClick={() => setIconName(name)}>
                    <Icon name={name} size="sm" /> {name}
                  </Button>
                )}</For>
              </Stack>
              <Text size="sm">resolveIcon(lucide, “{iconName()}”) resolved in <strong>{resolved().set.name}</strong> ({resolved().set.id}), with {resolved().def ? "a glyph definition" : "no glyph"}; the default library is <strong>{DEFAULT_ICON_LIBRARY}</strong> of {ICON_LIBRARIES.length} registered ({ICON_LIBRARIES.map((l) => `${l.name} ${l.license}`).join(", ")}). {ICON_NAMES.length} semantic names are available.</Text>
            </Stack>
          </Card>
        </Stack>

        <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
          <Button onClick={() => copy(report())}>{copied() ? "Copied" : failed() ? "Copy failed" : "Copy report"}</Button>
          <Button variant="secondary" onClick={() => { toast.success("Diagnostics report filed."); setNotice("Diagnostics report filed."); }}>File report</Button>
          <Show when={copied() || failed()}>
            <Text size="sm" color="muted">{copied() ? "Report copied to the clipboard." : "Copy failed — the clipboard refused the write."}</Text>
          </Show>
          <Show when={notice()}>{(n) => <p role="status" style={{ margin: 0, color: "var(--ds-text)" }}>{n()}</p>}</Show>
        </Stack>
      </Stack>
    </div>
  );
}
