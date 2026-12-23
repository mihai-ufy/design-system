import { For, Show, createSignal } from "solid-js";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, BottomNavigation, Breadcrumb, BreadcrumbEllipsis,
  BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, ButtonGroup,
  ButtonGroupSeparator, Card, Checkbox, Choicebox, Combobox, DatePicker, Fab, Feedback, FormGroup, IconButton,
  InputOtp, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Menu, Menubar, MenubarContent, MenubarItem,
  MenubarMenu, MenubarSeparator, MenubarTrigger, MultiSelect, Radio, RelativeTimeCard, ResizableHandle, ResizablePanel,
  ResizablePanelGroup, SpeedDial, Stack, Stepper, Switch, Table, TableBody, TableCell, TableHead, TableHeaderCell,
  TableRow, Tabs, Text, ToggleGroup, Tooltip,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Front-desk terminal, admin-locked", category: "Application", description: "A shared front-desk terminal that restores the admin's saved defaults on load and locks what staff may not change: uncontrolled initial values throughout, disabled options and groups, a vertical button group, a wrapping table and a disabled resize handle.", height: 3400 };

const COUNTERS = [
  { value: "front", label: "Front counter" },
  { value: "checkin", label: "Check-in desk" },
  { value: "returns", label: "Returns desk" },
  { value: "archive", label: "Archive (closed)", disabled: true },
];

const AMENITIES = [
  { value: "wifi", label: "Wi-Fi" },
  { value: "print", label: "Printing" },
  { value: "phone", label: "Phone booth" },
  { value: "laptop", label: "Laptop loan", disabled: true },
];

const SETUP_STEPS = [
  { label: "Sign in", description: "Desk PIN accepted" },
  { label: "Restore defaults", description: "Admin settings reloaded" },
  { label: "Open the desk", description: "You are here" },
  { label: "Close the desk", description: "Locked until handover" },
];

const QUEUE = [
  { id: "q1", name: "Mara Chen", detail: "Passport renewal · 12 min waiting", icon: "user" as const },
  { id: "q2", name: "Jonas Weber", detail: "Gate pass · locked by admin", icon: "lock" as const },
  { id: "q3", name: "Priya Nair", detail: "Parcel hold · 4 min waiting", icon: "inbox" as const },
];

