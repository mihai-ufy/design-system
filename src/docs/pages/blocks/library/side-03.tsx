import { For, createSignal } from "solid-js";
import { Avatar, Menu, Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, Text } from "../../../../index";
import type { BlockMeta } from "../registry";
const Ic = (p: { d: string; s?: number }) => (
  <svg viewBox="0 0 24 24" width={p.s ?? 16} height={p.s ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={p.d} /></svg>
);

export const meta: BlockMeta = { title: "Sidebar with user footer menu", category: "Sidebar", description: "Navigation sidebar whose footer opens an account dropdown menu.", height: 480 };

const nav = [["Home", "M3 12 12 3l9 9M5 10v10h14V10"], ["Documents", "M6 2h9l5 5v15H6zM14 2v6h6"], ["Analytics", "M3 3v18h18M7 15l4-4 3 3 5-6"], ["Support", "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"]];

export default function Side03() {
  const [active, setActive] = createSignal("Home");
  const [last, setLast] = createSignal("");
  return (
    <SidebarProvider shortcut={false} style={{ height: "100%" }}>
      <Sidebar collapsible="none">
        <SidebarHeader><Text weight="semibold">Studio</Text></SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigate</SidebarGroupLabel>
            <SidebarMenu>
              <For each={nav}>{(it) => (
                <SidebarMenuItem><SidebarMenuButton icon={<Ic d={it[1]} />} isActive={active() === it[0]} onClick={() => setActive(it[0])}>{it[0]}</SidebarMenuButton></SidebarMenuItem>
              )}</For>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <Menu
            placement="top-start"
            aria-label="Account menu"
            triggerClass="ds-sidebar__button"
            trigger={
              <>
                <Avatar name="Maya Chen" size="sm" />
                <span style={{ display: "grid", "text-align": "left", "min-width": 0 }}>
                  <span style={{ "font-weight": 600, color: "var(--ds-text)" }}>Maya Chen</span>
                  <span style={{ "font-size": "var(--ds-text-xs)", color: "var(--ds-text-muted)" }}>maya@studio.dev</span>
                </span>
              </>
            }
            items={[
              { label: "Profile", onSelect: () => setLast("Profile") },
              { label: "Billing", onSelect: () => setLast("Billing") },
              { type: "separator" },
              { label: "Sign out", danger: true, onSelect: () => setLast("Sign out") },
            ]}
          />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div style={{ padding: "var(--ds-space-6)", display: "grid", gap: "var(--ds-space-2)" }}>
          <Text size="lg" weight="semibold">{active()}</Text>
          <Text color="muted">{last() ? `Last menu action: ${last()}` : "Open the account menu in the footer."}</Text>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
