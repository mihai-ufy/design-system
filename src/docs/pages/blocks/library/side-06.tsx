import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Badge, Collapse, Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, Text } from "../../../../../packages/core/src/index";
import { For, createSignal } from "solid-js";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Sidebar with nested sections", category: "Sidebar", description: "Collapsible sections and an accordion of sub-links inside the sidebar.", height: 600 };

const sections: Record<string, string[]> = {
  Components: ["Button", "Card", "Dialog", "Tabs"],
  Guides: ["Theming", "Accessibility", "Forms"],
  Tokens: ["Colors", "Spacing", "Typography"],
};

export default function Side06() {
  const [active, setActive] = createSignal("Button");
  const link = (name: string) => (
    <SidebarMenuItem><SidebarMenuButton isActive={active() === name} onClick={() => setActive(name)} style={{ "padding-inline-start": "var(--ds-space-4)" }}>{name}</SidebarMenuButton></SidebarMenuItem>
  );
  return (
    <SidebarProvider shortcut={false} style={{ height: "100%" }}>
      <Sidebar collapsible="none">
        <SidebarHeader><Text weight="semibold">Docs</Text></SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Library</SidebarGroupLabel>
            <Collapse title="Components" defaultOpen size="sm"><SidebarMenu>{link("Button")}{link("Card")}{link("Dialog")}{link("Tabs")}</SidebarMenu></Collapse>
            <Collapse title={<>Guides <Badge size="sm">3</Badge></>} size="sm"><SidebarMenu>{link("Theming")}{link("Accessibility")}{link("Forms")}</SidebarMenu></Collapse>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Foundations</SidebarGroupLabel>
            <Accordion type="single" collapsible defaultValue={["Tokens"]}>
              <AccordionItem value="Tokens">
                <AccordionTrigger>Tokens</AccordionTrigger>
                <AccordionContent><SidebarMenu><For each={sections.Tokens}>{(n) => link(n)}</For></SidebarMenu></AccordionContent>
              </AccordionItem>
              <AccordionItem value="Icons">
                <AccordionTrigger>Icons</AccordionTrigger>
                <AccordionContent><SidebarMenu>{link("Outline")}{link("Solid")}</SidebarMenu></AccordionContent>
              </AccordionItem>
            </Accordion>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div style={{ padding: "var(--ds-space-6)" }}><Text size="lg" weight="semibold">{active()}</Text><Text color="muted">Selected from a nested section.</Text></div>
      </SidebarInset>
    </SidebarProvider>
  );
}
