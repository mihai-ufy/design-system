import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import {
  SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel,
  SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarTrigger, SidebarInset, SidebarSeparator,
} from "../../../../packages/core/src/components/Sidebar";
import { KeyboardInput } from "../../../../packages/core/src/components/KeyboardInput";
import "./Sidebar.css";

const props: PropRow[] = [
  ["SidebarProvider open / defaultOpen", "boolean", "true", "Controlled / initial open state. A provider 640px wide or narrower closes the sidebar, and opens it again when it widens."],
  ["SidebarProvider onOpenChange", "(open: boolean) => void", "-", "Called with the new state whenever the sidebar opens or closes, including when the provider crosses 640px."],
  ["SidebarProvider shortcut", "boolean", "true", "Ctrl/Cmd+B toggles the sidebar. Set false to disable."],
  ["Sidebar side", '"left" | "right"', '"left"', "Which edge the sidebar sits on. An unknown value reads as \"left\"."],
  ["Sidebar collapsible", '"offcanvas" | "icon" | "none"', '"offcanvas"', "Collapse to nothing, to an icon rail, or never. An unknown value reads as \"offcanvas\"."],
  ["Sidebar aria-label", "string", '"Sidebar"', "Accessible name of the nav landmark. A blank name reads as the default."],
  ["SidebarMenuButton isActive", "boolean", "false", "Marks the current page: aria-current=\"page\" and active style. Only boolean `true` counts."],
  ["SidebarMenuButton icon", "JSX.Element", "-", "Leading icon, kept visible in icon mode."],
  ["SidebarMenuButton href", "string", "-", "Renders an anchor instead of a button."],
  ["SidebarTrigger children / aria-label", "JSX.Element / string", 'panel-left icon / "Toggle sidebar"', "Content and accessible name of the toggle button. An onClick that calls preventDefault() stops the toggle."],
  ["class / style (every part)", "string / JSX.CSSProperties | string", "-", "class is added to the part's own classes; style and other HTML attributes pass through to its root element."],
  ["useSidebar()", "{ open, setOpen, toggle }", "-", "Read or change state from any descendant of the provider."],
];

const Dot = () => <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="4" /></svg>;

