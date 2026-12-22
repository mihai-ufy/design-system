import { For, createSignal } from "solid-js";
import { KeyboardInput, Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarSeparator, SidebarTrigger, Text } from "../../../../../packages/core/src/index";
import { Icon, type IconName } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Collapsible icon rail", category: "Sidebar", description: "Sidebar that shrinks to an icon rail; toggle with the trigger or Ctrl/Cmd+B.", height: 480 };

const items: [string, IconName][] = [
  ["Dashboard", "layout-dashboard"],
  ["Inbox", "inbox"],
  ["Calendar", "calendar"],
  ["Search", "search"],
  ["Settings", "settings"],
];

export default function Side02() {
  const [active, setActive] = createSignal("Dashboard");
  return (
    <SidebarProvider style={{ height: "100%" }}>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenuButton icon={<Icon name="layers" size={18} />}>
            <Text weight="semibold">Northwind</Text>
          </SidebarMenuButton>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <For each={items}>{(it) => (
                <SidebarMenuItem>
                  <SidebarMenuButton aria-label={it[0]} title={it[0]} icon={<Icon name={it[1]} size="sm" />} isActive={active() === it[0]} onClick={() => setActive(it[0])}>{it[0]}</SidebarMenuButton>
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
          <KeyboardInput keys={["Ctrl", "B"]} size="sm" />
        </div>
        <Text color="muted" style={{ padding: "var(--ds-space-6)" }}>Collapse the rail to give content more room.</Text>
      </SidebarInset>
    </SidebarProvider>
  );
}
