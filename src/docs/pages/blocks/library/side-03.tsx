import { For, createSignal } from "solid-js";
import { Avatar, Menu, Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, Text } from "../../../../../packages/core/src/index";
import { Icon, type IconName } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Sidebar with user footer menu", category: "Sidebar", description: "Navigation sidebar whose footer opens an account dropdown menu.", height: 480 };

const nav: [string, IconName][] = [["Home", "house"], ["Documents", "file-text"], ["Analytics", "chart-line"], ["Support", "circle-help"]];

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
                <SidebarMenuItem><SidebarMenuButton icon={<Icon name={it[1]} size="sm" />} isActive={active() === it[0]} onClick={() => setActive(it[0])}>{it[0]}</SidebarMenuButton></SidebarMenuItem>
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
                  <Text as="span" size="xs" color="muted">maya@studio.dev</Text>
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
