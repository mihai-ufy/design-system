import { For, Show, createMemo, createSignal } from "solid-js";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, Avatar, Button, ButtonLink, Calendar,
  Chip, Choicebox, DataTable, Drawer, Entity, Gauge, Grid, GridItem, LoadingDots, Menubar, MenubarCheckboxItem,
  MenubarContent, MenubarItem, MenubarLabel, MenubarMenu, MenubarRadioGroup, MenubarRadioItem, MenubarSeparator,
  MenubarShortcut, MenubarTrigger, Note, NumberField, Popover, Rating, Stack, Text, TextField, Timeline,
  TimelineContent, TimelineDot, TimelineItem, TimelineOppositeContent, TimelineSeparator,
  type DataTableColumn,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Records review desk", category: "Application", description: "A reviewer triages support records with host-owned state throughout: a controlled selection and paging in the table, a controlled menubar, popover and accordion, image avatars, a bounded gauge and a record drawer.", height: 2600 };

interface Record {
  id: string;
  customer: string;
  subject: string;
  priority: string;
  age: number;
  status: string;
  detail: string;
}

const INITIAL: Record[] = [
  { id: "r-101", customer: "Mara Chen", subject: "Refund promised twice", priority: "Urgent", age: 6, status: "Open", detail: "Two refund confirmations were sent for one order. The customer wants one clear answer before the weekend." },
  { id: "r-102", customer: "Jonas Weber", subject: "Delivery van missed the gate", priority: "High", age: 4, status: "Open", detail: "The gate code changed on the day. The parcel is still held at the depot and the customer is waiting." },
  { id: "r-103", customer: "Priya Nair", subject: "Invoice shows the old address", priority: "Normal", age: 2, status: "Open", detail: "The invoice printed the address from the previous account. A corrected copy is needed for filing." },
  { id: "r-104", customer: "Sam Rivera", subject: "Seat upgrade not applied", priority: "High", age: 3, status: "Open", detail: "Payment went through but the booking still shows the standard seat. The flight is in nine days." },
  { id: "r-105", customer: "Ada Lovelace", subject: "API key rotated twice", priority: "Normal", age: 1, status: "Assigned", detail: "The second rotation invalidated the first key before the client updated. Confirm which key is live." },
  { id: "r-106", customer: "Tom Okafor", subject: "Warranty claim for a drill", priority: "Normal", age: 5, status: "Open", detail: "The drill stopped after eight weeks of use. A photo of the serial plate is already attached." },
  { id: "r-107", customer: "Lena Fischer", subject: "Workshop place held too long", priority: "Urgent", age: 2, status: "Open", detail: "A place was held for a workshop that moved online. The customer asks for the credit, not a refund." },
  { id: "r-108", customer: "Omar Haddad", subject: "Album export is missing photos", priority: "Normal", age: 3, status: "Assigned", detail: "The export has 41 of 44 photos. The three missing ones are the ones with captions." },
  { id: "r-109", customer: "Grace Hopper", subject: "Account closed, balance left", priority: "High", age: 7, status: "Open", detail: "The account closed with a credit balance. The customer needs the payout in writing before they move banks." },
];

const COLUMNS: DataTableColumn<Record>[] = [
  {
    id: "customer", header: "Customer",
    cell: (r) => (
      <Stack direction="row" align="center" gap={2} style={{ "min-width": 0 }}>
        <Avatar name={r.customer} src={`https://picsum.photos/seed/record-${r.id}/80/80`} title={r.customer} size="sm"
          fallback={<span aria-hidden="true">●</span>} />
        <Text>{r.customer}</Text>
      </Stack>
    ),
  },
  { id: "subject", header: "Subject" },
  { id: "priority", header: "Priority", accessor: (r) => r.priority },
  { id: "age", header: "Age (days)", sortable: true, accessor: (r) => r.age },
  { id: "status", header: "Status" },
];

