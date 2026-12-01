import { For, createSignal } from "solid-js";
import { Icon, Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, Text, type IconName } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Sidebar with groups", category: "Sidebar", description: "Basic sidebar with labelled navigation groups, active state and a toggle trigger.", height: 480 };

const groups: { label: string; items: [string, IconName][] }[] = [
  { label: "Platform", items: [["Overview", "house"], ["Projects", "folder"], ["Deployments", "upload"]] },
  { label: "Workspace", items: [["Team", "users"], ["Billing", "credit-card"], ["Settings", "settings"]] },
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
                    <SidebarMenuButton icon={<Icon name={it[1]} size="sm" />} isActive={active() === it[0]} onClick={() => setActive(it[0])}>{it[0]}</SidebarMenuButton>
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
