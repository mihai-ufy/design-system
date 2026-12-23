import { For, Show, createMemo, createSignal } from "solid-js";
import {
  Badge, Button, Card, Checkbox, DatePicker, EmptyState, Grid, GridItem, List, ListDivider, ListItem,
  ListItemText, ListSubheader, Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator,
  MenubarTrigger, NumberField, Select, ShowMore, SpeedDial, Stack, StatusDot, Switch, Text, TextField,
  Toggle,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Tool library loan desk", category: "Application", description: "A lending desk: a non-wrapping menubar, interactive and link cards for the catalogue, sticky loan groups, a loan form starting with its deposit and reminder switched on, and a quick-action dial with custom open and closed icons.", height: 2400 };

interface Tool { id: string; name: string; kind: string; deposit: number; available: boolean }
const TOOLS: Tool[] = [
  { id: "drill", name: "Cordless drill driver, 18 V, with two batteries", kind: "Power tools", deposit: 10, available: true },
  { id: "ladder", name: "Extension ladder, 6.2 m, aluminium", kind: "Access", deposit: 15, available: true },
  { id: "tiler", name: "Wet tile cutter with vacuum table", kind: "Wet trades", deposit: 20, available: false },
  { id: "hedge", name: "Electric hedge trimmer, 60 cm bar", kind: "Garden", deposit: 8, available: true },
  { id: "planer", name: "Bench planer, 260 mm throat", kind: "Woodwork", deposit: 15, available: true },
];

interface Loan { id: number; tool: string; borrower: string; due: string; group: "today" | "week" }
const LOANS: Loan[] = [
  { id: 1, tool: "Cordless drill driver, 18 V, with two batteries", borrower: "Mara — flat 4", due: "Today, 17:00", group: "today" },
  { id: 2, tool: "Extension ladder, 6.2 m, aluminium", borrower: "Jonas — no. 12", due: "Today, 18:30", group: "today" },
  { id: 3, tool: "Wet tile cutter with vacuum table", borrower: "Priya — studio", due: "Today, 19:00", group: "today" },
  { id: 4, tool: "Electric hedge trimmer, 60 cm bar", borrower: "Tom — garden 7", due: "Friday, 12:00", group: "week" },
  { id: 5, tool: "Bench planer, 260 mm throat", borrower: "Ada — workshop", due: "Saturday, 10:00", group: "week" },
  { id: 6, tool: "Pressure washer, 130 bar, with lance set", borrower: "Noor — no. 3", due: "Saturday, 16:00", group: "week" },
];

export default function App19() {
  const [notice, setNotice] = createSignal("The desk opens at nine. Deposits are returned on the tool's return.");
  const [query, setQuery] = createSignal("");
  // Starts pressed: the catalogue opens filtered to what can be borrowed today.
  const [availableOnly, setAvailableOnly] = createSignal(true);
  const [borrower, setBorrower] = createSignal("");
  const [tool, setTool] = createSignal(TOOLS[0].id);
  const [days, setDays] = createSignal(7);
  const [due, setDue] = createSignal<Date | null>(new Date(2026, 11, 30));
  const [depositPaid, setDepositPaid] = createSignal(true);
  const [remind, setRemind] = createSignal(true);

  const visible = createMemo(() => TOOLS.filter((t) =>
    (!availableOnly() || t.available) && t.name.toLowerCase().includes(query().trim().toLowerCase())));
  const selected = createMemo(() => TOOLS.find((t) => t.id === tool()) ?? TOOLS[0]);

  const recordLoan = () => setNotice(
    `Loan recorded: ${selected().name} for ${borrower().trim() || "the walk-in borrower"}, ${days()} day${days() === 1 ? "" : "s"}` +
    `${due() ? `, due ${due()!.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}` : ""}` +
    `${depositPaid() ? ", deposit paid" : ", deposit outstanding"}${remind() ? ", reminder on" : ""}.`);

  return (
    <div style={{ padding: "var(--ds-space-4)", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={3}>
        <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "var(--ds-space-3)" }}>
          <Text as="h1" size="xl" weight="semibold">Tool library loan desk</Text>
          <Badge size="sm" tone="info">Open until 19:00</Badge>
          <StatusDot tone="warning" label="3 tools due today" />
        </div>
        <Menubar loop={false} aria-label="Tool library"
          onValueChange={(v) => setNotice(v ? `Opened the ${v} menu.` : "All menus closed.")}>
          <MenubarMenu value="loans">
            <MenubarTrigger>Loans</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={() => setNotice("New loan: fill in the form below.")}>New loan</MenubarItem>
              <MenubarItem onSelect={() => setNotice("Three loans are due today — see Current loans.")}>Due today</MenubarItem>
              <MenubarSeparator />
              <MenubarItem onSelect={() => setNotice("No loans are overdue.")}>Overdue</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="catalogue">
            <MenubarTrigger>Catalogue</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={() => setNotice("Add a tool: bring it to the desk and we will tag it.")}>Add a tool</MenubarItem>
              <MenubarItem onSelect={() => setNotice("Safety checks are done on every return.")}>Safety checks</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="members">
            <MenubarTrigger>Members</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={() => setNotice("New member: one visit and a deposit card.")}>New member</MenubarItem>
              <MenubarItem onSelect={() => setNotice("Deposits are held, never charged, and returned on return.")}>Deposit ledger</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <Show when={notice()}><Text size="sm" role="status">{notice()}</Text></Show>

        <Stack gap={2}>
          <Text weight="semibold">Catalogue</Text>
          <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "var(--ds-space-3)" }}>
            <TextField label="Search tools" value={query()} onChange={(e) => setQuery(e.currentTarget.value)} placeholder="Drill, ladder, planer…" />
            <Toggle defaultPressed onChange={setAvailableOnly} aria-label="Available only">
              Available only
            </Toggle>
          </div>
          <Show when={visible().length} fallback={
            <EmptyState title="No tools match" description="Clear the search or switch Available only off to see loaned-out tools too."
              icon={<Icon name="wrench" size="lg" />}
              action={<Button variant="secondary" size="sm" onClick={() => { setQuery(""); setAvailableOnly(false); }}>Show all tools</Button>} />
          }>
            <Grid columns={12} spacing={3}>
              <For each={visible()}>{(t) => (
                <GridItem xs={12} sm={6} md={4}>
                  <Card interactive title={t.name}>
                    <Stack gap={2}>
                      <Text size="sm" color="muted">{t.kind} · Deposit £{t.deposit}</Text>
                      <StatusDot tone={t.available ? "success" : "danger"} label={t.available ? "Available" : "Loaned out"} />
                      <Button variant="secondary" size="sm" disabled={!t.available}
                        onClick={() => { setTool(t.id); setNotice(`${t.name} selected for a new loan.`); }}>Borrow</Button>
                    </Stack>
                  </Card>
                </GridItem>
              )}</For>
              <GridItem xs={12} sm={6} md={4}>
                <Card href="#/blocks" title="Safety sheets">
                  <Text size="sm" color="muted">Guards, goggles and the check-before-borrowing list for every tool, as one link.</Text>
                </Card>
              </GridItem>
            </Grid>
          </Show>
        </Stack>

        <Grid columns={12} spacing={3}>
          <GridItem xs={12} md={5}>
            <Card title="Record a loan">
              <Stack gap={3}>
                <TextField label="Borrower" value={borrower()} onChange={(e) => setBorrower(e.currentTarget.value)} placeholder="Name and address" />
                <Select label="Tool" value={tool()} onChange={(v) => v && setTool(v)}
                  options={TOOLS.map((t) => ({ value: t.id, label: t.available ? t.name : `${t.name} (loaned out)` }))} />
                <NumberField label="Loan length in days" value={days()} onChange={setDays} min={1} max={14} step={1} hint="Loans run from one day to a fortnight." />
                <DatePicker native={false} value={due()} onChange={setDue} aria-label="Due date" />
                <Checkbox defaultChecked onChange={setDepositPaid} label={`Deposit paid (£${selected().deposit})`} />
                <Switch defaultChecked onChange={setRemind} label="Remind a day before it is due" />
                <Button onClick={recordLoan}>Record loan</Button>
              </Stack>
            </Card>
          </GridItem>
          <GridItem xs={12} md={7}>
            <Card title="Current loans">
              <div style={{ "max-height": "360px", overflow: "auto", "min-width": 0 }}>
                <List aria-label="Current loans">
                  <ListSubheader sticky>Due today</ListSubheader>
                  <For each={LOANS.filter((l) => l.group === "today")}>{(l) => (
                    <ListItem>
                      <ListItemText primaryNoWrap primary={l.tool} secondary={`${l.borrower} · Due ${l.due}`} />
                      <Badge size="sm" tone="warning">Today</Badge>
                    </ListItem>
                  )}</For>
                  <ListDivider variant="middle" />
                  <ListSubheader sticky>Due this week</ListSubheader>
                  <For each={LOANS.filter((l) => l.group === "week")}>{(l) => (
                    <ListItem>
                      <ListItemText primaryNoWrap primary={l.tool} secondary={`${l.borrower} · Due ${l.due}`} />
                      <Badge size="sm" tone="neutral">This week</Badge>
                    </ListItem>
                  )}</For>
                </List>
              </div>
            </Card>
          </GridItem>
        </Grid>

        <Grid columns={12} spacing={3}>
          <GridItem xs={12} md={7}>
            <ShowMore defaultExpanded collapsedHeight={72} moreLabel="Read the loan conditions" lessLabel="Hide the loan conditions">
              <Text size="sm">Loans run for one to fourteen days and renew once, in person. Deposits come back when the tool comes back clean and working; damage is billed at repair cost, not replacement. Power tools go back charged, with their cases and all their accessories — a missing battery is charged as a missing battery. Children borrow with a member of their household.</Text>
            </ShowMore>
          </GridItem>
          <GridItem xs={12} md={5}>
            <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "flex-start", gap: "var(--ds-space-4)" }}>
              <SpeedDial direction="up" label="Quick loan actions"
                icon={<Icon name="plus" size="sm" />} openIcon={<Icon name="chevron-down" size="sm" />}
                actions={[
                  { label: "New loan", icon: <Icon name="plus" size="sm" />, onClick: () => setNotice("New loan: fill in the form above.") },
                  { label: "Add a tool", icon: <Icon name="wrench" size="sm" />, onClick: () => setNotice("Add a tool: bring it to the desk and we will tag it.") },
                  { label: "Print loan list", icon: <Icon name="check" size="sm" />, disabled: true },
                ]} />
              <Text size="sm" color="muted">Quick actions expand upward, with a plus when closed and a chevron when open. Printing is off while the desk printer is being mended.</Text>
            </div>
          </GridItem>
        </Grid>
      </Stack>
    </div>
  );
}
