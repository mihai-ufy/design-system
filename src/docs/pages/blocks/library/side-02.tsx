import { For, createSignal } from "solid-js";
import { Badge, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarSeparator, SidebarTrigger, Text } from "../../../../index";
import type { BlockMeta } from "../registry";
const Ic = (p: { d: string; s?: number }) => (
  <svg viewBox="0 0 24 24" width={p.s ?? 16} height={p.s ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={p.d} /></svg>
);

export const meta: BlockMeta = { title: "Collapsible icon rail", category: "Sidebar", description: "Sidebar that shrinks to an icon rail; toggle with the trigger or Ctrl/Cmd+B.", height: 480 };

const items = [
  ["Dashboard", "M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z"],
  ["Inbox", "M22 12h-6l-2 3h-4l-2-3H2M5 5h14l3 7v7H2v-7z"],
  ["Calendar", "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4"],
  ["Search", "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.3-4.3"],
  ["Settings", "M4 6h16M4 12h16M4 18h16"],
];

export default function Side02() {
  const [active, setActive] = createSignal("Dashboard");
  return (
    <SidebarProvider style={{ height: "100%" }}>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenuButton icon={<Ic d="M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5" s={18} />}>
            <Text weight="semibold">Northwind</Text>
          </SidebarMenuButton>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <For each={items}>{(it) => (
                <SidebarMenuItem>
                  <SidebarMenuButton aria-label={it[0]} title={it[0]} icon={<Ic d={it[1]} />} isActive={active() === it[0]} onClick={() => setActive(it[0])}>{it[0]}</SidebarMenuButton>
                </SidebarMenuItem>
              )}</For>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-2)", padding: "var(--ds-space-3)", "border-bottom": "1px solid var(--ds-border)" }}>
          <SidebarTrigger />
          <Text weight="semibold">{active()}</Text>
          <Badge tone="neutral" mono>Ctrl+B</Badge>
        </div>
        <div style={{ padding: "var(--ds-space-6)", color: "var(--ds-text-muted)" }}>Collapse the rail to give content more room.</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
