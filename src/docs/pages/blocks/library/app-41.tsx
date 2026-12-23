import { createSignal, Show } from "solid-js";
import {
  Badge, Button, Card, Chart, Checkbox, Stack, SwipeableDrawer, Table, TableBody, TableCell, TableHead,
  TableHeaderCell, TableRow, Text, Tooltip,
} from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Six at once", category: "Application", description: "A sign-off ledger where the last never-drawn combinations are six decisions on one tag: a Checkbox carrying all six of its flags (checked, preset, mixed, locked, invalid and required), the five-flag box written out at both explicit sizes, a Table with all five of its flags at small and at medium, swipe-locked drawers opening on the physical left and right, and a bar Chart drawn with every axis on. A six-prop audit of all 98 blocks left only these coherent sixes — the rest are the same state written twice, or a disabled control asked to be open.", height: 1900 };

const LEDGER = [
  { id: "L-01", owner: "M. Okafor", status: "Sealed" },
  { id: "L-02", owner: "J. Lindqvist", status: "Sealed" },
  { id: "L-03", owner: "A. Rahman", status: "Sealed" },
];
const VOLUME = [
  { label: "Mon", filed: 12 }, { label: "Tue", filed: 19 }, { label: "Wed", filed: 15 },
  { label: "Thu", filed: 23 }, { label: "Fri", filed: 21 },
];

export default function App41() {
  const [notice, setNotice] = createSignal("");
  const [drawer, setDrawer] = createSignal<"left" | "right" | undefined>(undefined);
  const openDrawer = (side: "left" | "right") => { setDrawer(undefined); requestAnimationFrame(() => setDrawer(side)); };
  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h2" size="xl" weight="semibold">Six at once</Text>
        <Text color="muted">Every control below carries six decisions at once: what state it is in, whether it is partly done, whether it may move, whether it is wrong, whether the form still needs it, and the size it was sealed at. Nothing here is waiting on a press; the combination is the finding.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Card title="All six flags, one box" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Checkbox checked defaultChecked indeterminate disabled invalid required label="Checked, preset, mixed, locked, invalid and required"
            description="The only six-boolean tag in the catalog: checked and preset on, partly done, frozen in place, flagged wrong, and still owed by the form." />
          <Stack direction="row" gap={2} wrap>
            <Badge tone="danger">6 flags</Badge>
            <Badge tone="neutral">checked wins over preset</Badge>
            <Badge tone="neutral">no press changes any of them</Badge>
          </Stack>
        </Stack>
      </Card>

      <Card title="Five flags, at both explicit sizes" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Checkbox size="sm" checked indeterminate disabled invalid required label="Small: checked, mixed, locked, invalid and required"
            description="The five-flag box at the small size, never drawn together before." />
          <Checkbox size="md" checked indeterminate disabled invalid required label="Medium: checked, mixed, locked, invalid and required"
            description="The same five flags at the explicit medium size." />
          <Checkbox size="sm" defaultChecked indeterminate disabled invalid required label="Small: preset on, mixed, locked, invalid and required"
            description="The preset twin of the five-flag box, at the small size." />
          <Checkbox size="md" defaultChecked indeterminate disabled invalid required label="Medium: preset on, mixed, locked, invalid and required"
            description="The preset twin at the explicit medium size." />
          <Checkbox size="sm" checked indeterminate invalid required label="Small: checked, mixed, invalid and required"
            description="Four flags at the small size, still pressable — the unlocked form of the box above." />
        </Stack>
      </Card>

      <Card title="All five Table flags, at small and medium" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Stack gap={1}>
            <Text size="sm" weight="semibold">Small — striped, hoverable, wrapping, full width, plain headers</Text>
            <Table size="sm" striped hoverable wrap fullWidth plainHeaders aria-label="Sealed ledger, small">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Entry</TableHeaderCell>
                  <TableHeaderCell>Owner</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {LEDGER.map((r) => (
                  <TableRow>
                    <TableCell>{r.id}</TableCell>
                    <TableCell>{r.owner}</TableCell>
                    <TableCell>{r.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Stack>
          <Stack gap={1}>
            <Text size="sm" weight="semibold">Medium — striped, hoverable, wrapping, full width, plain headers</Text>
            <Table size="md" striped hoverable wrap fullWidth plainHeaders aria-label="Sealed ledger, medium">
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Entry</TableHeaderCell>
                  <TableHeaderCell>Owner</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {LEDGER.map((r) => (
                  <TableRow>
                    <TableCell>{r.id}</TableCell>
                    <TableCell>{r.owner}</TableCell>
                    <TableCell>{r.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Stack>
        </Stack>
      </Card>

      <Card title="Drawers sealed on both physical sides" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Text size="sm">One at a time, so drawers never stack. Picking again remounts it, so <code>defaultOpen</code> fires again — and a swipe can neither open nor close either one.</Text>
          <Stack direction="row" gap={2} wrap>
            <Button variant="secondary" onClick={() => openDrawer("left")}>Sealed drawer, left</Button>
            <Button variant="secondary" onClick={() => openDrawer("right")}>Sealed drawer, right</Button>
          </Stack>
          <Show when={drawer() === "left"}>
            <SwipeableDrawer defaultOpen disableSwipeToOpen disableSwipeToClose side="left"
              title="Sealed drawer, left" description="Opened on mount on the physical left, and a swipe can neither open nor close it."
              onOpenChange={(open) => setNotice(open ? "Left drawer opened." : "Left drawer closed.")}>
              <Text size="sm">Drag the panel towards its edge and nothing happens — use the close button or Escape.</Text>
            </SwipeableDrawer>
          </Show>
          <Show when={drawer() === "right"}>
            <SwipeableDrawer defaultOpen disableSwipeToOpen disableSwipeToClose side="right"
              title="Sealed drawer, right" description="Opened on mount on the physical right, and a swipe can neither open nor close it."
              onOpenChange={(open) => setNotice(open ? "Right drawer opened." : "Right drawer closed.")}>
              <Text size="sm">Drag the panel towards its edge and nothing happens — use the close button or Escape.</Text>
            </SwipeableDrawer>
          </Show>
        </Stack>
      </Card>

      <Card title="Written out in full" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Chart type="bar" grid legend tooltip height={200} aria-label="Entries filed this week"
            data={VOLUME} series={[{ key: "filed", label: "Filed" }]} />
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <Tooltip content="Inverted, disabled and click-held below: this tip never opens." placement="bottom" inverted disabled toggle>
              <Button variant="ghost">Bottom, sealed and pinned</Button>
            </Tooltip>
          </Stack>
          <Text as="strong" mono truncate weight="semibold" size="sm" color="primary">SEALED-1041-ALL-SIX-AT-SM-AND-MD</Text>
        </Stack>
        <Text size="sm" color="muted">Six decisions on a tag is where the audit ends: the remaining combinations are the same state written twice, or a control asked to be open, checked or selected while disabled.</Text>
      </Card>
    </Stack>
  );
}
