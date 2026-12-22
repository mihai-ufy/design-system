import { For, createSignal } from "solid-js";
import { Select, Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, Text, TextField } from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Sidebar with search and switcher", category: "Sidebar", description: "Workspace switcher in the header and a live-filtered navigation list.", height: 480 };

const all = [
  { g: "Documents", n: ["Getting started", "Guides", "API reference", "Changelog"] },
  { g: "Resources", n: ["Templates", "Community", "Status page", "Roadmap"] },
];

export default function Side04() {
  const [q, setQ] = createSignal("");
  const [ws, setWs] = createSignal("personal");
  const [active, setActive] = createSignal("Getting started");
  const filtered = () => all.map((x) => ({ g: x.g, n: x.n.filter((i) => i.toLowerCase().includes(q().toLowerCase())) })).filter((x) => x.n.length);
  return (
    <SidebarProvider shortcut={false} style={{ height: "100%" }}>
      <Sidebar collapsible="none">
        <SidebarHeader>
          <Select aria-label="Workspace" size="sm" value={ws()} onChange={(v) => v && setWs(v)} options={[{ value: "personal", label: "Personal" }, { value: "acme", label: "Acme Inc." }, { value: "lab", label: "Design Lab" }]} />
          <TextField label="Search" type="search" size="sm" placeholder="Search docs..." value={q()} onInput={(e) => { setQ(e.currentTarget.value); }} />
        </SidebarHeader>
        <SidebarContent>
          <For each={filtered()} fallback={<Text color="muted" size="sm" style={{ padding: "var(--ds-space-3)" }}>No results.</Text>}>{(grp) => (
            <SidebarGroup>
              <SidebarGroupLabel>{grp.g}</SidebarGroupLabel>
              <SidebarMenu>
                <For each={grp.n}>{(i) => (
                  <SidebarMenuItem><SidebarMenuButton icon={<Icon name="file" size="sm" />} isActive={active() === i} onClick={() => setActive(i)}>{i}</SidebarMenuButton></SidebarMenuItem>
                )}</For>
              </SidebarMenu>
            </SidebarGroup>
          )}</For>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div style={{ padding: "var(--ds-space-6)", display: "grid", gap: "var(--ds-space-2)" }}>
          <Text size="lg" weight="semibold">{active()}</Text>
          <Text color="muted">Workspace: {ws()}</Text>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
