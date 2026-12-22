import { For, createSignal } from "solid-js";
import { Badge, Button, Card, Progress, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, Text } from "../../../../../packages/core/src/index";
import { Icon, type IconName } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Floating inset sidebar", category: "Sidebar", description: "Inset layout: the content area is a rounded card floating beside the sidebar.", height: 520 };

const nav: [string, IconName][] = [["Overview", "layout-dashboard"], ["Reports", "chart-line"], ["Customers", "users"], ["Invoices", "receipt"]];

export default function Side05() {
  const [active, setActive] = createSignal("Overview");
  return (
    <SidebarProvider shortcut={false} style={{ height: "100%", background: "var(--ds-bg-alt)", padding: "var(--ds-space-2)", "box-sizing": "border-box", gap: "var(--ds-space-2)" }}>
      <Sidebar style={{ background: "var(--ds-bg-alt)", "border-inline-end": 0 }}>
        <SidebarHeader><Text weight="semibold">Lumen</Text></SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <For each={nav}>{(it) => (
                <SidebarMenuItem><SidebarMenuButton icon={<Icon name={it[1]} size="sm" />} isActive={active() === it[0]} onClick={() => setActive(it[0])}>{it[0]}</SidebarMenuButton></SidebarMenuItem>
              )}</For>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset style={{ "border-radius": "var(--ds-radius-lg)", border: "1px solid var(--ds-border)", background: "var(--ds-surface)" }}>
        <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-2)", padding: "var(--ds-space-3)", "border-bottom": "1px solid var(--ds-border)" }}>
          <SidebarTrigger />
          <Text weight="semibold">{active()}</Text>
          <Badge tone="success">Live</Badge>
        </div>
        <div style={{ padding: "var(--ds-space-4)", display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(180px, 1fr))", gap: "var(--ds-space-3)" }}>
          <Card title="Revenue"><Text size="xl" weight="semibold">$48,200</Text><Progress value={72} aria-label="Goal progress" /></Card>
          <Card title="Active users"><Text size="xl" weight="semibold">3,412</Text><Progress value={45} aria-label="Growth" /></Card>
          <Card title="Next steps"><Button size="sm" variant="secondary">Export report</Button></Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
