import { Show, createSignal } from "solid-js";
import {
  Button, Card, Checkbox, CommandMenu, ContextMenu, IconButton, Item, ItemContent, ItemDescription, ItemMedia, ItemTitle,
  Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarLabel, MenubarMenu, MenubarRadioGroup,
  MenubarRadioItem, MenubarSeparator, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger,
  MobileStepper, ModelSelector, NumberField, Plan, Popover, PromptInput, Questionnaire, Rating,
  ReasoningEffortSelector, SidebarProvider, SidebarTrigger, Sources, SourcesContent, SourcesTrigger, Source,
  SpeedDial, Stack, Subagent, Switch, SwipeableDrawer, Task, TaskContent, TaskItem, TaskItemFile, TaskTrigger,
  Text, Tool, ToolContent, ToolHeader, ToolOutput, Tooltip, Trace, TraceCollapsible, TraceCollapsibleContent,
  TraceCollapsibleTrigger, TraceDescription, TraceLine, TraceTitle, useSidebar, type ModelOption,
} from "../../../../../packages/core/src/index";
import { Icon, IconProvider, useIconSet } from "../../../../../packages/icons/src/icons/index";
import { tabler } from "../../../../../packages/icons/src/icons/sets/tabler";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Handover, settled", category: "Application", description: "A shift handover the outgoing shift left settled: disclosures, a speed dial, a popover and a tooltip all start open, the model, effort, count and rating are locked, and the archive menu, context menu and command palette stay disabled or read-only.", height: 3400 };

const MODELS: ModelOption[] = [
  { id: "frontier-1", name: "Frontier 1", provider: "Acme", description: "Longest thinking, best quality.", context: "200K", efforts: ["low", "medium", "high", "max"], badge: "New" },
  { id: "frontier-mini", name: "Frontier Mini", provider: "Acme", description: "Fast, for routine edits.", context: "128K", efforts: ["low", "medium", "high"] },
  { id: "open-2", name: "Open 2", provider: "Open Collective", description: "Self-hosted weights.", context: "64K", efforts: ["low", "medium"] },
];

const HANDOVER_FILES = [
  { id: "handover-log", name: "handover-log.md", size: 4200, type: "text/markdown" },
  { id: "open-tickets", name: "open-tickets.csv", size: 1800, type: "text/csv" },
];

/** Reads the nearest SidebarProvider, so the header names the state the trigger actually set. */
function SidebarState() {
  const sidebar = useSidebar();
  return <Text size="sm" color="muted">Sidebar {sidebar.open() ? "open" : "closed"} — the provider starts closed, so the trigger has to open it.</Text>;
}

/** Reads the active icon set, so the Tabler subtree names what it actually drew with. */
function IconSetReadout() {
  const set = useIconSet();
  return <Text size="sm" color="muted">Active set: {set().name} — this subtree draws with Tabler, the rest of the page with Lucide.</Text>;
}

