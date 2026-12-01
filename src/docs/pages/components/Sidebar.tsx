import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import {
  SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel,
  SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarTrigger, SidebarInset, SidebarSeparator,
} from "../../../components/Sidebar";
import "./Sidebar.css";

const props = [
  ["SidebarProvider open / defaultOpen", "boolean", "true", "Controlled / initial open state."],
  ["SidebarProvider onOpenChange", "(open: boolean) => void", "-", "Called when the sidebar is toggled."],
  ["SidebarProvider shortcut", "boolean", "true", "Ctrl/Cmd+B toggles the sidebar. Set false to disable."],
  ["Sidebar side", '"left" | "right"', '"left"', "Which edge the sidebar sits on."],
  ["Sidebar collapsible", '"offcanvas" | "icon" | "none"', '"offcanvas"', "Collapse to nothing, to an icon rail, or never."],
  ["Sidebar aria-label", "string", '"Sidebar"', "Accessible name of the nav landmark."],
  ["SidebarMenuButton isActive", "boolean", "false", "Marks the current page: aria-current=\"page\" and active style."],
  ["SidebarMenuButton icon", "JSX.Element", "-", "Leading icon, kept visible in icon mode."],
  ["SidebarMenuButton href", "string", "-", "Renders an anchor instead of a button."],
  ["useSidebar()", "{ open, setOpen, toggle }", "-", "Read or change state from any descendant of the provider."],
];

const Dot = () => <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="4" /></svg>;

function Demo(p: { collapsible?: "offcanvas" | "icon"; side?: "left" | "right" }) {
  const side = p.side ?? "left";
  return (
    <div class="sbd__box">
      <SidebarProvider>
        <Sidebar collapsible={p.collapsible} side={side} aria-label="Example sidebar">
          <SidebarHeader><strong>Acme</strong></SidebarHeader>
          <SidebarSeparator />
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Platform</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem><SidebarMenuButton icon={<Dot />} isActive title="Dashboard">Dashboard</SidebarMenuButton></SidebarMenuItem>
                <SidebarMenuItem><SidebarMenuButton icon={<Dot />} title="Projects">Projects</SidebarMenuButton></SidebarMenuItem>
                <SidebarMenuItem><SidebarMenuButton icon={<Dot />} title="Settings">Settings</SidebarMenuButton></SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>Signed in</SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <div class="sbd__bar"><SidebarTrigger /><span>Dashboard</span></div>
          <div class="sbd__body">Press Ctrl/Cmd+B or use the trigger.</div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}

export default function SidebarPage() {
  return (
    <PageShell title="Sidebar" section="Components">
      <div class="sbd">
        <p>Sidebar is a collapsible side navigation panel with grouped menus, a trigger and a Ctrl/Cmd+B shortcut.</p>

        <h2>Off-canvas (default)</h2>
        <Demo />

        <h2>Icon rail</h2>
        <Demo collapsible="icon" />

        <h2>Right side</h2>
        <Demo side="right" />

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>
        <p>Parts: SidebarHeader, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarTrigger, SidebarInset, SidebarSeparator.</p>

        <h2>Usage</h2>
        <ul>
          <li>Do wrap the sidebar and page content in one SidebarProvider and put page content in SidebarInset.</li>
          <li>Do give icon-mode buttons a <code>title</code> or aria-label since labels are hidden.</li>
          <li>Don't use it for in-page tabs or a few links; use Tabs or a Menu.</li>
          <li>Don't render more than one primary Sidebar without distinct <code>aria-label</code>s.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders a <code>nav</code> landmark with an accessible name.</li>
          <li>The active item has <code>aria-current="page"</code>; the trigger has <code>aria-expanded</code>.</li>
          <li>A collapsed off-canvas sidebar is <code>inert</code>, so it leaves the tab order.</li>
          <li>Ctrl/Cmd+B toggles from anywhere; focus rings use the shared focus token.</li>
        </ul>
      </div>
    </PageShell>
  );
}
