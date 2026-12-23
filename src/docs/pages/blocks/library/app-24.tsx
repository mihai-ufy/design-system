import { Show, createSignal } from "solid-js";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, Badge, Button, Card, DataTable, IconButton,
  Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSub, MenubarSubContent, MenubarSubTrigger,
  MenubarTrigger, MessageScroller, MobileStepper, PromptInput, Questionnaire, Sidebar, SidebarContent,
  SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarTrigger, Snippet, SpeedDial, Stack, Switch, Text, Tooltip,
  type DataTableColumn,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Duty console, host-driven", category: "Application", description: "A duty console where the host owns every open state and value: switches pin the sidebar, speed dial, tooltip and menubar submenu, the prompt input and mobile stepper are controlled, and the table page size, questionnaire step, transcript end and snippet copy report back.", height: 3200 };

interface ShiftTask { id: string; task: string; owner: string; due: string; status: string }

const TASKS: ShiftTask[] = [
  { id: "t-1", task: "Rotate the session keys", owner: "Mara", due: "09:30", status: "done" },
  { id: "t-2", task: "Clear the printer queue", owner: "Jon", due: "10:00", status: "done" },
  { id: "t-3", task: "Check the loading bay", owner: "Priya", due: "10:30", status: "open" },
  { id: "t-4", task: "Restock the front desk", owner: "Tom", due: "11:00", status: "open" },
  { id: "t-5", task: "Approve the overtime slips", owner: "Mara", due: "11:30", status: "open" },
  { id: "t-6", task: "Lock the bike store", owner: "Jon", due: "12:00", status: "open" },
  { id: "t-7", task: "File the morning log", owner: "Priya", due: "12:30", status: "open" },
];

const COLUMNS: DataTableColumn<ShiftTask>[] = [
  { id: "task", header: "Task", sortable: true, wrap: true },
  { id: "owner", header: "Owner" },
  { id: "due", header: "Due" },
  { id: "status", header: "Status", cell: (r) => <Badge size="sm" tone={r.status === "done" ? "success" : "warning"}>{r.status}</Badge> },
];