export default function App23() {
  const [notice, setNotice] = createSignal("");
  const [commandOpen, setCommandOpen] = createSignal(false);
  const [shift, setShift] = createSignal("day");
  const say = (m: string) => setNotice(m);

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <SidebarProvider defaultOpen={false} shortcut={false} style={{ "min-width": 0, "box-sizing": "border-box" }}>
        <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box", "min-width": 0 }}>
          <Stack gap={2} style={{ "min-width": 0 }}>
            <Stack direction="row" justify="between" align="start" wrap style={{ "min-width": 0 }}>
              <div style={{ "min-width": 0 }}>
                <Text as="h3" weight="semibold">Handover, settled</Text>
                <Text size="sm" color="muted">The outgoing shift left the panels open and the settled choices locked. Nothing below needs opening or changing to read the handover — the controls that would change it are disabled on purpose.</Text>
              </div>
              <Stack direction="row" align="center" gap={2}>
                <SidebarTrigger />
                <IconButton aria-label="Handover help" onClick={() => say("Help: the handover is read-only until the incoming shift accepts it.")}>
                  <Icon name="info" size="sm" />
                </IconButton>
              </Stack>
            </Stack>
            <SidebarState />
          </Stack>
          <Show when={notice()}>
            <Text size="sm" role="status">{notice()}</Text>
          </Show>
        </Stack>
      </SidebarProvider>

      <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box", "min-width": 0 }}>
        <Menubar aria-label="Handover">
          <MenubarMenu value="handover">
            <MenubarTrigger>Handover</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={() => say("Handover accepted — the incoming shift can now change the locked choices.")}>Accept handover</MenubarItem>
              <MenubarCheckboxItem disabled checked>Keep the log attached</MenubarCheckboxItem>
              <MenubarSeparator />
              <MenubarLabel>Next shift</MenubarLabel>
              <MenubarRadioGroup value={shift()} onChange={(v) => setShift(v as string)}>
                <MenubarRadioItem value="day">Day</MenubarRadioItem>
                <MenubarRadioItem value="night" disabled>Night (roster closed)</MenubarRadioItem>
              </MenubarRadioGroup>
              <MenubarSub defaultOpen>
                <MenubarSubTrigger>Share</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem onSelect={() => say("Handover summary emailed to the next shift.")}>Email summary</MenubarItem>
                  <MenubarItem onSelect={() => say("Handover link copied.")}>Copy link</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="archive">
            <MenubarTrigger disabled>Archive</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={() => say("The archive opens after the handover is accepted.")}>Open archive</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>

        <Card title="Left open by the outgoing shift" padding="sm">
          <Stack gap={4} style={{ "min-width": 0 }}>
            <Plan defaultOpen={false} title="Handover plan" description="Collapsed on load: the plan is settled, so the outgoing shift left it folded."
              steps={[
                { id: "log", title: "Write the handover log", status: "done", detail: "One entry per ticket, in the order they were handed over." },
                { id: "tickets", title: "List the open tickets", status: "done", detail: "Twelve tickets, each with an owner and a next step." },
                { id: "accept", title: "Get the incoming shift to accept", status: "active", detail: "Acceptance unlocks the model, effort and count below." },
              ]} />
            <Task defaultOpen={false}>
              <TaskTrigger title="Close the day's tickets" status="done" meta="3/3 steps" />
              <TaskContent>
                <TaskItem status="done">Replied to the waiting customer <TaskItemFile>queue/waiting.md</TaskItemFile></TaskItem>
                <TaskItem status="done">Filed the day's receipts</TaskItem>
                <TaskItem status="done">Left the twelve open tickets for the next shift</TaskItem>
              </TaskContent>
            </Task>
            <Tool defaultOpen>
              <ToolHeader name="handover_check" detail="tickets/open.csv" state="output-available" duration="0.3s" />
              <ToolContent>
                <ToolOutput language="text" output="12 open tickets · 0 unowned · log attached" />
              </ToolContent>
            </Tool>
            <Sources defaultOpen>
              <SourcesTrigger count={2} />
              <SourcesContent>
                <Source href="https://example.com/docs/handover" title="Handover checklist" />
                <Source href="https://example.com/docs/roster" title="Shift roster" />
              </SourcesContent>
            </Sources>
            <Subagent defaultOpen name="log-checker" status="completed" duration={12} task="Check the handover log against the open tickets."
              result="Log and ticket list agree: twelve open, none unowned." />
            <Trace aria-label="Handover evidence">
              <TraceCollapsible defaultOpen>
                <TraceCollapsibleTrigger>
                  <TraceLine><TraceTitle>Verify the ticket list</TraceTitle><TraceDescription>12 tickets</TraceDescription></TraceLine>
                </TraceCollapsibleTrigger>
                <TraceCollapsibleContent>
                  <TraceLine><TraceTitle>Every ticket has an owner</TraceTitle><TraceDescription>checked against the roster</TraceDescription></TraceLine>
                  <TraceLine><TraceTitle>Log matches the list</TraceTitle><TraceDescription>handover-log.md · open-tickets.csv</TraceDescription></TraceLine>
                </TraceCollapsibleContent>
              </TraceCollapsible>
            </Trace>
            <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
              <Popover defaultOpen trigger="Handover summary" title="Handover summary">
                <Stack gap={2} style={{ "min-width": 0 }}>
                  <Text size="sm">Twelve open tickets, model and effort locked, log attached. Accept the handover from the menu to unlock them.</Text>
                  <Button size="sm" variant="secondary" onClick={() => say("Summary printed for the next shift.")}>Print summary</Button>
                </Stack>
              </Popover>
              <Tooltip defaultOpen content="Locked until acceptance — the outgoing shift settled the model and effort.">
                <Button variant="secondary">Why locked?</Button>
              </Tooltip>
            </Stack>
          </Stack>
        </Card>

        <Card title="Locked at handover" padding="sm">
          <Stack gap={4} style={{ "min-width": 0 }}>
            <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fill, minmax(220px, 1fr))", gap: "var(--ds-space-3) var(--ds-space-6)", "min-width": 0 }}>
              <ModelSelector disabled models={MODELS} defaultValue="frontier-1" />
              <ReasoningEffortSelector disabled defaultValue="high" />
              <NumberField disabled defaultValue={12} min={0} max={20} label="Open tickets at handover" hint="The outgoing shift counted them; acceptance re-counts." />
              <Rating disabled value={4} label="Handover quality" />
            </div>
            <Stack direction="row" gap={4} wrap style={{ "min-width": 0 }}>
              <Checkbox title="The log is the record of this handover" label="Sign the handover log" defaultChecked />
              <Switch title="The next shift is told when the handover lands" label="Notify the next shift" defaultChecked />
            </Stack>
            <PromptInput disabled defaultValue="Twelve open tickets, log attached. Accept when ready."
              placeholder="Locked until the handover is accepted…"
              files={HANDOVER_FILES} onFilesChange={(f) => say(`${f.length} attachment${f.length === 1 ? "" : "s"} handed over.`)} />
            <Questionnaire disabled label="Sign-off"
              items={[
                { name: "ready", prompt: "Is the next shift ready to take over?", required: true, choices: [
                  { value: "yes", label: "Ready — accept the handover" },
                  { value: "no", label: "Not yet — hold the handover" },
                ] },
              ]} />
            <MobileStepper disabled steps={4} activeStep={2} variant="text" />
            <Text size="sm" color="muted">Back and Next stay disabled: the handover is on step 3 of 4, and only acceptance moves it on.</Text>
          </Stack>
        </Card>

        <Card title="Quick actions and notes" padding="sm">
          <Stack gap={4} style={{ "min-width": 0 }}>
            <Stack direction="row" gap={4} wrap style={{ "min-width": 0 }}>
              <SpeedDial defaultOpen direction="up" label="Handover actions" actions={[
                { label: "Accept handover", icon: <Icon name="check" size="sm" />, onClick: () => say("Handover accepted — the incoming shift can now change the locked choices.") },
                { label: "Print summary", icon: <Icon name="file-text" size="sm" />, onClick: () => say("Summary printed for the next shift.") },
                { label: "Reopen archive", icon: <Icon name="lock" size="sm" />, disabled: true },
              ]} />
              <SwipeableDrawer side="end" trigger={<Button variant="secondary">Handover notes</Button>} title="Handover notes"
                description="Read by the incoming shift before accepting."
                actions={<>
                  <Button size="sm" variant="secondary" onClick={() => say("Notes printed.")}>Print notes</Button>
                  <Button size="sm" onClick={() => say("Notes acknowledged.")}>Acknowledge</Button>
                </>}>
                <Stack gap={2} style={{ padding: "var(--ds-space-4)", "box-sizing": "border-box", "min-width": 0 }}>
                  <Text size="sm">The twelve open tickets are listed in order, with an owner and a next step each. The model and effort stay locked until acceptance, and the archive opens after that.</Text>
                  <Text size="sm" color="muted">The footer buttons are the drawer's actions, not its body.</Text>
                </Stack>
              </SwipeableDrawer>
              <Button variant="secondary" onClick={() => setCommandOpen(true)}>Open handover commands</Button>
            </Stack>
            <ContextMenu disabled items={[
              { label: "Rename board", onSelect: () => say("The board is locked until acceptance.") },
              { label: "Duplicate board", onSelect: () => say("The board is locked until acceptance.") },
            ]}>
              <Stack gap={2} style={{ "min-width": 0 }}>
                <Text weight="semibold">Handover board</Text>
                <Text size="sm" color="muted">Right-click works this board — disabled for the incoming shift until the handover is accepted.</Text>
              </Stack>
            </ContextMenu>
            <Item disabled variant="outline" as="section">
              <ItemMedia variant="icon"><Icon name="lock" size="sm" /></ItemMedia>
              <ItemContent>
                <ItemTitle>Archive board</ItemTitle>
                <ItemDescription>Locked until the handover is accepted.</ItemDescription>
              </ItemContent>
            </Item>
          </Stack>
        </Card>

        <Card title="Icons and commands" padding="sm">
          <Stack gap={4} style={{ "min-width": 0 }}>
            <IconProvider set={tabler}>
              <Stack gap={2} style={{ "min-width": 0 }}>
                <Stack direction="row" align="center" gap={3} wrap style={{ "min-width": 0 }}>
                  <Icon name="check" size="md" label="Tabler check" />
                  <Icon name="star" size="md" label="Tabler star" />
                  <Icon name="info" size="md" label="Tabler info" />
                  <Text size="sm">Inside the provider, every glyph follows the Tabler set.</Text>
                </Stack>
                <IconSetReadout />
              </Stack>
            </IconProvider>
            <Text size="sm" color="muted">The command palette opens from the button above with its own placeholder, and the hotkey stays off so it never opens by accident.</Text>
          </Stack>
        </Card>
      </Stack>

      <CommandMenu open={commandOpen()} onOpenChange={setCommandOpen} hotkey={false} placeholder="Search handover actions…"
        items={[
          { id: "accept", label: "Accept handover", onSelect: () => say("Handover accepted — the incoming shift can now change the locked choices.") },
          { id: "print", label: "Print summary", onSelect: () => say("Summary printed for the next shift.") },
          { id: "notes", label: "Open handover notes", onSelect: () => say("Handover notes opened.") },
        ]} />
    </div>
  );
}
