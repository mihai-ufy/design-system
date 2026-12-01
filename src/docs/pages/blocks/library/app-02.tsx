import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, Card, Sidebar, SidebarContent, SidebarGroup, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, Text } from "../../../../index";
import { For } from "solid-js";
import type { BlockMeta } from "../registry";
const Ic = (p: { d: string; s?: number }) => (
  <svg viewBox="0 0 24 24" width={p.s ?? 16} height={p.s ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={p.d} /></svg>
);

export const meta: BlockMeta = { title: "App shell with breadcrumb header", category: "Application", description: "Sidebar plus a sticky header carrying a trigger, breadcrumb and page actions.", height: 560 };

const rows = [["Homepage wireframes", "Ana", "Mar 4"], ["Design tokens audit", "Leo", "Mar 9"], ["Usability testing", "Priya", "Mar 15"]];

export default function App02() {
  return (
    <SidebarProvider shortcut={false} style={{ height: "100%" }}>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem><SidebarMenuButton icon={<Ic d="M3 12 12 3l9 9M5 10v10h14V10" />}>Home</SidebarMenuButton></SidebarMenuItem>
              <SidebarMenuItem><SidebarMenuButton isActive icon={<Ic d="M3 7h18v13H3zM3 7l2-3h6l2 3" />}>Projects</SidebarMenuButton></SidebarMenuItem>
              <SidebarMenuItem><SidebarMenuButton icon={<Ic d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8" />}>Members</SidebarMenuButton></SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-3)", padding: "var(--ds-space-3) var(--ds-space-4)", "border-bottom": "1px solid var(--ds-border)", "flex-wrap": "wrap" }}>
          <SidebarTrigger />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="#/blocks">Workspace</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbLink href="#/blocks">Projects</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Website redesign</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <Button size="sm" style={{ "margin-inline-start": "auto" }}>New task</Button>
        </header>
        <div style={{ padding: "var(--ds-space-4)", display: "grid", gap: "var(--ds-space-3)" }}>
          <Text size="lg" weight="semibold">Website redesign</Text>
          <Card padding="none">
            <Table caption="Open tasks" size="sm">
              <TableHead><TableRow><TableHeaderCell>Task</TableHeaderCell><TableHeaderCell>Owner</TableHeaderCell><TableHeaderCell align="end">Due</TableHeaderCell></TableRow></TableHead>
              <TableBody>
                <For each={rows}>{(r) => <TableRow><TableCell>{r[0]}</TableCell><TableCell>{r[1]}</TableCell><TableCell align="end">{r[2]}</TableCell></TableRow>}</For>
              </TableBody>
            </Table>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
