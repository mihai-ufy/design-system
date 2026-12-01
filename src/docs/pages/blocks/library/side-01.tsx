import { For, createSignal } from "solid-js";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, Text } from "../../../../index";
import type { BlockMeta } from "../registry";
const Ic = (p: { d: string }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={p.d} /></svg>
);

export const meta: BlockMeta = { title: "Sidebar with groups", category: "Sidebar", description: "Basic sidebar with labelled navigation groups, active state and a toggle trigger.", height: 480 };

const groups = [
  { label: "Platform", items: [["Overview", "M3 12 12 3l9 9M5 10v10h14V10"], ["Projects", "M3 7h18v13H3zM3 7l2-3h6l2 3"], ["Deployments", "M12 2v14M5 9l7-7 7 7M4 21h16"]] },
  { label: "Workspace", items: [["Team", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8"], ["Billing", "M2 6h20v12H2zM2 10h20"], ["Settings", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19 12l2 1-2 4-2-1-2 1v2h-4v-2l-2-1-2 1-2-4 2-1-0-2-2-1 2-4 2 1 2-1V3h4v2l2 1 2-1 2 4-2 1z"]] },
];

export default function Side01() {
  const [active, setActive] = createSignal("Overview");
  return (
    <SidebarProvider shortcut={false} style={{ height: "100%" }}>
      <Sidebar collapsible="offcanvas">
        <SidebarHeader><Text weight="semibold">Acme Inc.</Text></SidebarHeader>
        <SidebarContent>
          <For each={groups}>{(g) => (
            <SidebarGroup>
              <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
              <SidebarMenu>
                <For each={g.items}>{(it) => (
                  <SidebarMenuItem>
                    <SidebarMenuButton icon={<Ic d={it[1]} />} isActive={active() === it[0]} onClick={() => setActive(it[0])}>{it[0]}</SidebarMenuButton>
                  </SidebarMenuItem>
                )}</For>
              </SidebarMenu>
            </SidebarGroup>
          )}</For>
        </SidebarContent>
        <SidebarFooter><Text size="xs" color="muted">v2.4.0</Text></SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-2)", padding: "var(--ds-space-3)", "border-bottom": "1px solid var(--ds-border)" }}>
          <SidebarTrigger />
          <Text weight="semibold">{active()}</Text>
        </div>
        <div style={{ padding: "var(--ds-space-6)", color: "var(--ds-text-muted)" }}>Content for {active()} goes here.</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