function Demo(p: { collapsible?: "offcanvas" | "icon"; side?: "left" | "right"; defaultOpen?: boolean; long?: boolean }) {
  const side = p.side ?? "left";
  const items = p.long ? ["Supercalifragilisticexpialidocious", "Projects", "Settings"] : ["Dashboard", "Projects", "Settings"];
  const [active, setActive] = createSignal(items[0]);
  return (
    <div class="sbd__box">
      <SidebarProvider defaultOpen={p.defaultOpen}>
        <Sidebar collapsible={p.collapsible} side={side} aria-label="Example sidebar">
          <SidebarHeader><div class="sbd__brand"><span class="sbd__logo" aria-hidden="true">A</span><strong>{p.long ? "AcmeSupercalifragilisticexpialidocious" : "Acme"}</strong></div></SidebarHeader>
          <SidebarSeparator />
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Platform</SidebarGroupLabel>
              <SidebarMenu>
                <For each={items}>{(item) => (
                  <SidebarMenuItem><SidebarMenuButton icon={<Dot />} isActive={active() === item} title={item} onClick={() => setActive(item)}>{item}</SidebarMenuButton></SidebarMenuItem>
                )}</For>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>Signed in</SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <div class="sbd__bar"><SidebarTrigger /><span class="sbd__bar-label">{active()}</span></div>
          <div class="sbd__body">Press <KeyboardInput keys={["Ctrl", "B"]} size="sm" /> or <KeyboardInput keys={["⌘", "B"]} size="sm" />, or use the trigger.</div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}

const demoCode = (attrs: string, provider = "") => `const [active, setActive] = createSignal("Dashboard");

<SidebarProvider${provider}>
  <Sidebar${attrs} aria-label="Example sidebar">
    <SidebarHeader>Acme</SidebarHeader>
    <SidebarSeparator />
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Platform</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton icon={<DotIcon />} isActive={active() === "Dashboard"} title="Dashboard" onClick={() => setActive("Dashboard")}>
              Dashboard
            </SidebarMenuButton>
          </SidebarMenuItem>
          …
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter>Signed in</SidebarFooter>
  </Sidebar>
  <SidebarInset>
    <SidebarTrigger />
    …
  </SidebarInset>
</SidebarProvider>`;

export default function SidebarPage() {
  return (
    <PageShell title="Sidebar" section="Components" description="A collapsible side navigation panel with grouped menus, a trigger and a Ctrl/Cmd+B shortcut.">
      <Example align="stretch" padding="none" minHeight={320} code={demoCode("")}>
        <Demo />
      </Example>

      <Section title="Usage">
        <Code code={`import {
  SidebarProvider, Sidebar, SidebarContent, SidebarInset, SidebarTrigger,
  SidebarMenu, SidebarMenuItem, SidebarMenuButton,
} from "@neaguio/design-system";

<SidebarProvider>
  <Sidebar aria-label="Main">
    <SidebarContent>
      <SidebarMenu>
        <SidebarMenuItem><SidebarMenuButton href="/">Home</SidebarMenuButton></SidebarMenuItem>
      </SidebarMenu>
    </SidebarContent>
  </Sidebar>
  <SidebarInset><SidebarTrigger /></SidebarInset>
</SidebarProvider>`} />
      </Section>

      <Section title="Icon rail" description={<>Use <code>collapsible="icon"</code> to shrink to icons instead of hiding; this one starts collapsed.</>}>
        <Example align="stretch" padding="none" minHeight={320} code={demoCode(' collapsible="icon"', " defaultOpen={false}")}>
          <Demo collapsible="icon" defaultOpen={false} />
        </Example>
      </Section>

      <Section title="Right side" description={<>Set <code>side="right"</code> to dock the sidebar to the right edge.</>}>
        <Example align="stretch" padding="none" minHeight={320} code={demoCode(' side="right"')}>
          <Demo side="right" />
        </Example>
      </Section>

      <Section title="Narrow hosts and long words" description="The sidebar caps at its host and menu labels ellipsize, so an unbreakable word neither pushes the host sideways nor clips without an ellipsis.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <SidebarProvider>
    <Sidebar aria-label="Example sidebar">
      <SidebarHeader>AcmeSupercalifragilisticexpialidocious</SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Platform</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem><SidebarMenuButton icon={<DotIcon />}>Supercalifragilisticexpialidocious</SidebarMenuButton></SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
    <SidebarInset><SidebarTrigger /></SidebarInset>
  </SidebarProvider>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}><Demo long /></div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            "Wrap the sidebar and page content in one SidebarProvider and put page content in SidebarInset.",
            <>Give icon-mode buttons a <code>title</code> or aria-label since labels are hidden.</>,
          ]}
          dont={[
            "Use it for in-page tabs or a few links; use Tabs or a Menu.",
            <>Render more than one primary Sidebar without distinct <code>aria-label</code>s.</>,
          ]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Sidebar renders a <code>nav</code> landmark with an accessible name, SidebarInset a <code>main</code> landmark (so use one per page).</li>
          <li>The active item has <code>aria-current="page"</code>; the trigger has <code>aria-expanded</code>.</li>
          <li>A collapsed off-canvas sidebar is <code>inert</code>, so it leaves the tab order. Closing it with a trigger, Ctrl/Cmd+B or Escape while it has focus moves focus to a SidebarTrigger outside it.</li>
          <li>In a provider 640px wide or narrower the open sidebar floats over the content behind a scrim; Escape or a press on the scrim closes it.</li>
          <li>Ctrl/Cmd+B toggles from anywhere; focus rings use the shared focus token.</li>
        </ul>
      </Section>

      <Section title="API reference" description="Parts: SidebarHeader, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarTrigger, SidebarInset, SidebarSeparator.">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
