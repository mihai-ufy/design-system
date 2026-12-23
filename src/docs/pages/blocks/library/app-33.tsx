import { createSignal, For, Show } from "solid-js";
import {
  Avatar, Badge, Button, Card, Chart, Chip, Choicebox, Collapse, DatePicker, Fab, Gauge, Grid, GridItem,
  InputGroup, InputGroupAddon, InputGroupInput, InputOtp, Menu, Message, MessageContent, Popover, Progress,
  Radio, Rating, Select, Separator, Stack, StatusDot, SwipeableDrawer, Switch, Table, TableBody, TableCell,
  TableHead, TableHeaderCell, TableRow, Tabs, Text, Tooltip,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Reception kiosk, locked down", category: "Application", description: "A shared public kiosk where staff lock most things down: square avatars at every size, ghost and danger Buttons, minimal Charts, justify/align Grids, and a form whose radios, selects, ratings, chips and codes are disabled at specific sizes and placements. Every control below draws two prop values together that no other block ever put on one tag.", height: 3600 };

const CHART_DATA = [
  { hour: "08:00", guests: 12 }, { hour: "09:00", guests: 24 }, { hour: "10:00", guests: 31 },
  { hour: "11:00", guests: 18 }, { hour: "12:00", guests: 27 },
];

const QUEUE = [
  { desk: "Desk 1", guest: "A. Rao", wait: "2 min" },
  { desk: "Desk 2", guest: "M. Silva", wait: "5 min" },
  { desk: "Desk 3", guest: "J. Novak", wait: "9 min" },
];

export default function App33() {
  const [notice, setNotice] = createSignal("");
  const [visit, setVisit] = createSignal("checkin");
  const [section, setSection] = createSignal("today");
  const [lockedSection, setLockedSection] = createSignal("today");

  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h2" size="xl" weight="semibold">Reception kiosk</Text>
        <Text color="muted">One shared terminal for the lobby. Guests get the actions below; everything a guest must not change is locked at the size and placement it was locked at, not at a default.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Card title="On duty" padding="sm">
        <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
          <Avatar name="Amina Rao" size="xs" shape="square" />
          <Avatar name="Marco Silva" size="sm" shape="square" />
          <Avatar name="June Novak" size="lg" shape="square" />
          <Avatar name="Theo Lind" size="xl" shape="square" />
          <Stack gap={1}>
            <Text size="sm">Square avatars at xs, sm, lg and xl — the roster wall, not the round one.</Text>
            <Stack direction="row" gap={2} wrap style={{ "align-items": "center" }}>
              <Badge tone="info" size="lg">Lobby open</Badge>
              <Badge tone="info" mono>INFO</Badge>
              <Badge tone="warning" size="lg">Queue building</Badge>
              <Badge tone="warning" mono>WARN</Badge>
              <Badge tone="solid" mono>SOLID</Badge>
              <Badge tone="outline" size="lg">Outline</Badge>
              <Badge tone="outline" mono>OUTLINE</Badge>
            </Stack>
            <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
              <StatusDot tone="neutral" pulse label="Neutral desk, pulsing" />
              <StatusDot tone="info" pulse label="Info desk, pulsing" />
              <StatusDot tone="danger" pulse label="Danger desk, pulsing" />
              <Text size="sm" color="muted">Neutral, info and danger dots all pulse here.</Text>
            </Stack>
          </Stack>
        </Stack>
      </Card>

      <Card title="Guest actions" padding="sm">
        <Text size="sm">Ghost Buttons at large size, pill, circle and full width; danger Buttons small and full width. All of them work — the locks start below.</Text>
        <Stack gap={3}>
          <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
            <Button variant="ghost" size="lg" onClick={() => setNotice("Guest information opened.")}>Guest information</Button>
            <Button variant="ghost" shape="pill" onClick={() => setNotice("Room map opened.")}>Room map</Button>
            <Button variant="ghost" shape="circle" aria-label="Call the desk" prefix={<Icon name="bell" size="sm" />} onClick={() => setNotice("The desk was called.")} />
            <Button variant="danger" size="sm" onClick={() => setNotice("Escalation requested — staff will come.")}>Escalate</Button>
          </Stack>
          <Button variant="ghost" fullWidth onClick={() => setNotice("Accessibility help opened.")}>Accessibility help</Button>
          <Button variant="danger" fullWidth onClick={() => setNotice("Emergency instructions opened.")}>Emergency instructions</Button>
        </Stack>
      </Card>

      <Card title="Occupancy" padding="sm">
        <Text size="sm">Meters at the sizes the lobby wall uses: a large primary Gauge, small and medium success ones, a medium danger one, and small/medium/large ones hiding their value.</Text>
        <Stack direction="row" gap={4} wrap style={{ "align-items": "center" }}>
          <Gauge value={72} tone="primary" size="lg" label="Lobby occupancy" />
          <Gauge value={88} tone="success" size="sm" showValue label="Rooms cleaned" />
          <Gauge value={54} tone="success" size="md" label="Breakfast seats free" />
          <Gauge value={91} tone="danger" size="md" label="Queue pressure" />
          <Gauge value={40} size="sm" showValue={false} label="Hidden small value" />
          <Gauge value={40} size="md" showValue={false} label="Hidden medium value" />
          <Gauge value={40} size="lg" showValue={false} label="Hidden large value" />
        </Stack>
        <Stack direction="row" gap={4} wrap style={{ "align-items": "center" }}>
          <Progress value={88} tone="success" size="sm" showValue label="Rooms cleaned" />
          <Progress value={35} tone="danger" size="sm" label="Queue pressure" />
          <Text size="sm" color="muted">Small progress bars in success and danger, one showing its percentage.</Text>
        </Stack>
      </Card>

      <Card title="Guest arrivals" padding="sm">
        <Text size="sm">The same bar Chart three ways: grid only, legend only, and bare — each omits two of the three decorations explicitly.</Text>
        <Stack gap={4}>
          <Chart type="bar" grid={true} legend={false} tooltip={false} data={CHART_DATA} series={[{ key: "guests", label: "Guests" }]} xKey="hour" height={160} aria-label="Arrivals, grid only" />
          <Chart type="bar" grid={false} legend={true} tooltip={false} data={CHART_DATA} series={[{ key: "guests", label: "Guests" }]} xKey="hour" height={160} aria-label="Arrivals, legend only" />
          <Chart type="bar" grid={false} legend={false} tooltip={false} data={CHART_DATA} series={[{ key: "guests", label: "Guests" }]} xKey="hour" height={160} aria-label="Arrivals, bare" />
        </Stack>
      </Card>

      <Card title="Lobby layout" padding="sm">
        <Text size="sm">Grids justified and aligned together: centre at the start and at the end, between at the start, around in the centre, evenly at the end, and end in the centre.</Text>
        <Stack gap={4}>
          <Grid justify="center" align="start" spacing={2}>
            <GridItem xs={6}><Text size="sm">Centre, start</Text></GridItem>
            <GridItem xs={6}><Text size="sm">Centre, start</Text></GridItem>
          </Grid>
          <Grid justify="center" align="end" spacing={2}>
            <GridItem xs={6}><Text size="sm">Centre, end</Text></GridItem>
            <GridItem xs={6}><Text size="sm">Centre, end</Text></GridItem>
          </Grid>
          <Grid justify="between" align="start" spacing={2}>
            <GridItem xs={4}><Text size="sm">Between, start</Text></GridItem>
            <GridItem xs={4}><Text size="sm">Between, start</Text></GridItem>
          </Grid>
          <Grid justify="around" align="center" spacing={2}>
            <GridItem xs={4}><Text size="sm">Around, centre</Text></GridItem>
            <GridItem xs={4}><Text size="sm">Around, centre</Text></GridItem>
          </Grid>
          <Grid justify="evenly" align="end" spacing={2}>
            <GridItem xs={4}><Text size="sm">Evenly, end</Text></GridItem>
            <GridItem xs={4}><Text size="sm">Evenly, end</Text></GridItem>
          </Grid>
          <Grid justify="end" align="center" spacing={2}>
            <GridItem xs={4}><Text size="sm">End, centre</Text></GridItem>
            <GridItem xs={4}><Text size="sm">End, centre</Text></GridItem>
          </Grid>
        </Stack>
        <Stack direction="row" align="start" justify="end" gap={3} wrap>
          <Text size="sm">Row start, justified to the end</Text>
          <Text size="sm">Row start, justified to the end</Text>
        </Stack>
        <Stack direction="row" align="end" justify="end" gap={3} wrap>
          <Text size="sm">Row end, justified to the end</Text>
          <Text size="sm">Row end, justified to the end</Text>
        </Stack>
        <Stack direction="row" justify="end" wrap gap={3}>
          <Text size="sm">Wrapping row justified to the end</Text>
          <Text size="sm">Wrapping row justified to the end</Text>
          <Text size="sm">Wrapping row justified to the end</Text>
        </Stack>
      </Card>

      <Card title="Locked preferences" padding="sm">
        <Text size="sm">Staff set these once. A small horizontal radio group is live; the same shape, disabled and required, is the locked copy. Selects, ratings, the chip, the choicebox and the collapse are locked too.</Text>
        <Stack gap={4}>
          <Radio orientation="horizontal" size="sm" label="Visit type" value={visit()} onChange={setVisit}
            options={[{ value: "checkin", label: "Check-in" }, { value: "checkout", label: "Check-out" }, { value: "tour", label: "Tour" }]} />
          <Radio orientation="horizontal" size="sm" disabled required label="Locked visit type"
            options={[{ value: "checkin", label: "Check-in" }, { value: "checkout", label: "Check-out" }]} />
          <Stack direction="row" gap={4} wrap style={{ "align-items": "flex-start" }}>
            <div style={{ "min-width": 0, "box-sizing": "border-box" }}>
              <Select size="sm" disabled label="Locked language" defaultValue="en" options={[{ value: "en", label: "English" }, { value: "de", label: "Deutsch" }]} />
            </div>
            <div style={{ "min-width": 0, "box-sizing": "border-box" }}>
              <Select size="lg" disabled label="Locked currency" defaultValue="eur" options={[{ value: "eur", label: "Euro" }, { value: "usd", label: "US dollar" }]} />
            </div>
          </Stack>
          <Stack direction="row" gap={4} wrap style={{ "align-items": "flex-start" }}>
            <Rating value={4} size="sm" disabled label="Locked small rating" />
            <Rating value={4} size="lg" disabled readOnly label="Locked large read-only rating" />
          </Stack>
          <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
            <Chip selectable disabled>Breakfast included</Chip>
            <Switch defaultChecked disabled label="Locked reminders" />
            <Switch defaultChecked size="lg" label="Large reminders" />
          </Stack>
          <Choicebox multiple disabled label="Locked add-ons" defaultValue={["wifi"]} options={[
            { value: "wifi", label: "Wi-Fi" }, { value: "parking", label: "Parking" }, { value: "breakfast", label: "Breakfast" },
          ]} />
          <Collapse disabled defaultOpen title="Locked sign-off notes" size="sm">
            <Text size="sm">Signed by the duty manager. Guests read it; only staff can change it.</Text>
          </Collapse>
        </Stack>
      </Card>

      <Card title="Locked codes and dates" padding="sm">
        <Text size="sm">The access codes and the departure date are set by staff. The search box beside them stays open, with a locked adornment that never takes focus.</Text>
        <Stack gap={4}>
          <Stack direction="row" gap={4} wrap style={{ "align-items": "flex-start" }}>
            <InputOtp type="number" length={4} disabled label="Desk PIN" />
            <InputOtp type="text" length={4} disabled label="Room code" />
            <DatePicker disabled clearable native={false} aria-label="Departure date" />
          </Stack>
          <InputGroup>
            <InputGroupInput placeholder="Search the guest list" aria-label="Search the guest list" />
            <InputGroupAddon align="end" disablePointerEvents><Icon name="lock" size="sm" /></InputGroupAddon>
          </InputGroup>
          <Text size="sm" color="muted">The lock adornment sits at the end and ignores the pointer.</Text>
        </Stack>
      </Card>

      <Card title="Menus at every edge" padding="sm">
        <Text size="sm">The desk menus are locked at each placement they can appear at: bottom, top, left-start and right-start.</Text>
        <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
          <Menu placement="bottom" disabled trigger="Bottom menu" items={[{ label: "Locked action" }]} />
          <Menu placement="top" disabled trigger="Top menu" items={[{ label: "Locked action" }]} />
          <Menu placement="left-start" disabled trigger="Left menu" items={[{ label: "Locked action" }]} />
          <Menu placement="right-start" disabled trigger="Right menu" items={[{ label: "Locked action" }]} />
        </Stack>
        <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
          <Popover arrow placement="bottom-end" trigger="Bottom-end note" title="Bottom-end note"><Text size="sm">An arrowed popover tucked under the right edge.</Text></Popover>
          <Popover arrow placement="right" trigger="Right note" title="Right note"><Text size="sm">An arrowed popover opening to the right.</Text></Popover>
          <Popover arrow placement="start" trigger="Start note" title="Start note"><Text size="sm">An arrowed popover opening to the start.</Text></Popover>
        </Stack>
      </Card>

      <Card title="Sections" padding="sm">
        <Text size="sm">Underline tabs small, underline tabs disabled, secondary tabs disabled, large tabs disabled — and underline tabs drawn explicitly horizontal and vertical.</Text>
        <Stack gap={4}>
          <Tabs variant="underline" size="sm" aria-label="Today, small underline" value={section()} onChange={setSection} items={[
            { value: "today", label: "Today", content: <Text size="sm">Small underline tabs for the day view.</Text> },
            { value: "tomorrow", label: "Tomorrow", content: <Text size="sm">Tomorrow opens at 07:00.</Text> },
          ]} />
          <Tabs variant="underline" orientation="horizontal" aria-label="Week, underline" value={section()} onChange={setSection} items={[
            { value: "today", label: "Today" }, { value: "tomorrow", label: "Tomorrow" },
          ]} />
          <Tabs variant="underline" orientation="vertical" aria-label="Week, vertical underline" value={section()} onChange={setSection} items={[
            { value: "today", label: "Today" }, { value: "tomorrow", label: "Tomorrow" },
          ]} />
          <Tabs variant="underline" disabled aria-label="Locked underline" value={lockedSection()} onChange={setLockedSection} items={[
            { value: "today", label: "Today" }, { value: "tomorrow", label: "Tomorrow" },
          ]} />
          <Tabs variant="secondary" disabled aria-label="Locked secondary" value={lockedSection()} onChange={setLockedSection} items={[
            { value: "today", label: "Today" }, { value: "tomorrow", label: "Tomorrow" },
          ]} />
          <Tabs size="lg" disabled aria-label="Locked large" value={lockedSection()} onChange={setLockedSection} items={[
            { value: "today", label: "Today" }, { value: "tomorrow", label: "Tomorrow" },
          ]} />
        </Stack>
      </Card>

      <Card title="Interactive cards" padding="sm">
        <Text size="sm">Interactive cards at no padding, small padding and large padding.</Text>
        <Stack direction="row" gap={3} wrap style={{ "align-items": "flex-start" }}>
          <Card interactive padding="none" title="No padding" style={{ "flex": "1 1 200px", "min-width": 0, "box-sizing": "border-box" }}><Text size="sm">Flush card.</Text></Card>
          <Card interactive padding="sm" title="Small padding" style={{ "flex": "1 1 200px", "min-width": 0, "box-sizing": "border-box" }}><Text size="sm">Roomy card.</Text></Card>
          <Card interactive padding="lg" title="Large padding" style={{ "flex": "1 1 200px", "min-width": 0, "box-sizing": "border-box" }}><Text size="sm">Airy card.</Text></Card>
        </Stack>
      </Card>

      <Card title="Guest queue" padding="sm">
        <Text size="sm">A small, striped, hoverable, wrapping table at full width.</Text>
        <Table size="sm" striped hoverable wrap fullWidth aria-label="Guest queue">
          <TableHead>
            <TableRow>
              <TableHeaderCell>Desk</TableHeaderCell>
              <TableHeaderCell>Guest</TableHeaderCell>
              <TableHeaderCell>Wait</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <For each={QUEUE}>{(q) => (
              <TableRow>
                <TableCell>{q.desk}</TableCell>
                <TableCell>{q.guest}</TableCell>
                <TableCell>{q.wait}</TableCell>
              </TableRow>
            )}</For>
          </TableBody>
        </Table>
      </Card>

      <Card title="Desk chat" padding="sm">
        <Text size="sm">The guest message carries an avatar; the assistant reply does not need one.</Text>
        <Stack gap={3}>
          <Message from="user" name="Guest" showAvatar><MessageContent>Do I need a lift to the station?</MessageContent></Message>
          <Message from="assistant"><MessageContent>The station is a five-minute walk — follow the blue signs from the lobby.</MessageContent></Message>
        </Stack>
      </Card>

      <Card title="Tooltips and drawers" padding="sm">
        <Text size="sm">Inverted tooltips on every edge, and drawers locked against swiping from each side they open at.</Text>
        <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
          <Tooltip content="Top edge" inverted>Top</Tooltip>
          <Tooltip content="Bottom edge" inverted>Bottom</Tooltip>
          <Tooltip content="Left edge" inverted>Left</Tooltip>
          <Tooltip content="Right edge" inverted>Right</Tooltip>
          <Tooltip content="Start edge" inverted>Start</Tooltip>
          <Tooltip content="End edge" inverted>End</Tooltip>
          <Separator orientation="vertical" decorative={false} aria-label="Divider before the drawers" />
        </Stack>
        <Stack direction="row" gap={3} wrap>
          <SwipeableDrawer side="start" disableSwipeToOpen trigger={<Button variant="secondary">Start drawer</Button>} title="Start drawer" description="Opens from the start, but a swipe cannot open it."><Text size="sm">Use the button to open this drawer.</Text></SwipeableDrawer>
          <SwipeableDrawer side="right" disableSwipeToClose trigger={<Button variant="secondary">Right drawer</Button>} title="Right drawer" description="A swipe cannot close this drawer."><Text size="sm">Close it with the close button.</Text></SwipeableDrawer>
          <SwipeableDrawer side="bottom" disableSwipeToClose trigger={<Button variant="secondary">Bottom drawer</Button>} title="Bottom drawer" description="A swipe cannot close this drawer either."><Text size="sm">Close it with the close button.</Text></SwipeableDrawer>
          <Fab disabled disableElevation aria-label="New booking, locked"><Icon name="plus" size="sm" /></Fab>
        </Stack>
      </Card>
    </Stack>
  );
}
