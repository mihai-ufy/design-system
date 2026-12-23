import { For, Show, createMemo, createSignal } from "solid-js";
import {
  AppBar, Avatar, Badge, Button, ButtonGroup, Calendar, Card, CardMedia, Chip, Container, DatePicker, Drawer, Fab,
  Gauge, Grid, GridItem, IconButton, InputOtp, Item, ItemContent, ItemDescription, ItemMedia, ItemTitle, Link, Menu,
  Modal, NativeSelect, Paper, Popover, Progress, Radio, Rating, Scroller, Select, Skeleton, Spinner, SpeedDial, Stack,
  StatusDot, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow, Tabs, Text, Textarea, ThemeSwitcher,
  Timeline, TimelineContent, TimelineDot, TimelineItem, TimelineOppositeContent, TimelineSeparator,
  Tooltip,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Clinic day", category: "Application", description: "One clinic day: vertical tabs for schedule, patients and rooms, Monday-first calendars, physical left and right drawers, and dials that expand sideways and down.", height: 3400 };

interface Patient { id: number; time: string; name: string; room: string; reason: string; wait: number; status: "Waiting" | "Checked in" | "Seen"; }
const PATIENTS: Patient[] = [
  { id: 1, time: "09:00", name: "Marta Silva", room: "Room 1", reason: "Annual check-up", wait: 12, status: "Waiting" },
  { id: 2, time: "09:20", name: "Jonas Weber", room: "Room 2", reason: "Blood pressure review", wait: 8, status: "Checked in" },
  { id: 3, time: "09:40", name: "Priya Nair", room: "Room 3", reason: "Ultrasound referral", wait: 21, status: "Waiting" },
  { id: 4, time: "10:00", name: "Tomas Kral", room: "Room 1", reason: "Vaccination", wait: 5, status: "Seen" },
];
const EVENTS = [
  { time: "08:30", title: "Morning handover", detail: "Two urgent referrals handed over, both already booked into Room 1." },
  { time: "09:15", title: "Room 3 ready", detail: "Ultrasound machine calibrated and the referral pack filed." },
  { time: "09:45", title: "Waiting room full", detail: "Four people waiting; the nurse is moving the 10:00 slot forward." },
];
const ROOMS = [
  { name: "Room 1", use: "GP consultations", img: "https://picsum.photos/seed/clinic-room-1/640/360", fit: "scale-down" as const, booked: 82, tone: "success" as const, label: "Room 1 free at 10:20" },
  { name: "Room 2", use: "Nursing and dressings", img: "https://picsum.photos/seed/clinic-room-2/640/360", fit: "fill" as const, booked: 64, tone: "info" as const, label: "Room 2 free at 10:40" },
  { name: "Room 3", use: "Ultrasound", img: "https://picsum.photos/seed/clinic-room-3/640/360", fit: "cover" as const, booked: 97, tone: "danger" as const, label: "Room 3 booked to noon" },
];
const ROOM_TYPES = [
  { value: "all", label: "All rooms" }, { value: "gp", label: "GP only" }, { value: "nursing", label: "Nursing only" }, { value: "scan", label: "Scanning only" },
];

export default function App16() {
  const [tab, setTab] = createSignal("schedule");
  const [date, setDate] = createSignal<Date | null>(new Date(2026, 11, 23));
  const [visitDate, setVisitDate] = createSignal<Date | null>(new Date(2026, 11, 24));
  const [selected, setSelected] = createSignal<Patient>(PATIENTS[0]);
  const [patientOpen, setPatientOpen] = createSignal(false);
  const [notesOpen, setNotesOpen] = createSignal(false);
  const [roomFilter, setRoomFilter] = createSignal("all");
  const [roomView, setRoomView] = createSignal("all");
  const [sort, setSort] = createSignal("time");
  const [detailOpen, setDetailOpen] = createSignal(false);
  const [cancelOpen, setCancelOpen] = createSignal(false);
  const [checkedIn, setCheckedIn] = createSignal<number[]>([2]);
  const [note, setNote] = createSignal("");
  const [code, setCode] = createSignal("");
  const [visitType, setVisitType] = createSignal("follow-up");
  const [notice, setNotice] = createSignal("Four appointments this morning, two rooms free before noon.");
  const [loading, setLoading] = createSignal(false);

  const waiting = createMemo(() => PATIENTS.filter((p) => !checkedIn().includes(p.id) && p.status !== "Seen").length);
  const visibleRooms = createMemo(() => roomFilter() === "all" ? ROOMS : ROOMS.filter((_, i) => (roomFilter() === "gp" && i === 0) || (roomFilter() === "nursing" && i === 1) || (roomFilter() === "scan" && i === 2)));
  const sorted = createMemo(() => {
    const list = [...PATIENTS];
    if (sort() === "wait") list.sort((a, b) => b.wait - a.wait);
    if (sort() === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  });
  const toggleCheckin = (p: Patient) => {
    const on = checkedIn().includes(p.id);
    setCheckedIn((ids) => (on ? ids.filter((x) => x !== p.id) : [...ids, p.id]));
    setNotice(on ? `${p.name} unchecked in.` : `${p.name} checked in for ${p.time} in ${p.room}.`);
  };
  const openPatient = (p: Patient) => { setSelected(p); setPatientOpen(true); };
  const refresh = () => {
    setLoading(true);
    setNotice("Refreshing the waiting list…");
    setTimeout(() => { setLoading(false); setNotice("Waiting list refreshed. No new arrivals."); }, 700);
  };

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Container maxWidth="xl" style={{ "max-width": "1120px", margin: "0 auto", "box-sizing": "border-box" }}>
        <Stack gap={4} style={{ "min-width": 0 }}>
          <AppBar position="static" color="secondary" variant="outlined" elevation={0} title="Harbour Clinic"
            actions={<>
              <Menu placement="left-start" aria-label="Room view" trigger={<span>Room view: {roomView()}</span>} items={[
                { type: "item", label: "All rooms", onSelect: () => { setRoomView("all"); setNotice("Showing all rooms."); } },
                { type: "item", label: "Busy rooms only", onSelect: () => { setRoomView("busy"); setNotice("Showing busy rooms only."); } },
                { type: "separator" },
                { type: "item", label: "Free before noon", onSelect: () => { setRoomView("free"); setNotice("Showing rooms free before noon."); } },
              ]} />
              <Tooltip content="Refresh the waiting list" placement="bottom">
                <IconButton aria-label="Refresh waiting list" variant="primary" shape="square" size="lg" onClick={refresh}><Icon name="refresh-cw" size="sm" /></IconButton>
              </Tooltip>
            </>}>
            <Stack direction="row" align="center" gap={2}><Avatar name="Harbour Clinic" size="xl" /><Text weight="semibold">Harbour Clinic</Text></Stack>
          </AppBar>

          <Stack gap={2} style={{ "min-width": 0 }}>
            <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
              <Text as="h1" size="2xl" weight="regular">Wednesday clinic day</Text>
              <Badge tone="solid" size="lg">4 appointments</Badge>
              <StatusDot tone={waiting() ? "warning" : "success"} pulse label={waiting() ? `${waiting()} waiting` : "No one waiting"} />
              <span style={{ flex: 1, "min-width": "8px" }} />
              <Show when={loading()} fallback={<Spinner color="muted" label="Waiting list ready" />}>
                <Spinner color="primary" size="lg" label="Refreshing waiting list" />
              </Show>
            </Stack>
            <Text as="h6">Schedule, patients and rooms in one place — the week starts on Monday here.</Text>
            <Text color="muted"><em>Times are local.</em> <Link href="#/blocks" color="success" underline="hover">See the day sheet</Link> or <Link href="#/blocks" color="danger" underline="none">report a delay</Link> for the waiting room.</Text>
            <Show when={notice()}>{(n) => <Text role="status" size="sm" color="primary">{n()}</Text>}</Show>
          </Stack>

          <Paper variant="elevation" elevation={0} square style={{ "box-sizing": "border-box", padding: "var(--ds-space-4)" }}>
            <Grid columns={12} spacing={2} justify="around" align="end">
              <GridItem xs={6} sm={3}>
                <Stack gap={1}><Text weight="semibold">Waiting</Text><Text size="2xl">{waiting()}</Text><Progress tone="danger" size="lg" value={waiting() * 25} showValue aria-label="Waiting list pressure" /></Stack>
              </GridItem>
              <GridItem xs={6} sm={3}>
                <Stack gap={1}><Text weight="semibold">Room 3</Text><Text size="2xl">97%</Text><Gauge tone="danger" size="sm" value={97} label="Room 3 booked" /></Stack>
              </GridItem>
              <GridItem xs={6} sm={3}>
                <Stack gap={1}><Text weight="semibold">Checked in</Text><Text size="2xl">{checkedIn().length} of 4</Text><Progress tone="success" size="lg" value={checkedIn().length * 25} showValue aria-label="Checked in" /></Stack>
              </GridItem>
              <GridItem xs={6} sm={3}>
                <Stack gap={1}><Text weight="semibold">Loading rooms</Text><Skeleton shape="rect" static height={28} /></Stack>
              </GridItem>
            </Grid>
          </Paper>

          <Stack direction="row" align="center" wrap gap={3} style={{ "min-width": 0 }}>
            <Select label="Room filter" size="lg" value={roomFilter()} onChange={(v) => setRoomFilter(v ?? "all")}
              options={ROOM_TYPES} />
            <NativeSelect aria-label="Sort patients" size="lg" value={sort()} onChange={(e) => setSort((e.target as HTMLSelectElement).value)}
              options={[{ value: "time", label: "By time" }, { value: "wait", label: "Longest wait" }, { value: "name", label: "By name" }]} />
            <span style={{ flex: 1, "min-width": "8px" }} />
            <SpeedDial direction="down" label="Day tools" actions={[
              { label: "Print day sheet", icon: <Icon name="file-text" size="sm" />, onClick: () => setNotice("Day sheet sent to the reception printer.") },
              { label: "Export list", icon: <Icon name="download" size="sm" />, onClick: () => setNotice("Patient list exported as a file.") },
            ]} />
          </Stack>

          <Tabs orientation="vertical" variant="secondary" size="lg" aria-label="Clinic sections" value={tab()} onChange={setTab} items={[
            { value: "schedule", label: "Schedule", content: (
              <Stack gap={4} style={{ "min-width": 0 }}>
                <Stack direction="row" align="start" wrap gap={4} style={{ "min-width": 0 }}>
                  <div style={{ "max-width": "300px", "min-width": 0, "box-sizing": "border-box" }}>
                    <Calendar value={date()} onChange={setDate} weekStart={1} min={new Date(2026, 11, 1)} max={new Date(2026, 11, 31)} aria-label="Clinic days in December" />
                  </div>
                  <Stack gap={3} style={{ "min-width": 0, "flex": 1 }}>
                    <DatePicker native={false} weekStart={1} locale="en-GB" value={visitDate()} onChange={setVisitDate} placeholder="Pick a visit day" aria-label="Visit day" />
                    <Text size="sm" color="muted">Monday-first calendar, December only. The visit day above uses the same week start.</Text>
                    <Radio orientation="horizontal" size="sm" label="Visit type" value={visitType()} onChange={setVisitType}
                      options={[{ value: "follow-up", label: "Follow-up" }, { value: "new", label: "New patient" }, { value: "review", label: "Review" }]} />
                  </Stack>
                </Stack>
                <Timeline position="alternate-reverse" size="small" aria-label="Morning events">
                  <For each={EVENTS}>{(e) => (
                    <TimelineItem>
                      <TimelineOppositeContent>{e.time}</TimelineOppositeContent>
                      <TimelineSeparator><TimelineDot variant="filled" color="primary" /></TimelineSeparator>
                      <TimelineContent><Text weight="semibold">{e.title}</Text><Text size="sm" color="muted">{e.detail}</Text></TimelineContent>
                    </TimelineItem>
                  )}</For>
                </Timeline>
              </Stack>
            ) },
            { value: "patients", label: "Patients", content: (
              <Stack gap={4} style={{ "min-width": 0 }}>
                <Table size="lg" striped hoverable wrap aria-label="Patients this morning">
                  <TableHead><TableRow>
                    <TableHeaderCell>Time</TableHeaderCell><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Room</TableHeaderCell><TableHeaderCell>Reason</TableHeaderCell><TableHeaderCell>Wait</TableHeaderCell><TableHeaderCell>Record</TableHeaderCell>
                  </TableRow></TableHead>
                  <TableBody><For each={sorted()}>{(p) => (
                    <TableRow>
                      <TableCell>{p.time}</TableCell><TableCell>{p.name}</TableCell><TableCell>{p.room}</TableCell><TableCell>{p.reason}</TableCell><TableCell>{p.wait} min</TableCell>
                      <TableCell><Button size="sm" variant="secondary" onClick={() => openPatient(p)}>Open record</Button></TableCell>
                    </TableRow>
                  )}</For></TableBody>
                </Table>
                <ul style={{ margin: 0, padding: 0, "list-style": "none", display: "grid", gap: "var(--ds-space-2)" }}>
                  <For each={sorted()}>{(p) => (
                    <Item as="li" variant="outline" size="sm">
                      <ItemMedia variant="icon"><Avatar name={p.name} size="sm" /></ItemMedia>
                      <ItemContent>
                        <ItemTitle>{p.time} · {p.name}</ItemTitle>
                        <ItemDescription>{p.reason} · {p.room} · waits {p.wait} min</ItemDescription>
                      </ItemContent>
                      <Button size="sm" variant={checkedIn().includes(p.id) ? "secondary" : "primary"} onClick={() => toggleCheckin(p)}>
                        {checkedIn().includes(p.id) ? "Undo check-in" : "Check in"}
                      </Button>
                    </Item>
                  )}</For>
                </ul>
              </Stack>
            ) },
            { value: "rooms", label: "Rooms", content: (
              <Stack gap={4} style={{ "min-width": 0 }}>
                <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
                  <Popover placement="left" title="Room 3 capacity" trigger="Room 3 capacity">
                    <Stack gap={2}><Text size="sm">Booked to noon. The next free slot is 12:30.</Text><Gauge tone="danger" size="md" value={97} label="Room 3 capacity" /></Stack>
                  </Popover>
                  <Chip size="lg" tone="outline" avatar={<Avatar name="Room 1" size="sm" />}>Room 1 · GP</Chip>
                  <Chip size="lg" tone="solid" selectable defaultSelected onSelectedChange={(on) => setNotice(on ? "Room 1 pinned to the top." : "Room 1 unpinned.")}>Room 1 pinned</Chip>
                </Stack>
                <Stack gap={4}>
                  <For each={visibleRooms()}>{(r) => (
                    <Card title={r.name} footer={<Text size="sm" color="muted">{r.use} · booked {r.booked}%</Text>}>
                      <CardMedia src={r.img} alt={`${r.name} in use`} title={r.name} height={160} objectFit={r.fit} />
                      <Stack direction="row" align="center" gap={2} style={{ "min-width": 0 }}>
                        <StatusDot tone={r.tone} label={r.label} />
                        <Text size="sm">{r.label}</Text>
                        <Rating size="lg" value={5} readOnly label={`Patient rating for ${r.name}`} />
                      </Stack>
                    </Card>
                  )}</For>
                </Stack>
              </Stack>
            ) },
          ]} />

          <Stack gap={4} style={{ "min-width": 0 }}>
            <Text as="h2" size="xl" weight="semibold">Check-in and notes</Text>
            <Stack direction="row" align="start" wrap gap={4} style={{ "min-width": 0 }}>
              <Stack gap={3} style={{ "min-width": 0, "flex": 1 }}>
                <Textarea label="Visit note" rows={4} resize="both" value={note()} onChange={(v) => setNote(v)} placeholder="What did the patient say, in plain words?" />
                <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
                  <Text weight="semibold">Room code</Text>
                  <InputOtp type="text" length={4} value={code()} onChange={setCode} onComplete={(v) => setNotice(`Room code ${v} accepted.`)} aria-label="Room code" />
                  <Button onClick={() => setNotice(note() ? "Visit note saved for the selected patient." : "Write a visit note first, then save it.")}>Save note</Button>
                </Stack>
                <Stack direction="row" align="center" wrap gap={3} style={{ "min-width": 0 }}>
                  <ButtonGroup orientation="vertical" label="Day actions">
                    <Button variant="secondary" onClick={() => setNotice("Day sheet printed.")}>Print day sheet</Button>
                    <Button variant="secondary" onClick={() => setNotice("Reminder sent to the waiting patients.")}>Send reminder</Button>
                    <Button variant="danger" onClick={() => setCancelOpen(true)}>Cancel next visit</Button>
                  </ButtonGroup>
                  <SpeedDial direction="left" label="Quick actions" actions={[
                    { label: "Add note", icon: <Icon name="pencil" size="sm" />, onClick: () => setNotice("A blank note is open below.") },
                    { label: "Call patient", icon: <Icon name="message-square" size="sm" />, onClick: () => setNotice(`Calling ${selected().name}…`) },
                    { label: "Book follow-up", icon: <Icon name="calendar" size="sm" />, onClick: () => setNotice(`Follow-up booked for ${selected().name}.`) },
                  ]} />
                  <Fab variant="rounded" color="secondary" size="sm" disableElevation aria-label="New appointment" onClick={() => setDetailOpen(true)}><Icon name="plus" size="sm" /></Fab>
                  <Fab variant="circular" color="default" size="sm" aria-label="Urgent help" onClick={() => setNotice("Nurse station paged.")}><Icon name="circle-alert" size="sm" /></Fab>
                </Stack>
                <Scroller orientation="vertical" label="Upcoming visits" style={{ "max-height": "180px", "box-sizing": "border-box" }}>
                  <Stack gap={2} style={{ padding: "var(--ds-space-2)" }}>
                    <For each={PATIENTS}>{(p) => <Text size="sm">{p.time} — {p.name} in {p.room} ({p.reason})</Text>}</For>
                  </Stack>
                </Scroller>
              </Stack>
              <Stack gap={2}>
                <Drawer side="left" open={patientOpen()} onOpenChange={setPatientOpen}
                  trigger={<Button variant="secondary">Patient record</Button>} title={selected().name} description={`${selected().time} · ${selected().room} · ${selected().reason}`}
                  actions={<Button variant="secondary" onClick={() => setPatientOpen(false)}>Close</Button>}>
                  <Stack gap={3}>
                    <Avatar name={selected().name} size="xl" />
                    <Text>Waiting {selected().wait} minutes. Status: {checkedIn().includes(selected().id) ? "checked in" : selected().status}.</Text>
                    <Rating value={4} precision={0.5} label={`Satisfaction for ${selected().name}`} onChange={(v) => setNotice(`${selected().name} rated ${v} out of 5.`)} />
                    <Button onClick={() => toggleCheckin(selected())}>{checkedIn().includes(selected().id) ? "Undo check-in" : "Check in"}</Button>
                  </Stack>
                </Drawer>
                <Drawer side="right" open={notesOpen()} onOpenChange={setNotesOpen}
                  trigger={<Button variant="secondary">Day notes</Button>} title="Day notes" description="Shared with the afternoon team."
                  actions={<Button variant="secondary" onClick={() => setNotesOpen(false)}>Close</Button>}>
                  <Stack gap={3}>
                    <Text>Room 3 needs a second clean before the afternoon list.</Text>
                    <Text size="sm" color="muted">The pharmacy delivery arrives at 12:15. Bring the new stock list to the afternoon handover.</Text>
                    <Button onClick={() => { setNotesOpen(false); setNotice("Day notes handed to the afternoon team."); }}>Hand over</Button>
                  </Stack>
                </Drawer>
              </Stack>
            </Stack>
          </Stack>

          <Modal size="lg" open={detailOpen()} onOpenChange={setDetailOpen} title="New appointment" description="Pick a room and a time. The patient gets a text confirmation."
            actions={<>
              <Button variant="secondary" onClick={() => setDetailOpen(false)}>Cancel</Button>
              <Button onClick={() => { setDetailOpen(false); setNotice("Appointment booked and confirmation sent."); }}>Book appointment</Button>
            </>}>
            <Stack gap={3}>
              <Text>Choose the visit day on the Schedule tab, then confirm here. Rooms free before noon are Room 1 and Room 2.</Text>
              <NativeSelect aria-label="Room" size="lg" options={[{ value: "1", label: "Room 1" }, { value: "2", label: "Room 2" }, { value: "3", label: "Room 3" }]} />
            </Stack>
          </Modal>
          <Modal size="sm" open={cancelOpen()} onOpenChange={setCancelOpen} title="Cancel the next visit?" description="The patient is told by text and the room is released."
            actions={<>
              <Button variant="secondary" onClick={() => setCancelOpen(false)}>Keep visit</Button>
              <Button variant="danger" onClick={() => { setCancelOpen(false); setNotice("Next visit cancelled and the room released."); }}>Cancel visit</Button>
            </>}>
            <Text size="sm">This cannot be undone from this screen. The patient can rebook from the confirmation text.</Text>
          </Modal>

          <Stack direction="row" align="center" wrap gap={3} style={{ "min-width": 0 }}>
            <ThemeSwitcher defaultValue="light" />
            <Text size="sm" color="muted">Harbour Clinic · Reception desk · Monday-first week</Text>
            <span style={{ flex: 1, "min-width": "8px" }} />
            <Link href="#/blocks" color="primary" underline="always" size="sm">All blocks</Link>
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