export default function App22() {
  const [notice, setNotice] = createSignal("");

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box", "min-width": 0 }}>
        <Stack gap={2} style={{ "min-width": 0 }}>
          <Breadcrumb label="Front-desk terminal">
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="#/blocks">Terminals</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbLink href="#/blocks">Front desk</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Desk 1</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <Stack direction="row" justify="between" align="start" wrap style={{ "min-width": 0 }}>
            <div style={{ "min-width": 0 }}>
              <Text as="h3" weight="semibold">Front-desk terminal, admin-locked</Text>
              <Text size="sm" color="muted">The terminal restores the admin's saved defaults on load. What the admin locked stays disabled — the controls below start from their saved values, not from empty.</Text>
            </div>
            <Text size="sm" color="muted">Last admin change <RelativeTimeCard date={new Date(2026, 11, 23, 9, 0)} now={new Date(2026, 11, 23, 12, 0)} locale="en-GB" /></Text>
          </Stack>
        </Stack>
        <Show when={notice()}>
          <Text size="sm" role="status">{notice()}</Text>
        </Show>

        <Menubar aria-label="Front-desk terminal" defaultValue="display" onValueChange={(v) => setNotice(v ? `Menu open: ${v}.` : "Every menu is closed.")}>
          <MenubarMenu value="display">
            <MenubarTrigger>Display</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={() => setNotice("Density is locked by the admin.")}>Density…</MenubarItem>
              <MenubarItem onSelect={() => setNotice("Brightness is locked by the admin.")}>Brightness…</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="tools">
            <MenubarTrigger>Tools</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={() => setNotice("The printer is shared with the returns desk.")}>Print queue</MenubarItem>
              <MenubarSeparator />
              <MenubarItem onSelect={() => setNotice("The archive desk is closed today.")}>Archive desk</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>

        <Card title="Saved defaults, restored on load" padding="sm">
          <Stack gap={4} style={{ "min-width": 0 }}>
            <Stepper defaultActiveStep={2} nonLinear steps={SETUP_STEPS} onChange={(step) => setNotice(`Setup step ${step + 1} of ${SETUP_STEPS.length} — the desk is already open.`)} aria-label="Shift setup" />
            <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fill, minmax(220px, 1fr))", gap: "var(--ds-space-3) var(--ds-space-6)", "min-width": 0 }}>
              <Combobox label="Counter" options={COUNTERS} defaultValue="front" onChange={(v) => setNotice(v ? `Counter restored to ${v}.` : "Counter cleared.")} />
              <MultiSelect label="Amenities saved" options={AMENITIES} defaultValue={["wifi", "print"]} onChange={(v) => setNotice(`${v.length} amenities selected.`)} />
              <DatePicker aria-label="Shift date" defaultValue={new Date(2026, 11, 23)} onChange={(d) => setNotice(d ? `Shift date: ${d.toDateString()}.` : "Shift date cleared.")} />
              <InputOtp label="Desk PIN" length={4} type="number" defaultValue="42" onComplete={(v) => setNotice(`Desk PIN ${v} accepted.`)} />
            </div>
            <Stack gap={2} style={{ "min-width": 0 }}>
              <Text weight="semibold">Reading pace</Text>
              <ToggleGroup aria-label="Reading pace" defaultValue="comfortable" items={[
                { value: "compact", label: "Compact" },
                { value: "comfortable", label: "Comfortable" },
                { value: "large", label: "Large print" },
              ]} onChange={(v) => setNotice(typeof v === "string" ? `Reading pace: ${v}.` : "Reading pace cleared.")} />
            </Stack>
            <BottomNavigation defaultValue="desk" aria-label="Desk sections" onChange={(v) => setNotice(`Section: ${v}.`)} items={[
              { value: "desk", label: "Desk", icon: <Icon name="house" size="sm" /> },
              { value: "queue", label: "Queue", icon: <Icon name="clock" size="sm" /> },
              { value: "reports", label: "Reports", icon: <Icon name="lock" size="sm" />, disabled: true },
            ]} />
          </Stack>
        </Card>

        <Card title="Locked by the admin" padding="sm">
          <Stack gap={4} style={{ "min-width": 0 }}>
            <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fill, minmax(220px, 1fr))", gap: "var(--ds-space-3) var(--ds-space-6)", "min-width": 0 }}>
              <DatePicker aria-label="Locked shift date" disabled defaultValue={new Date(2026, 11, 23)} />
              <InputOtp label="Locked PIN" length={4} disabled defaultValue="9876" />
              <Menu trigger="Locked actions" disabled items={[{ label: "Reassign desk", onSelect: () => setNotice("Reassigning is locked.") }]} />
              <Stack direction="row" align="center" gap={3} style={{ "min-width": 0 }}>
                <Tooltip disabled content="Locked by the admin — this tip never opens.">
                  <Button disabled>Locked action</Button>
                </Tooltip>
                <IconButton disabled aria-label="Locked settings"><Icon name="settings" /></IconButton>
                <Fab disabled aria-label="Locked new item"><Icon name="plus" size="sm" /></Fab>
              </Stack>
            </div>
            <Radio label="Print size (locked)" disabled defaultValue="standard" hint="Only the admin can change the print size."
              options={[
                { value: "standard", label: "Standard" },
                { value: "large", label: "Large" },
                { value: "team", label: "Team sheet", disabled: true },
              ]} />
            <Radio label="Queue channel" defaultValue="counter" hint="The VIP channel needs an admin override."
              options={[
                { value: "counter", label: "Counter" },
                { value: "phone", label: "Phone" },
                { value: "vip", label: "VIP channel", disabled: true },
              ]} />
            <Choicebox multiple label="Desk add-ons" defaultValue={["wifi"]} onChange={(v) => setNotice(`${v.length} add-on${v.length === 1 ? "" : "s"} selected.`)} options={[
              { value: "wifi", label: "Wi-Fi", description: "Included with the desk." },
              { value: "print", label: "Printing", description: "Charged per page." },
              { value: "laptop", label: "Laptop loan", description: "Out of stock until Monday.", disabled: true },
            ]} />
            <ToggleGroup aria-label="Locked layout" disabled defaultValue={["single"]} items={[
              { value: "single", label: "Single column" },
              { value: "double", label: "Double column" },
            ]} />
            <Tabs disabled aria-label="Locked sections" items={[
              { value: "today", label: "Today", content: <Text size="sm">Today's desk is locked by the admin.</Text> },
              { value: "archive", label: "Archive", content: <Text size="sm">The archive is locked by the admin.</Text> },
            ]} />
            <Accordion type="single" collapsible aria-label="Locked notices">
              <AccordionItem value="rules">
                <AccordionTrigger>Desk rules</AccordionTrigger>
                <AccordionContent><Text size="sm">The desk opens at nine and the PIN is changed every Monday.</Text></AccordionContent>
              </AccordionItem>
              <AccordionItem value="admin" disabled>
                <AccordionTrigger>Admin only</AccordionTrigger>
                <AccordionContent><Text size="sm">This panel is locked.</Text></AccordionContent>
              </AccordionItem>
            </Accordion>
            <FormGroup label="Locked by admin" hint="Only an admin can change these." disabled>
              <Switch label="Auto-print receipts" defaultChecked />
              <Checkbox label="Keep the desk signed in" defaultChecked />
            </FormGroup>
          </Stack>
        </Card>

        <Card title="Queue and tools" padding="sm">
          <Stack gap={4} style={{ "min-width": 0 }}>
            <List aria-label="Waiting queue">
              <For each={QUEUE}>{(person, i) => (
                <Show when={i() === 1} fallback={
                  <ListItem dense disableGutters>
                    <ListItemIcon><Icon name={person.icon} size="sm" /></ListItemIcon>
                    <ListItemText primary={person.name} secondary={person.detail} />
                  </ListItem>
                }>
                  <ListItem disabled>
                    <ListItemIcon><Icon name={person.icon} size="sm" /></ListItemIcon>
                    <ListItemText primary={person.name} secondary={person.detail} />
                  </ListItem>
                </Show>
              )}</For>
              <ListItemButton dense disableGutters disabled onClick={() => setNotice("The next person is locked by the admin.")}>
                <ListItemIcon><Icon name="user" size="sm" /></ListItemIcon>
                <ListItemText primary="Next person" secondary="Locked until the current queue clears" />
              </ListItemButton>
            </List>
            <Stack direction="row" gap={4} wrap style={{ "min-width": 0 }}>
              <ButtonGroup orientation="vertical" label="Desk tools">
                <Button onClick={() => setNotice("Ticket printed.")}>Print ticket</Button>
                <ButtonGroupSeparator orientation="horizontal" />
                <Button onClick={() => setNotice("Queue called.")}>Call next</Button>
              </ButtonGroup>
              <SpeedDial label="Locked quick actions" disabled direction="up" actions={[
                { label: "Print queue", icon: <Icon name="file-text" size="sm" />, onClick: () => setNotice("Locked by the admin.") },
                { label: "Call next", icon: <Icon name="bell" size="sm" />, onClick: () => setNotice("Locked by the admin.") },
              ]} />
            </Stack>
          </Stack>
        </Card>

        <Card title="Shift log" padding="sm">
          <Stack gap={3} style={{ "min-width": 0 }}>
            <Table wrap aria-label="Shift log">
              <TableHead>
                <TableRow>
                  <TableHeaderCell wrap>Time</TableHeaderCell>
                  <TableHeaderCell>Event</TableHeaderCell>
                  <TableHeaderCell>Note</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>09:00</TableCell>
                  <TableCell>Desk opened</TableCell>
                  <TableCell>Defaults restored from the admin profile; the PIN and print size are locked for the shift.</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>09:12</TableCell>
                  <TableCell>Queue opened</TableCell>
                  <TableCell wrap>Three people waiting; the gate-pass entry is disabled until the admin clears it, and the reports section stays locked.</TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <ResizablePanelGroup direction="horizontal" style={{ height: "140px", "min-height": 0 }}>
              <ResizablePanel defaultSize={55} minSize={30} maxSize={80} style={{ "min-width": 0, overflow: "auto" }}>
                <Stack gap={1} style={{ padding: "var(--ds-space-3)", "min-width": 0 }}>
                  <Text weight="semibold">This morning</Text>
                  <Text size="sm" color="muted">Defaults restored, queue opened, one entry locked.</Text>
                </Stack>
              </ResizablePanel>
              <ResizableHandle disabled />
              <ResizablePanel defaultSize={45} minSize={20} maxSize={70} style={{ "min-width": 0, overflow: "auto" }}>
                <Stack gap={1} style={{ padding: "var(--ds-space-3)", "min-width": 0 }}>
                  <Text weight="semibold">This afternoon</Text>
                  <Text size="sm" color="muted">The split is fixed by the admin — the handle will not drag.</Text>
                </Stack>
              </ResizablePanel>
            </ResizablePanelGroup>
          </Stack>
        </Card>

        <Feedback label="How was the front desk?" placeholder="Anything for the next shift?" onSubmit={(rating, comment) => setNotice(`Feedback sent: ${rating} of 5${comment ? ` — ${comment}` : ""}.`)} />
      </Stack>
    </div>
  );
}
