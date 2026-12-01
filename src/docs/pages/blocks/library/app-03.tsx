import { For, Show, createSignal } from "solid-js";
import { Avatar, Badge, Button, ResizableHandle, ResizablePanel, ResizablePanelGroup, Separator, Text } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Inbox with three resizable panes", category: "Application", description: "Mail layout: folders, message list and reading pane separated by draggable handles.", height: 560 };

const folders = [["Inbox", 12], ["Drafts", 2], ["Sent", 0], ["Archive", 0], ["Trash", 0]] as const;
const mails = [
  { id: 1, from: "Ana Torres", subject: "Q3 roadmap review", time: "9:41", body: "Hi team, I've attached the latest roadmap. Please leave comments before Friday so we can finalize priorities for the next quarter.", unread: true },
  { id: 2, from: "Billing", subject: "Your invoice is ready", time: "8:15", body: "Invoice #2041 for March is now available. The amount will be charged to your card on file in 3 days.", unread: true },
  { id: 3, from: "Leo Park", subject: "Lunch on Thursday?", time: "Yesterday", body: "A few of us are heading to the new ramen place. Want to join? We're leaving around 12:30.", unread: false },
  { id: 4, from: "Design Weekly", subject: "Ten tips for better tokens", time: "Mon", body: "This week we look at naming, scales and how to keep your color system accessible as it grows.", unread: false },
];

export default function App03() {
  const [folder, setFolder] = createSignal("Inbox");
  const [sel, setSel] = createSignal(1);
  const mail = () => mails.find((m) => m.id === sel());
  let reader: HTMLDivElement | undefined;
  // On a narrow screen the reading pane sits off to the side: bring it into view when a message is opened.
  const open = (id: number) => { setSel(id); reader?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" }); };
  const pane = { height: "100%", overflow: "auto", "box-sizing": "border-box" } as const;
  return (
    // Each pane keeps a usable minimum width; on a narrow screen the panes scroll sideways instead of squishing.
    <div style={{ height: "100%", background: "var(--ds-surface)", "overflow-x": "auto", "scroll-snap-type": "x proximity" }}>
      <ResizablePanelGroup direction="horizontal" style={{ height: "100%" }}>
        <ResizablePanel defaultSize={20} minSize={14} style={{ "min-width": "120px", "scroll-snap-align": "start" }}>
          <div style={{ ...pane, padding: "var(--ds-space-2)", display: "grid", gap: "var(--ds-space-1)", "align-content": "start" }}>
            <For each={folders}>{(f) => (
              <Button variant={folder() === f[0] ? "secondary" : "ghost"} size="sm" onClick={() => setFolder(f[0])} style={{ "justify-content": "space-between" }}>
                {f[0]}{f[1] > 0 && <Badge size="sm">{f[1]}</Badge>}
              </Button>
            )}</For>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={34} minSize={20} style={{ "min-width": "220px", "scroll-snap-align": "start" }}>
          <div style={pane}>
            <div style={{ padding: "var(--ds-space-3)" }}><Text weight="semibold">{folder()}</Text></div>
            <Separator />
            <For each={mails}>{(m) => (
              <button type="button" aria-pressed={sel() === m.id ? "true" : "false"} onClick={() => open(m.id)}
                style={{ display: "grid", gap: "var(--ds-space-1)", width: "100%", "text-align": "left", padding: "var(--ds-space-3)", border: 0, "border-bottom": "1px solid var(--ds-border)", background: sel() === m.id ? "var(--ds-primary-soft)" : "transparent", color: "var(--ds-text)", font: "inherit", cursor: "pointer" }}>
                <span style={{ display: "flex", "justify-content": "space-between", gap: "var(--ds-space-2)" }}>
                  <span style={{ "font-weight": m.unread ? 700 : 500 }}>{m.from}</span>
                  <span style={{ color: "var(--ds-text-muted)", "font-size": "var(--ds-text-xs)" }}>{m.time}</span>
                </span>
                <span style={{ "font-size": "var(--ds-text-sm)" }}>{m.subject}</span>
                <span style={{ "font-size": "var(--ds-text-xs)", color: "var(--ds-text-muted)", overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }}>{m.body}</span>
              </button>
            )}</For>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={46} minSize={25} style={{ "min-width": "280px", "scroll-snap-align": "start" }}>
          <div ref={reader} style={{ ...pane, padding: "var(--ds-space-4)", display: "grid", gap: "var(--ds-space-3)", "align-content": "start" }}>
            <Show when={mail()}>{(m) => (
              <>
                <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "var(--ds-space-3)" }}>
                  <Avatar name={m().from} />
                  <div style={{ display: "grid" }}><Text weight="semibold">{m().from}</Text><Text size="sm" color="muted">{m().subject}</Text></div>
                  <div style={{ "margin-inline-start": "auto", display: "flex", gap: "var(--ds-space-2)" }}><Button size="sm" variant="secondary">Reply</Button><Button size="sm" variant="ghost">Archive</Button></div>
                </div>
                <Separator />
                <Text>{m().body}</Text>
              </>
            )}</Show>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