export default function App24() {
  const [notice, setNotice] = createSignal("");
  const [sidebarOpen, setSidebarOpen] = createSignal(true);
  const [dialOpen, setDialOpen] = createSignal(false);
  const [tipOpen, setTipOpen] = createSignal(false);
  const [subOpen, setSubOpen] = createSignal(false);
  const [draft, setDraft] = createSignal("");
  const [step, setStep] = createSignal(0);
  const [pageSize, setPageSize] = createSignal(5);
  const [atEnd, setAtEnd] = createSignal(true);
  const [qStep, setQStep] = createSignal(0);
  const say = (m: string) => setNotice(m);

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <SidebarProvider open={sidebarOpen()} onOpenChange={setSidebarOpen} shortcut={false} style={{ "min-height": "100%", "box-sizing": "border-box" }}>
        <Sidebar collapsible="icon" aria-label="Duty console">
          <SidebarHeader><Text weight="semibold">Duty console</Text></SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Shift</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton href="#/blocks" target="_blank" isActive icon={<Icon name="layout-dashboard" size="sm" />}>Overview</SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton href="#/blocks" icon={<Icon name="book-open" size="sm" />}>Shift handbook</SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive={false} onClick={() => say("The roster opens from the duty desk, not from here.")} icon={<Icon name="users" size="sm" />}>Roster</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter><Text size="xs" color="muted">Host state: sidebar {sidebarOpen() ? "open" : "closed"}</Text></SidebarFooter>
        </Sidebar>

        <SidebarInset>
          <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box", "min-width": 0 }}>
            <Stack direction="row" align="center" gap={3} style={{ "min-width": 0 }}>
              <SidebarTrigger />
              <div style={{ "min-width": 0 }}>
                <Text as="h3" weight="semibold">Duty console, host-driven</Text>
                <Text size="sm" color="muted">Every open state and value below belongs to the host. The switches pin the overlays; the inputs and tables report back.</Text>
              </div>
            </Stack>
            <Show when={notice()}><Text size="sm" role="status">{notice()}</Text></Show>

            <Card title="Pin the overlays" padding="sm">
              <Stack gap={4} style={{ "min-width": 0 }}>
                <Stack direction="row" gap={4} wrap style={{ "min-width": 0 }}>
                  <Switch label="Sidebar" checked={sidebarOpen()} onChange={setSidebarOpen} />
                  <Switch label="Speed dial" checked={dialOpen()} onChange={setDialOpen} />
                  <Switch label="Tooltip" checked={tipOpen()} onChange={setTipOpen} />
                  <Switch label="Submenu" checked={subOpen()} onChange={setSubOpen} />
                </Stack>
                <Text size="sm" color="muted">Sidebar {sidebarOpen() ? "open" : "closed"} · dial {dialOpen() ? "open" : "closed"} · tooltip {tipOpen() ? "open" : "closed"} · submenu {subOpen() ? "open" : "closed"}. The switches are the only way in — the controls themselves never toggle their own state.</Text>
                <Stack direction="row" gap={4} wrap align="start" style={{ "min-width": 0 }}>
                  <SpeedDial open={dialOpen()} onOpenChange={setDialOpen} direction="up" label="Quick actions"
                    actions={[
                      { label: "Call the duty lead", icon: <Icon name="bell" size="sm" />, onClick: () => say("Calling the duty lead…") },
                      { label: "Print the log", icon: <Icon name="file-text" size="sm" />, onClick: () => say("Morning log sent to the printer.") },
                    ]} />
                  <Tooltip open={tipOpen()} onOpenChange={setTipOpen} content="The shift note lives only in this tooltip, so the switch above is the only way to read it on touch.">
                    <Button variant="secondary">Shift note</Button>
                  </Tooltip>
                  <Menubar aria-label="Duty actions">
                    <MenubarMenu value="actions">
                      <MenubarTrigger>Actions</MenubarTrigger>
                      <MenubarContent>
                        <MenubarItem onSelect={() => say("Handover drafted from the morning log.")}>Draft handover</MenubarItem>
                        <MenubarSub open={subOpen()} onOpenChange={setSubOpen}>
                          <MenubarSubTrigger>Notify</MenubarSubTrigger>
                          <MenubarSubContent>
                            <MenubarItem onSelect={() => say("Duty lead notified.")}>Duty lead</MenubarItem>
                            <MenubarItem onSelect={() => say("Night shift notified.")}>Night shift</MenubarItem>
                          </MenubarSubContent>
                        </MenubarSub>
                      </MenubarContent>
                    </MenubarMenu>
                  </Menubar>
                  <IconButton aria-label="Refresh the console" onClick={() => say("Console refreshed — no new tasks.")}>
                    <Icon name="refresh-cw" size="sm" />
                  </IconButton>
                </Stack>
              </Stack>
            </Card>

            <Card title="Controlled input" padding="sm">
              <Stack gap={4} style={{ "min-width": 0 }}>
                <PromptInput value={draft()} onValueChange={setDraft} placeholder="Tell the next shift what changed…"
                  onSubmit={(m) => say(`Note queued for the next shift: “${m.text}”.`)} />
                <Text size="sm" color="muted">Draft held by the host: “{draft() || "empty"}” — every keystroke comes back through onValueChange.</Text>
                <MobileStepper steps={4} variant="progress" activeStep={step()} onChange={setStep}
                  onBack={() => say(`Back pressed — now on step ${step() + 1} of 4.`)}
                  onNext={() => say(`Next pressed — now on step ${step() + 1} of 4.`)} />
                <Text size="sm" color="muted">The default Back and Next buttons report through onBack and onNext after onChange moves the step.</Text>
                <Snippet text="ds template app-24" onCopy={(t) => say(`Copied “${t}” to the clipboard.`)} />
              </Stack>
            </Card>

            <Card title="Tasks and handover questions" padding="sm">
              <Stack gap={4} style={{ "min-width": 0 }}>
                <DataTable columns={COLUMNS} data={TASKS} getRowId={(r) => r.id}
                  pageSize={pageSize()} pageSizeOptions={[3, 5, 10]}
                  onPageSizeChange={(n) => { setPageSize(n); say(`Showing ${n} tasks per page.`); }}
                  aria-label="Shift tasks" />
                <Text size="sm" color="muted">Rows per page is host state: {pageSize()}.</Text>
                <Questionnaire label="Handover check" onStepChange={setQStep}
                  onSubmit={(answers) => say(`Handover answers recorded on question ${qStep() + 1}: ${Object.entries(answers).map(([k, v]) => `${k}=${Array.isArray(v) ? v.join(",") : v}`).join("; ")}.`)}
                  items={[
                    { name: "bay", prompt: "Is the loading bay clear?", required: true, choices: [
                      { value: "clear", label: "Clear" },
                      { value: "blocked", label: "Blocked" },
                    ] },
                    { name: "note", prompt: "Anything the next shift must know?", description: "Leave blank if nothing changed." },
                  ]} />
                <Text size="sm" color="muted">Questionnaire step reported by onStepChange: {qStep() + 1} of 2.</Text>
              </Stack>
            </Card>

            <Card title="Transcript and notes" padding="sm">
              <Stack gap={4} style={{ "min-width": 0 }}>
                <div style={{ "max-height": "240px", overflow: "auto", "min-width": 0 }}>
                  <MessageScroller autoScroll={false} threshold={24} buttonLabel="Jump to the newest entry" busy={false}
                    onAtEndChange={(end) => { setAtEnd(end); say(end ? "Transcript back at the newest entry." : "Transcript scrolled away from the end."); }}
                    label="Shift transcript">
                    <Text size="sm">09:00 — Shift started, seven tasks on the board.</Text>
                    <Text size="sm">09:30 — Session keys rotated.</Text>
                    <Text size="sm">10:00 — Printer queue cleared.</Text>
                    <Text size="sm">10:15 — Bay still blocked by a van; waiting on the driver.</Text>
                  </MessageScroller>
                </div>
                <Text size="sm" color="muted">At the end: {atEnd() ? "yes" : "no"} — onAtEndChange fires when the reader scrolls away or back.</Text>
                <Accordion type="single" collapsible>
                  <AccordionItem value="rules">
                    <AccordionTrigger onClick={() => say("Rules opened — the trigger reports before the section toggles.")}>Handover rules</AccordionTrigger>
                    <AccordionContent>Every task needs an owner and a due time. The bay check is never skipped, even when the driver is late.</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="contact">
                    <AccordionTrigger onClick={() => say("Contacts opened — the trigger reports before the section toggles.")}>Duty contacts</AccordionTrigger>
                    <AccordionContent>The duty lead answers the console phone first; the night shift takes over at 18:00 sharp.</AccordionContent>
                  </AccordionItem>
                </Accordion>
              </Stack>
            </Card>
          </Stack>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
