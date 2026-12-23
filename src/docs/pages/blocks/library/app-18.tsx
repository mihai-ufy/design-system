import { Show, createSignal } from "solid-js";
import {
  Badge, Button, Card, Chip, CommandMenu, DataTable, DatePicker, Grid, GridItem, ImageList, Link, MobileStepper,
  NativeSelect, Note, Pagination, Paper, Progress, Separator, ShowMore, SpeedDial, SplitButton, Stack, StatusDot,
  Table, TableBody, TableCell, TableHead, TableHeaderCell, TablePagination, TableRow, Text, TextField, Timeline,
  TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineOppositeContent, TimelineSeparator, Tooltip,
  type DataTableColumn, type DataTableSort,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Parcel delivery day", category: "Application", description: "A courier's delivery day: a right-railed timeline of coloured stops, a quilted photo log, a right-expanding quick-action dial, a custom-buttoned delivery flow and uncontrolled pagination throughout.", height: 3600 };

const PHOTOS = [
  { src: "https://picsum.photos/seed/delivery-depot/640/480", alt: "Parcels sorted at the depot", title: "Depot sorting", subtitle: "06:12 · Bay 3", rows: 2, cols: 2, href: "#/blocks" },
  { src: "https://picsum.photos/seed/delivery-van/640/360", alt: "Delivery van loaded", title: "Van loaded", subtitle: "06:40", rows: 1, cols: 2 },
  { src: "https://picsum.photos/seed/delivery-door/640/360", alt: "Parcel at a front door", title: "Front door", subtitle: "08:15 · Stop 4", rows: 1, cols: 1 },
  { src: "https://picsum.photos/seed/delivery-gate/640/360", alt: "Parcel handed at a gate", title: "Gate handover", subtitle: "09:02 · Stop 6", rows: 1, cols: 1 },
  { src: "https://picsum.photos/seed/delivery-signature/640/360", alt: "Customer signing for a parcel", title: "Signed for", subtitle: "10:27 · Stop 9", rows: 1, cols: 2 },
  { src: "https://picsum.photos/seed/delivery-hub/640/480", alt: "Parcels at the hub", title: "Hub return", subtitle: "12:05", rows: 2, cols: 1 },
];

interface Stop { id: string; address: string; window: string; parcels: number; status: string }
const STOPS: Stop[] = [
  { id: "s1", address: "14 Harbour Lane", window: "08:00 – 09:00", parcels: 2, status: "Delivered" },
  { id: "s2", address: "3 Mill Street", window: "08:30 – 09:30", parcels: 1, status: "Delivered" },
  { id: "s3", address: "27 Quay Road", window: "09:00 – 10:00", parcels: 4, status: "Out for delivery" },
  { id: "s4", address: "9 Chapel Hill", window: "09:30 – 10:30", parcels: 1, status: "Held at gate" },
  { id: "s5", address: "112 North Quay", window: "10:00 – 11:00", parcels: 3, status: "Scheduled" },
  { id: "s6", address: "5 Ferry Wharf", window: "10:30 – 11:30", parcels: 2, status: "Scheduled" },
];
const stopColumns: DataTableColumn<Stop>[] = [
  { id: "address", header: "Address", sortable: true, wrap: true },
  { id: "window", header: "Window", sortable: true },
  { id: "parcels", header: "Parcels", sortable: true, align: "end", accessor: (r) => r.parcels },
  { id: "status", header: "Status", sortable: true, cell: (r) => <Badge size="sm" tone={r.status === "Delivered" ? "success" : r.status === "Scheduled" ? "neutral" : "warning"}>{r.status}</Badge> },
];

const NOTES = "The gate code changes every Monday and the lift at number 14 is out of order, so use the side stairs. Stop 4 was held because the recipient asked for a reattempt after lunch; the parcel is safe in the van. Rain is forecast for the last two stops, so the photo log uses the wide shots first.";

export default function App18() {
  const [notice, setNotice] = createSignal("Route updated: stop 4 moved after lunch.");
  const [step, setStep] = createSignal(1);
  const [date, setDate] = createSignal<Date | null>(new Date(2026, 11, 23));
  const [page, setPage] = createSignal(2);
  const [sort, setSort] = createSignal<DataTableSort>({ id: "window", direction: "asc" });
  const [menuOpen, setMenuOpen] = createSignal(false);
  const [vehicle, setVehicle] = createSignal("van-2");
  const [confirmed, setConfirmed] = createSignal(false);
  const prev = () => { if (step() > 0) setStep(step() - 1); };
  const next = () => { if (step() < 2) setStep(step() + 1); };

  return (
    <div style={{ padding: "var(--ds-space-4)", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={3}>
        <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "var(--ds-space-3)" }}>
          <Text as="h1" size="xl" weight="semibold">Parcel delivery day</Text>
          <Badge size="sm" tone="info">Van 2</Badge>
          <StatusDot tone="success" label="On schedule" />
          <span style={{ "margin-inline-start": "auto", display: "flex", "align-items": "center", gap: "var(--ds-space-2)" }}>
            <Tooltip content="Windows are local times. A held stop stays in the route until it is delivered or reattempted." openDelay={400} closeDelay={150}>
              <Button aria-label="About delivery windows" shape="circle" size="sm" variant="secondary"><Icon name="info" size="sm" /></Button>
            </Tooltip>
            <Button variant="secondary" size="sm" onClick={() => setMenuOpen(true)}><Icon name="search" size="sm" /> Commands</Button>
          </span>
        </div>
        <Note tone="info" title="Route updated" icon={<Icon name="info" size="sm" />} onClose={() => setNotice("")}>
          <Show when={notice()} fallback="No route changes to report.">{notice()}</Show>
        </Note>

        <Grid columns={12} spacing={3}>
          <GridItem xs={12} md={7}>
            <Paper elevation={1} style={{ padding: "var(--ds-space-4)", "min-width": 0 }}>
              <Stack gap={3}>
                <Text weight="semibold">Today's events</Text>
                <Timeline position="right" size="large" aria-label="Delivery events today" style={{ "max-width": "520px" }}>
                  <TimelineItem>
                    <TimelineSeparator>
                      <TimelineDot color="primary"><Icon name="house" size="xs" /></TimelineDot>
                      <TimelineConnector />
                    </TimelineSeparator>
                    <TimelineOppositeContent><Text size="sm" color="muted">06:12</Text></TimelineOppositeContent>
                    <TimelineContent>
                      <Text weight="semibold">Parcels sorted at the depot</Text>
                      <Text size="sm" color="muted">42 parcels loaded for van 2, in stop order.</Text>
                    </TimelineContent>
                  </TimelineItem>
                  <TimelineItem>
                    <TimelineSeparator>
                      <TimelineConnector />
                      <TimelineDot color="success"><Icon name="check" size="xs" /></TimelineDot>
                      <TimelineConnector />
                    </TimelineSeparator>
                    <TimelineOppositeContent><Text size="sm" color="muted">08:15</Text></TimelineOppositeContent>
                    <TimelineContent>
                      <Text weight="semibold">First five stops delivered</Text>
                      <Text size="sm" color="muted">Signed for at the door at every stop.</Text>
                    </TimelineContent>
                  </TimelineItem>
                  <TimelineItem>
                    <TimelineSeparator>
                      <TimelineConnector />
                      <TimelineDot color="warning"><Icon name="triangle-alert" size="xs" /></TimelineDot>
                      <TimelineConnector />
                    </TimelineSeparator>
                    <TimelineOppositeContent><Text size="sm" color="muted">09:32</Text></TimelineOppositeContent>
                    <TimelineContent>
                      <Text weight="semibold">Stop 4 held at the gate</Text>
                      <Text size="sm" color="muted">Recipient asked for a reattempt after lunch. The parcel stays in the van.</Text>
                    </TimelineContent>
                  </TimelineItem>
                  <TimelineItem>
                    <TimelineSeparator>
                      <TimelineConnector />
                      <TimelineDot color="error"><Icon name="x" size="xs" /></TimelineDot>
                      <TimelineConnector />
                    </TimelineSeparator>
                    <TimelineOppositeContent><Text size="sm" color="muted">09:48</Text></TimelineOppositeContent>
                    <TimelineContent>
                      <Text weight="semibold">Depot gate scanner offline</Text>
                      <Text size="sm" color="muted">Scans recorded by hand until the hub restarts it.</Text>
                    </TimelineContent>
                  </TimelineItem>
                  <TimelineItem>
                    <TimelineSeparator>
                      <TimelineConnector />
                      <TimelineDot color="info"><Icon name="refresh-cw" size="xs" /></TimelineDot>
                      <TimelineConnector />
                    </TimelineSeparator>
                    <TimelineOppositeContent><Text size="sm" color="muted">10:05</Text></TimelineOppositeContent>
                    <TimelineContent>
                      <Text weight="semibold">Out for delivery: last six stops</Text>
                      <Text size="sm" color="muted">The route resumes from stop 5, in window order.</Text>
                    </TimelineContent>
                  </TimelineItem>
                  <TimelineItem>
                    <TimelineSeparator>
                      <TimelineConnector />
                      <TimelineDot variant="outlined" color="grey" />
                    </TimelineSeparator>
                    <TimelineOppositeContent><Text size="sm" color="muted">12:00</Text></TimelineOppositeContent>
                    <TimelineContent>
                      <Text weight="semibold">Return to the hub</Text>
                      <Text size="sm" color="muted">Uncollected parcels are counted and re-shelved.</Text>
                    </TimelineContent>
                  </TimelineItem>
                </Timeline>
              </Stack>
            </Paper>
          </GridItem>

          <GridItem xs={12} md={5}>
            <Stack gap={3}>
              <Card title="Photo log">
                <ImageList items={PHOTOS} variant="quilted" cols={4} rowHeight={150} gap={6} aria-label="Delivery photos" />
              </Card>
              <Card title="Delivery notes">
                <ShowMore collapsedHeight={80} moreLabel="Read full delivery notes" lessLabel="Hide delivery notes">
                  <Text size="sm">{NOTES} The full log is on the <Link href="#/blocks" color="inherit" underline="none">tracking page</Link> for the van.</Text>
                </ShowMore>
              </Card>
            </Stack>
          </GridItem>
        </Grid>

        <Grid columns={12} spacing={3}>
          <GridItem xs={12} md={5}>
            <Card title="Reschedule a delivery">
              <Stack gap={3}>
                <DatePicker value={date()} onChange={setDate} clearable weekStart={1} formatOptions={{ weekday: "long", day: "numeric", month: "long", year: "numeric" }} aria-label="New delivery date" />
                <TextField label="Delivery instructions" value="Leave at the side gate." onChange={() => undefined} />
                <NativeSelect aria-label="Vehicle" fullWidth={false} value={vehicle()} onChange={(e) => setVehicle(e.currentTarget.value)} options={[
                  { value: "van-1", label: "Van 1" }, { value: "van-2", label: "Van 2" }, { value: "bike", label: "Cargo bike" },
                ]} />
                <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "var(--ds-space-3)" }}>
                  <Chip size="sm">Gate code on Monday</Chip>
                  <Chip size="sm" tone="warning">Lift out of order</Chip>
                </div>
                <Button fullWidth onClick={() => setConfirmed(true)}>Confirm reschedule</Button>
                <Show when={confirmed()}>
                  <Text size="sm" color="success">Rescheduled for {date() ? date()!.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "no date"}.</Text>
                </Show>
              </Stack>
            </Card>
          </GridItem>

          <GridItem xs={12} md={7}>
            <Card title="Confirm the route">
              <Stack gap={3}>
                <Text size="sm" color="muted">{["Check the load order", "Confirm the gate codes", "Sign off the route"][step()]}</Text>
                <Progress value={((step() + 1) / 3) * 100} showValue label="Route checks" />
                <MobileStepper steps={3} variant="dots" defaultActiveStep={1} onChange={setStep}
                  backButton={<Button variant="secondary" size="sm" disabled={step() === 0} onClick={prev}>Back</Button>}
                  nextButton={<Button size="sm" disabled={step() === 2} onClick={next}>{step() === 2 ? "Finish" : "Next"}</Button>} />
                <div style={{ display: "flex", "flex-wrap": "wrap", gap: "var(--ds-space-3)", "align-items": "center" }}>
                  <SplitButton menuLabel="More delivery actions" items={[
                    { label: "Print route sheet", onSelect: () => setNotice("Route sheet printed.") },
                    { label: "Share route link", onSelect: () => setNotice("Route link copied.") },
                    { type: "separator" },
                    { label: "Report a problem", onSelect: () => setNotice("Problem reported to the hub.") },
                  ]} onClick={() => setNotice("Route sheet opened.")}>Open route sheet</SplitButton>
                  <SpeedDial label="Quick delivery actions" direction="right" actions={[
                    { label: "Message the hub", icon: <Icon name="message-square" size="sm" />, onClick: () => setNotice("Message to the hub drafted.") },
                    { label: "Call the recipient", icon: <Icon name="mail" size="sm" />, onClick: () => setNotice("Calling the recipient…") },
                    { label: "Re-sort stops", icon: <Icon name="refresh-cw" size="sm" />, onClick: () => setNotice("Stops re-sorted by window.") },
                  ]} />
                </div>
              </Stack>
            </Card>
          </GridItem>
        </Grid>

        <Card title="Stops">
          <Stack gap={3}>
            <DataTable columns={stopColumns} data={STOPS} getRowId={(r) => r.id} filterable filterPlaceholder="Filter by address..." sort={sort()} onSortChange={setSort} aria-label="Delivery stops" />
            <Separator />
            <Text weight="semibold">Route legs</Text>
            <div style={{ overflow: "auto", "min-width": 0 }}>
              <Table size="sm" plainHeaders fullWidth={false} caption="Legs between stops" aria-label="Route legs">
                <TableHead>
                  <TableRow>
                    <TableHeaderCell>Leg</TableHeaderCell>
                    <TableHeaderCell>Distance</TableHeaderCell>
                    <TableHeaderCell>Drive</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow><TableCell>Hub → 14 Harbour Lane</TableCell><TableCell>2.1 km</TableCell><TableCell>8 min</TableCell></TableRow>
                  <TableRow><TableCell>14 Harbour Lane → 3 Mill Street</TableCell><TableCell>0.6 km</TableCell><TableCell>3 min</TableCell></TableRow>
                  <TableRow><TableCell>3 Mill Street → 27 Quay Road</TableCell><TableCell>1.4 km</TableCell><TableCell>6 min</TableCell></TableRow>
                </TableBody>
              </Table>
            </div>
            <TablePagination count={STOPS.length} defaultPage={2} defaultPageSize={5} pageSizeOptions={[3, 5, 10]} onPageChange={(p) => setNotice(`Route legs page ${p}.`)} aria-label="Route legs pagination" />
            <Text weight="semibold">Failed deliveries</Text>
            <DataTable columns={stopColumns} data={[]} getRowId={(r) => r.id} emptyMessage={<Text size="sm" color="muted">No failed deliveries on this route yet. Held stops appear here once they miss their window.</Text>} aria-label="Failed deliveries" />
          </Stack>
        </Card>

        <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "var(--ds-space-3)" }}>
          <Pagination total={12} defaultPage={2} onChange={setPage} showLabels siblings={1} />
          <Text size="sm" color="muted">Photo log page {page()} of 12.</Text>
        </div>
      </Stack>

      <CommandMenu open={menuOpen()} onOpenChange={setMenuOpen} hotkey={false} emptyText="No delivery commands match that search." items={[
        { id: "reschedule", label: "Reschedule a delivery", group: "Route", onSelect: () => setNotice("Reschedule opened.") },
        { id: "photos", label: "Open the photo log", group: "Route", onSelect: () => setNotice("Photo log opened.") },
        { id: "hub", label: "Message the hub", group: "Contact", onSelect: () => setNotice("Message to the hub drafted.") },
      ]} />
    </div>
  );
}