export default function App21() {
  const [records, setRecords] = createSignal<Record[]>(INITIAL);
  const [selected, setSelected] = createSignal<string[]>(["r-101"]);
  const [query, setQuery] = createSignal("");
  const [urgentOnly, setUrgentOnly] = createSignal(false);
  const [view, setView] = createSignal("all");
  const [openMenu, setOpenMenu] = createSignal<string | null>(null);
  const [summaryOpen, setSummaryOpen] = createSignal(false);
  const [openSections, setOpenSections] = createSignal<string[]>(["how"]);
  const [reviewDate, setReviewDate] = createSignal<Date | null>(new Date(2026, 11, 23));
  const [activeId, setActiveId] = createSignal("r-101");
  const [drawerOpen, setDrawerOpen] = createSignal(false);
  const [rating, setRating] = createSignal(2);
  const [refreshing, setRefreshing] = createSignal(false);
  const [notice, setNotice] = createSignal("");

  const active = createMemo(() => records().find((r) => r.id === activeId()) ?? records()[0]);
  const visible = createMemo(() => records().filter((r) => {
    if (urgentOnly() && r.priority !== "Urgent") return false;
    if (view() === "urgent" && r.priority !== "Urgent") return false;
    if (view() === "assigned" && r.status !== "Assigned") return false;
    const q = query().trim().toLowerCase();
    return !q || `${r.customer} ${r.subject} ${r.priority} ${r.status}`.toLowerCase().includes(q);
  }));
  const selectedRecords = createMemo(() => records().filter((r) => selected().includes(r.id)));
  const dateLabel = () => reviewDate() ? reviewDate()!.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "not picked yet";

  const refresh = () => {
    setRefreshing(true);
    setNotice("Refreshing the queue…");
    setTimeout(() => { setRefreshing(false); setNotice(`Queue refreshed: ${records().length} records, ${selected().length} selected.`); }, 900);
  };
  const assignActive = () => {
    const rec = active();
    setRecords((all) => all.map((r) => (r.id === rec.id ? { ...r, status: "Assigned" } : r)));
    setDrawerOpen(false);
    setNotice(`${rec.customer}'s record is assigned to you.`);
  };
  const openActive = () => {
    setActiveId(selected()[0] ?? records()[0].id);
    setDrawerOpen(true);
  };

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Stack gap={4} style={{ "max-width": "1080px", margin: "0 auto", "box-sizing": "border-box", "min-width": 0 }}>
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Entity title="Mara Chen" subtitle="Reviewer · desk 4 · on shift until 17:00"
            src="https://picsum.photos/seed/reviewer-mara/80/80"
            action={<Button size="sm" variant="secondary" prefix={<Icon name="refresh-cw" size="sm" />} onClick={refresh}>Refresh queue</Button>} />
          <Stack direction="row" align="center" wrap gap={3} style={{ "min-width": 0 }}>
            <Rating label="Review quality, out of three" max={3} value={rating()} onChange={setRating} />
            <Text size="sm" color="muted">Rated {rating()} of 3 — a three-star scale, not five.</Text>
            <Show when={refreshing()}><LoadingDots size="lg" label="Refreshing queue" /></Show>
          </Stack>
          <Show when={notice()}><Text size="sm" role="status">{notice()}</Text></Show>
        </Stack>

        <Menubar aria-label="Records review desk" value={openMenu() === null ? null : openMenu()}
          onValueChange={(v) => setOpenMenu(v ?? null)}>
          <MenubarMenu value="records">
            <MenubarTrigger>Records</MenubarTrigger>
            <MenubarContent>
              <MenubarItem href="#/blocks">Open the full record list</MenubarItem>
              <MenubarItem inset onSelect={() => { setSelected([]); setNotice("Selection cleared — the table follows the host state."); }}>Clear selection</MenubarItem>
              <MenubarSeparator />
              <MenubarCheckboxItem defaultChecked onChange={(on) => setNotice(on ? "Urgent-first ordering on." : "Urgent-first ordering off.")}>Urgent first</MenubarCheckboxItem>
              <MenubarItem onSelect={() => setNotice("Record export started (demo).")}>Export selection <MenubarShortcut>Ctrl+E</MenubarShortcut></MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="view">
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarContent>
              <MenubarLabel>Show</MenubarLabel>
              <MenubarRadioGroup defaultValue="all" onChange={setView}>
                <MenubarRadioItem value="all">All records</MenubarRadioItem>
                <MenubarRadioItem value="urgent">Urgent only</MenubarRadioItem>
                <MenubarRadioItem value="assigned">Assigned to me</MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <Text size="sm" color="muted">The menubar's open menu is host state: open menu — {openMenu() ?? "none"}. View — {view()}.</Text>

        <Stack direction="row" align="end" wrap gap={3} style={{ "min-width": 0 }}>
          <div style={{ flex: "1 1 260px", "min-width": 0 }}>
            <TextField label="Filter records" value={query()} onChange={(e) => setQuery(e.currentTarget.value)}
              placeholder="Customer, subject or status" suffix={<Text size="sm" color="muted">search</Text>} />
          </div>
          <Chip icon={<Icon name="triangle-alert" size="sm" />} tone="danger" selectable selected={urgentOnly()}
            onSelectedChange={(on) => { setUrgentOnly(on); setNotice(on ? "Urgent records only." : "All priorities shown."); }}>Urgent only</Chip>
          <Chip disabled tone="outline">Weekend rota</Chip>
        </Stack>

        <Grid columns={12} spacing={3}>
          <GridItem xs={12} lg={8} xl={9}>
            <Stack gap={2} style={{ "min-width": 0 }}>
              <Text weight="semibold" as="h4">Queue — {visible().length} of {records().length} records</Text>
              <DataTable columns={COLUMNS} data={visible()} getRowId={(r) => r.id} selectable
                selected={selected()} onSelectionChange={(ids) => { setSelected(ids); setNotice(`${ids.length} record${ids.length === 1 ? "" : "s"} selected.`); }}
                pageSize={4} aria-label="Support records" />
              <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
                <Button size="sm" variant="secondary" onClick={() => setSelected([])}>Clear selection</Button>
                <Button size="sm" disabled={selected().length === 0} onClick={openActive}>Open {selected().length ? "first selected" : "record"}</Button>
                <Popover open={summaryOpen()} onOpenChange={setSummaryOpen} title="Selected summary" trigger="Selected summary">
                  <Stack gap={1} style={{ "min-width": 0 }}>
                    {selectedRecords().length
                      ? <For each={selectedRecords()}>{(r) => <Text size="sm">{r.customer} — {r.subject} ({r.priority})</Text>}</For>
                      : <Text size="sm" color="muted">Nothing selected yet.</Text>}
                    <Text size="sm" color="muted">The popover is controlled: the host state is {summaryOpen() ? "open" : "closed"}.</Text>
                  </Stack>
                </Popover>
              </Stack>
            </Stack>
          </GridItem>

          <GridItem xs={12} lg={4} xl={3}>
            <Stack gap={4} style={{ "min-width": 0 }}>
              <Stack gap={2} style={{ "min-width": 0 }}>
                <Text weight="semibold" as="h4">Capacity</Text>
                <div style={{ display: "flex", gap: "var(--ds-space-4)", "flex-wrap": "wrap", "align-items": "center" }}>
                  <Gauge value={13} max={20} label="Records in hand, of a 20-record day" />
                  <Gauge value={64} showValue={false} label="Queue cleared today, percent" />
                </div>
                <Text size="sm" color="muted">13 of a 20-record day is shown on the bounded gauge; the second gauge hides its number.</Text>
              </Stack>
              <Stack gap={2} style={{ "min-width": 0 }}>
                <Text weight="semibold" as="h4">Review date</Text>
                <Calendar defaultValue={new Date(2026, 11, 23)} locale="en-GB" onChange={setReviewDate} aria-label="Review date" />
                <Text size="sm" color="muted">Opens on 23 December in en-GB; next review: {dateLabel()}.</Text>
              </Stack>
              <Accordion type="multiple" value={openSections()} onValueChange={setOpenSections}>
                <AccordionItem value="how">
                  <AccordionTrigger>How review works</AccordionTrigger>
                  <AccordionContent>Select records, open the first one, and assign it. The table, popover and drawer all read the same host state.</AccordionContent>
                </AccordionItem>
                <AccordionItem value="escalate">
                  <AccordionTrigger>Escalations</AccordionTrigger>
                  <AccordionContent>Urgent records older than five days go to the duty lead. Nothing escalates itself from this desk.</AccordionContent>
                </AccordionItem>
                <AccordionItem value="data">
                  <AccordionTrigger>Data handling</AccordionTrigger>
                  <AccordionContent>Customer details stay in this queue. Exports include the record id and subject only.</AccordionContent>
                </AccordionItem>
              </Accordion>
              <Text size="sm" color="muted">Open sections (controlled): {openSections().join(", ") || "none"}.</Text>
            </Stack>
          </GridItem>
        </Grid>

        <Drawer open={drawerOpen()} onOpenChange={setDrawerOpen} side="end"
          trigger={<Button variant="secondary" onClick={() => { setActiveId(records()[0].id); setDrawerOpen(true); }}>Open record</Button>}
          title={active().customer} description={`${active().subject} · ${active().priority} · ${active().age} days old`}
          actions={<>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>Close</Button>
            <Button onClick={assignActive}>Assign to me</Button>
          </>}>
          <Stack gap={3} style={{ "min-width": 0 }}>
            <Text>{active().detail}</Text>
            <NumberField label="Daily capacity (locked)" value={20} readOnly min={0} max={20} />
            <Choicebox label="Escalation route (locked until triage)" disabled defaultValue={["standard"]}
              options={[
                { value: "standard", label: "Standard", description: "Reply within one working day." },
                { value: "duty", label: "Duty lead", description: "Urgent and older than five days." },
              ]} />
            <Timeline position="right" size="large" aria-label={`History for ${active().customer}`}>
              <TimelineItem size="small">
                <TimelineSeparator><TimelineDot color="primary"><Icon name="file-text" size="xs" /></TimelineDot></TimelineSeparator>
                <TimelineOppositeContent><Text size="sm" color="muted">Mon 09:12</Text></TimelineOppositeContent>
                <TimelineContent><Text weight="semibold">Record opened</Text><Text size="sm" color="muted">Submitted through the help form.</Text></TimelineContent>
              </TimelineItem>
              <TimelineItem size="large">
                <TimelineSeparator><TimelineDot color="warning"><Icon name="triangle-alert" size="xs" /></TimelineDot></TimelineSeparator>
                <TimelineOppositeContent><Text size="sm" color="muted">Tue 14:40</Text></TimelineOppositeContent>
                <TimelineContent><Text weight="semibold">Priority raised</Text><Text size="sm" color="muted">A second message arrived from the customer.</Text></TimelineContent>
              </TimelineItem>
              <TimelineItem>
                <TimelineSeparator><TimelineDot color="success"><Icon name="check" size="xs" /></TimelineDot></TimelineSeparator>
                <TimelineOppositeContent><Text size="sm" color="muted">Today</Text></TimelineOppositeContent>
                <TimelineContent><Text weight="semibold">Waiting on review</Text><Text size="sm" color="muted">This drawer is the review.</Text></TimelineContent>
              </TimelineItem>
            </Timeline>
            <ButtonLink href="#/blocks" variant="secondary" size="sm" shape="pill" fullWidth
              prefix={<Icon name="file-text" size="sm" />} suffix={<Icon name="arrow-right" size="sm" />}>
              Open the full record
            </ButtonLink>
            <Note tone="neutral" title={`Status: ${active().status}`}>Assigning changes the table row, the view filter and this note together.</Note>
          </Stack>
        </Drawer>
      </Stack>
    </div>
  );
}
