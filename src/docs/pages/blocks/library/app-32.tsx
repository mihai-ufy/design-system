import { createSignal, For, Show } from "solid-js";
import {
  Badge, Button, Card, Chart, Checkbox, Gauge, Item, Modal, Progress, Reasoning, Spinner, Stack,
  NumberField, Popover, Switch, SwipeableDrawer, Table, TableBody, TableCell, TableHead, TableHeaderCell,
  TableRow, Tabs, Text, Toggle, ToggleGroup,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Incident response desk", category: "Application", description: "One incident, INC-2041, with every control at its full specification at once: a large danger Badge, loading and full-width Buttons, a loading circle, a vertical large outline ToggleGroup, vertical secondary Tabs beside disabled ones, bar/area/line Charts each with grid and legend or tooltip, large danger and success meters, a large current-color Spinner, a large plain-header Table, a tri-state Checkbox, muted and disabled Items, a large close-free Modal, a swipe-locked SwipeableDrawer, and streaming Reasoning that auto-closes.", height: 2800 };

const SERVICES = [
  { name: "api-gateway", status: "Degraded", errors: "4.8%", owner: "Edge team" },
  { name: "checkout-api", status: "Down", errors: "31.2%", owner: "Payments" },
  { name: "inventory-sync", status: "Degraded", errors: "2.1%", owner: "Catalogue" },
  { name: "notify-worker", status: "Healthy", errors: "0.2%", owner: "Platform" },
];

const ERROR_DATA = [
  { hour: "10:00", errors: 12 }, { hour: "11:00", errors: 18 }, { hour: "12:00", errors: 41 },
  { hour: "13:00", errors: 96 }, { hour: "14:00", errors: 74 }, { hour: "15:00", errors: 38 },
];

const LATENCY_DATA = [
  { hour: "10:00", latency: 182 }, { hour: "11:00", latency: 196 }, { hour: "12:00", latency: 420 },
  { hour: "13:00", latency: 890 }, { hour: "14:00", latency: 640 }, { hour: "15:00", latency: 310 },
];

const REQUEST_DATA = [
  { hour: "10:00", requests: 4200 }, { hour: "11:00", requests: 4800 }, { hour: "12:00", requests: 5100 },
  { hour: "13:00", requests: 3900 }, { hour: "14:00", requests: 4600 }, { hour: "15:00", requests: 5200 },
];

export default function App32() {
  const [notice, setNotice] = createSignal("");
  const [escalating, setEscalating] = createSignal(false);
  const [paging, setPaging] = createSignal(false);
  const [confirm, setConfirm] = createSignal(false);
  const [evidence, setEvidence] = createSignal(false);
  const [thinking, setThinking] = createSignal(true);
  const [muted, setMuted] = createSignal(false);
  const [acknowledging, setAcknowledging] = createSignal(false);
  const [helpOpen, setHelpOpen] = createSignal(false);
  const [tab, setTab] = createSignal("overview");
  const [severities, setSeverities] = createSignal<string[]>(["sev1", "sev2"]);
  const [channel, setChannel] = createSignal<string | undefined>("slack");

  const escalate = () => {
    setEscalating(true);
    setTimeout(() => { setEscalating(false); setNotice("Escalated to the incident commander. The page and the Modal agree on INC-2041."); }, 1200);
  };
  const acknowledge = () => {
    setAcknowledging(true);
    setTimeout(() => { setAcknowledging(false); setNotice("Acknowledged. INC-2041 is owned until the next handover."); }, 1200);
  };
  const pageOnCall = () => {
    setPaging(true);
    setTimeout(() => { setPaging(false); setNotice("On-call paged. Acknowledge once the phone rings."); }, 1200);
  };

  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h2" color="danger" size="xl" weight="semibold">Checkout outage — INC-2041</Text>
        <Text color="muted">Every control below is drawn with three of its props at once, the combinations the other blocks only ever showed two at a time. Escalate, page, filter by severity, and open the evidence pack.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Stack direction="row" align="center" wrap gap={3} style={{ "align-items": "center" }}>
        <Badge mono size="lg" tone="danger">INC-2041</Badge>
        <Button variant="primary" size="lg" loading={escalating()} onClick={escalate}>Escalate</Button>
        <Button variant="danger" shape="pill" loading={paging()} prefix={<Icon name="bell" size="sm" />} onClick={pageOnCall}>Page on-call</Button>
        <Button shape="circle" size="lg" variant="danger" loading={paging()} prefix={<Icon name="bell" size="sm" />} aria-label="Page on-call from the circle button" onClick={pageOnCall} />
      </Stack>

      <Card title="Response" padding="sm">
        <Text size="sm">The actions run one at a time: <strong>Escalate</strong> is a large primary Button in its loading state, <strong>Page on-call</strong> a pill danger one, and the circle is a large loading icon-only Button. Acknowledge is the full-width large secondary one.</Text>
        <Stack gap={3}>
          <Button variant="secondary" size="lg" shape="pill" fullWidth loading={acknowledging()} onClick={acknowledge}>Acknowledge INC-2041</Button>
          <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
            <Popover arrow placement="top" open={helpOpen()} onOpenChange={setHelpOpen} trigger="What is INC-2041?" title="INC-2041">
              <Text size="sm">A checkout outage opened at 12:44. The popover is host-controlled: the readout beside it is the same open state.</Text>
            </Popover>
            <Text size="sm" color="muted">Help popover: {helpOpen() ? "open" : "closed"}.</Text>
          </Stack>
          <Stack direction="row" gap={3} wrap style={{ "align-items": "flex-start" }}>
            <div style={{ "flex": "1 1 260px", "min-width": 0, "box-sizing": "border-box" }}>
              <Text size="sm" weight="semibold">Severity in scope</Text>
              <ToggleGroup type="multiple" variant="outline" size="lg" orientation="vertical" aria-label="Severity in scope"
                items={[
                  { value: "sev1", label: "SEV-1 · Outage" },
                  { value: "sev2", label: "SEV-2 · Degraded" },
                  { value: "sev3", label: "SEV-3 · Minor" },
                ]}
                value={severities()} onChange={(v) => setSeverities(Array.isArray(v) ? v : v ? [v] : [])} />
            </div>
            <div style={{ "flex": "1 1 260px", "min-width": 0, "box-sizing": "border-box" }}>
              <Text size="sm" weight="semibold">Notify on</Text>
              <ToggleGroup type="single" variant="default" size="sm" orientation="horizontal" aria-label="Notify on"
                items={[
                  { value: "slack", label: "Slack" },
                  { value: "mail", label: "Mail" },
                  { value: "sms", label: "SMS" },
                ]}
                value={channel()} onChange={(v) => setChannel(typeof v === "string" ? v : undefined)} />
              <Text size="sm" color="muted">Notifying on: {channel() ?? "nothing"} · Severities: {severities().join(", ") || "none"}.</Text>
            </div>
          </Stack>
        </Stack>
      </Card>

      <Stack direction="row" gap={4} wrap style={{ "align-items": "flex-start" }}>
        <Card title="Impact" padding="sm" style={{ "flex": "1 1 340px", "min-width": 0, "box-sizing": "border-box" }}>
          <Text size="sm">The error-budget <strong>Gauge</strong> is large, danger-toned and shows its value; the remediation <strong>Progress</strong> is large, success-toned and shows its value too.</Text>
          <Stack direction="row" gap={4} wrap style={{ "align-items": "center" }}>
            <Gauge value={84} tone="danger" size="lg" showValue label="Error budget consumed" />
            <Stack gap={2}>
              <Text size="sm" weight="semibold">Remediation</Text>
              <Progress value={62} tone="success" size="lg" showValue label="Remediation progress" />
              <Text size="sm" color="muted">62% of the runbook is done.</Text>
            </Stack>
            <div style={{ "max-width": "300px", "min-width": 0, "box-sizing": "border-box" }}>
              <NumberField label="Open tickets" value={47} disabled readOnly size="lg" onChange={() => undefined} />
            </div>
          </Stack>
        </Card>
        <Card title="Restarting cache" padding="sm" style={{ "flex": "1 1 260px", "min-width": 0, "box-sizing": "border-box" }}>
          <Text size="sm">A determinate <strong>Spinner</strong> at large size in the current color, with its percentage shown.</Text>
          <Stack direction="row" gap={3} style={{ "align-items": "center" }}>
            <Spinner value={47} size="lg" color="current" showValue label="Restarting cache" />
            <Text size="sm">Cache restart at 47% — the ring, not a label, is the readout.</Text>
          </Stack>
        </Card>
      </Stack>

      <Card title="Error trend" padding="sm">
        <Chart type="bar" grid={true} legend={true} data={ERROR_DATA} series={[{ key: "errors", label: "Errors" }]} xKey="hour" height={220} aria-label="Errors per hour" />
      </Card>

      <Stack direction="row" gap={4} wrap style={{ "align-items": "flex-start" }}>
        <Card title="Latency" padding="sm" style={{ "flex": "1 1 340px", "min-width": 0, "box-sizing": "border-box" }}>
          <Chart type="area" grid={true} tooltip={true} data={LATENCY_DATA} series={[{ key: "latency", label: "Latency (ms)" }]} xKey="hour" height={200} aria-label="Latency per hour" />
        </Card>
        <Card title="Traffic" padding="sm" style={{ "flex": "1 1 340px", "min-width": 0, "box-sizing": "border-box" }}>
          <Chart type="line" legend={true} tooltip={true} data={REQUEST_DATA} series={[{ key: "requests", label: "Requests" }]} xKey="hour" height={200} aria-label="Requests per hour" />
        </Card>
      </Stack>

      <Card title="Sections" padding="sm">
        <Text size="sm">Vertical secondary Tabs at large size switch the readout; the postmortem set beside them is a disabled vertical small one — locked until the incident closes.</Text>
        <Stack direction="row" gap={4} wrap style={{ "align-items": "flex-start" }}>
          <div style={{ "min-width": 0, "box-sizing": "border-box" }}>
            <Tabs orientation="vertical" variant="secondary" size="lg" aria-label="Incident sections" value={tab()} onChange={setTab} items={[
              { value: "overview", label: "Overview", content: <Text size="sm">Checkout errors rose at 12:40 after the cache deploy. The gateway is degraded, not down.</Text> },
              { value: "impact", label: "Impact", content: <Text size="sm">31.2% of checkout calls failed at peak. No data loss; retries are safe.</Text> },
              { value: "timeline", label: "Timeline", content: <Text size="sm">12:40 deploy · 12:44 first alert · 12:52 cache restart started.</Text> },
            ]} />
          </div>
          <div style={{ "min-width": 0, "box-sizing": "border-box" }}>
            <Tabs orientation="vertical" size="sm" disabled aria-label="Postmortem, locked" items={[
              { value: "draft", label: "Draft" }, { value: "review", label: "Review" },
            ]} />
            <Text size="sm" color="muted">Postmortem stays disabled until INC-2041 closes.</Text>
          </div>
        </Stack>
      </Card>

      <Card title="Affected services" padding="sm">
        <Text size="sm">A large, full-width <strong>Table</strong> with plain headers — the service names read as code, not small caps.</Text>
        <Table size="lg" plainHeaders fullWidth striped hoverable wrap aria-label="Affected services">
          <TableHead>
            <TableRow>
              <TableHeaderCell>service</TableHeaderCell>
              <TableHeaderCell>status</TableHeaderCell>
              <TableHeaderCell>error_rate</TableHeaderCell>
              <TableHeaderCell>owner</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <For each={SERVICES}>{(s) => (
              <TableRow>
                <TableCell>{s.name}</TableCell>
                <TableCell>{s.status}</TableCell>
                <TableCell>{s.errors}</TableCell>
                <TableCell>{s.owner}</TableCell>
              </TableRow>
            )}</For>
          </TableBody>
        </Table>
      </Card>

      <Card title="Assistant analysis" padding="sm">
        <Text size="sm">The <strong>Reasoning</strong> panel starts open and streaming, and folds away by itself once thinking stops.</Text>
        <Stack gap={3}>
          <Reasoning defaultOpen streaming={thinking()} autoClose label="Assistant analysis">
            <Stack gap={1}>
              <Text size="sm">Correlating the 12:40 cache deploy with the error spike…</Text>
              <Text size="sm">Checking whether retries duplicate orders…</Text>
            </Stack>
          </Reasoning>
          <Button variant="secondary" onClick={() => setThinking(false)}>Finish analysis</Button>
        </Stack>
      </Card>

      <Card title="Notes" padding="sm">
        <Stack gap={2}>
          <Text as="span" mono color="muted" size="sm" truncate>2026-12-23T12:44:07Z ERROR checkout-api cache miss storm: 41,203 keys evicted in 90 seconds after deploy 8f3c2a1</Text>
          <Text as="p" color="warning" size="sm" weight="semibold" truncate>Error budget burns 8.4× the weekly rate — the large danger Gauge above is the same number.</Text>
        </Stack>
      </Card>

      <Card title="Actions" padding="sm">
        <ul style={{ margin: 0, padding: 0, display: "grid", gap: "var(--ds-space-2)", "list-style": "none" }}>
          <Item as="li" size="sm" variant="muted">
            <Icon name="shield" size="sm" /> War-room recording starts when the incident closes.
          </Item>
          <Item as="li" size="sm" variant="muted">
            <Icon name="clock" size="sm" /> Next update in 15 minutes, or sooner if the restart finishes.
          </Item>
        </ul>
        <Stack gap={3} style={{ "margin-top": "var(--ds-space-3)" }}>
          <Item as="button" disabled size="sm" variant="outline" style={{ "justify-self": "start" }}>
            <Icon name="users" size="sm" /> Open war-room
          </Item>
          <Text size="sm" color="muted">The war-room button is a disabled outline Item — it unlocks with the evidence pack.</Text>
        </Stack>
      </Card>

      <Stack direction="row" align="end" justify="between" gap={3} wrap style={{ "align-items": "flex-end" }}>
        <Checkbox label="All 4 services checked" checked indeterminate size="sm" onChange={() => setNotice("Some services are still unchecked — the dash says so.")} />
        <Switch label="Auto-page on-call" checked disabled size="lg" onChange={() => undefined} />
        <Toggle pressed={muted()} variant="outline" size="lg" onChange={setMuted} aria-label="Mute incident alerts">Mute alerts</Toggle>
      </Stack>

      <Stack direction="row" gap={3} wrap>
        <Button variant="secondary" onClick={() => setConfirm(true)}>Confirm escalation</Button>
        <SwipeableDrawer open={evidence()} onOpenChange={setEvidence} side="end" disableSwipeToOpen disableSwipeToClose
          trigger={<Button variant="secondary">Evidence pack</Button>} title="Evidence pack"
          description="Locked to swiping on both sides: open it with the button, close it with Close."
          actions={<Button variant="secondary" onClick={() => setEvidence(false)}>Close evidence</Button>}>
          <Stack gap={2}>
            <Text size="sm">Deploy diff 8f3c2a1, the 12:44 alert, and the cache eviction log are pinned here for the postmortem.</Text>
            <Text size="sm" color="muted">The drawer is host-controlled: its open state lives in this block, not in the panel.</Text>
          </Stack>
        </SwipeableDrawer>
      </Stack>

      <Modal open={confirm()} onOpenChange={setConfirm} size="lg" showClose={false} title="Escalate INC-2041?"
        description="The incident commander takes over. The current owner stays on the bridge until the handover is acknowledged."
        actions={<>
          <Button variant="secondary" onClick={() => setConfirm(false)}>Back</Button>
          <Button onClick={() => { setConfirm(false); setNotice("Escalation confirmed. The incident commander has the bridge."); }}>Escalate</Button>
        </>}>
        <Text size="sm">Severity: {severities().join(", ") || "none"} · Services: 4 affected · Evidence pack: {evidence() ? "open" : "closed"}.</Text>
      </Modal>
    </Stack>
  );
}
