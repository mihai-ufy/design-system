import { createSignal, Show } from "solid-js";
import {
  Badge, Card, Checkbox, List, ListItem, ListItemButton, ListItemText, NativeSelect, NumberField, Rating,
  Select, Stack, Switch, Text,
} from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Four at once", category: "Application", description: "A sign-off ledger where the last never-drawn combinations are four decisions on one tag: checkboxes that are mixed, locked, invalid and required (or checked, or preset, in the same four), and a list row that is dense, gutterless, disabled and selected at once. A boolean-quadruple audit of all 96 blocks left only these coherent quadruples — the rest are the same state written twice, or a state that contradicts itself. The rest of the ledger is supporting locked controls at their drawn sizes.", height: 1700 };

export default function App39() {
  const [notice, setNotice] = createSignal("");
  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h2" size="xl" weight="semibold">Four at once</Text>
        <Text color="muted">Every control below carries four decisions at once: what state it is in, whether it may move, whether it is wrong, and whether the form still needs it. Nothing here is waiting on a press — the four flags are the finding.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Card title="Four flags, one box" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Checkbox indeterminate disabled invalid required label="Mixed, locked, invalid and required"
            description="Partly done, frozen in place, flagged wrong, and still owed by the form." />
          <Checkbox checked disabled invalid required label="Checked, locked, invalid and required"
            description="Ticked by the host, frozen, flagged wrong, and still required." />
          <Checkbox defaultChecked disabled invalid required label="Preset on, locked, invalid and required"
            description="Starts checked, cannot move, flagged wrong, and the form still requires it." />
          <Checkbox size="sm" indeterminate disabled invalid required label="Small: mixed, locked, invalid and required"
            description="The same four flags at the small size, never drawn together before." />
          <Stack direction="row" gap={2} wrap style={{ "min-width": 0 }}>
            <Badge tone="danger">4 flags</Badge>
            <Badge tone="neutral">no press changes any of them</Badge>
          </Stack>
        </Stack>
      </Card>

      <Card title="The row that is all four" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <List aria-label="Sealed ledger">
            <ListItemButton dense disableGutters disabled selected onClick={() => setNotice("The sealed row is already the current one.")}>
              <ListItemText primary="Sealed entry — current" secondary="Dense, gutterless, disabled and selected: all four at once." />
            </ListItemButton>
            <ListItemButton dense disableGutters selected onClick={() => setNotice("The open row is the current one.")}>
              <ListItemText primary="Open entry — current" secondary="Dense, gutterless and selected, but still pressable." />
            </ListItemButton>
            <ListItem dense disableGutters disabled>
              <ListItemText primary="Sealed entry" secondary="Dense, gutterless and disabled, without selection." />
            </ListItem>
          </List>
          <Text size="sm" color="muted">The first row is the current one and cannot move: selection says where the reader is, and the other three flags say the row will not change.</Text>
        </Stack>
      </Card>

      <Card title="Flagged and locked, at size" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <NativeSelect size="lg" fullWidth invalid disabled aria-label="Billing region" defaultValue="eu"
            options={[{ value: "eu", label: "Europe" }, { value: "us", label: "United States" }, { value: "apac", label: "Asia-Pacific" }]} />
          <Text size="sm" color="muted">A disabled native select had never been drawn at all; this one is also invalid, large and full-width.</Text>
          <Select size="sm" disabled label="Payment terms" defaultValue="30" error="Locked by finance until the quote is approved."
            options={[{ value: "14", label: "14 days" }, { value: "30", label: "30 days" }, { value: "60", label: "60 days" }]} />
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <Rating size="lg" disabled readOnly value={4} label="Locked large read-only rating" />
            <NumberField size="lg" disabled readOnly label="Open tickets at handover" defaultValue={47} />
          </Stack>
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <Switch size="lg" checked disabled label="Auto-page on-call" />
            <Switch size="lg" defaultChecked disabled label="Large switch, preset on and locked" />
          </Stack>
        </Stack>
      </Card>

      <Text size="sm" color="muted">Four flags per tag is where the audit ends: beyond it, every further combination is the same state written twice, or a control asked to be open, checked or selected while disabled.</Text>
    </Stack>
  );
}
