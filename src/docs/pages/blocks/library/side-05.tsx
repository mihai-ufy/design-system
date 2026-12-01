import { For, createSignal } from "solid-js";
import { Badge, Button, Card, Progress, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, Text } from "../../../../index";
import type { BlockMeta } from "../registry";
const Ic = (p: { d: string; s?: number }) => (
  <svg viewBox="0 0 24 24" width={p.s ?? 16} height={p.s ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={p.d} /></svg>
);

export const meta: BlockMeta = { title: "Floating inset sidebar", category: "Sidebar", description: "Inset layout: the content area is a rounded card floating beside the sidebar.", height: 520 };

const nav = [["Overview", "M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z"], ["Reports", "M3 3v18h18M7 15l4-4 3 3 5-6"], ["Customers", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8"], ["Invoices", "M6 2h12v20l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"]];

export default function Side05() {
  const [active, setActive] = createSignal("Overview");
  return (
    <SidebarProvider style={{ height: "100%", background: "var(--ds-bg-alt)", padding: "var(--ds-space-2)", "box-sizing": "border-box", gap: "var(--ds-space-2)" }}>
      <Sidebar style={{ background: "var(--ds-bg-alt)", "border-inline-end": 0 }}>
        <SidebarHeader><Text weight="semibold">Lumen</Text></SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <For each={nav}>{(it) => (
                <SidebarMenuItem><SidebarMenuButton icon={<Ic d={it[1]} />} isActive={active() === it[0]} onClick={() => setActive(it[0])}>{it[0]}</SidebarMenuButton></SidebarMenuItem>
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
