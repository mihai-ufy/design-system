import { createSignal, Show } from "solid-js";
import {
  Badge, Button, Card, ChatMessage, Checkbox, Chip, Drawer, Field, InputGroup, InputGroupAddon, InputGroupInput,
  InputGroupText, List, ListItem, ListItemButton, ListItemText, Menubar, MenubarContent, MenubarItem, MenubarMenu,
  MenubarTrigger, MessageScroller, NativeSelect, NumberField, Popover, Progress, Radio, Rating, Select, Separator,
  Skeleton, Spinner, Stack, SwipeableDrawer, Switch, Table, TableBody, TableCell, TableHead, TableHeaderCell,
  TableRow, Text, Toggle, ToggleGroup, Tooltip,
} from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Locked in, at every size", category: "Application", description: "A handover terminal where every control arrives in the state the host decided — checked, mixed, invalid or disabled — and at the size, side or placement that state had never been drawn at: small and large locked controls, a disabled vertical toggle group, a pinned popover and drawers opening on their physical sides, and the last boolean triples (dense + gutterless + disabled rows, a danger inset menu item, inverted toggle tooltips). A boolean-plus-union audit of all 95 blocks left only these coherent combinations; the rest are defaults or states that contradict each other.", height: 2400 };

export default function App38() {
  const [notice, setNotice] = createSignal("");
  const [stage, setStage] = createSignal<"left" | "right" | "bottom">("left");
  const [tipOpen, setTipOpen] = createSignal(true);
  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h2" size="xl" weight="semibold">Locked in, at every size</Text>
        <Text color="muted">The host set every control below before this page loaded: some are checked, some mixed, some invalid, most are disabled — and each one sits at a size or side its state had never been drawn at. Pressing a locked control changes nothing; the state is the finding, not an invitation.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Card title="Small, and already decided" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Checkbox size="sm" checked label="Small, checked" description="The checked state at the small size." />
          <Checkbox size="sm" indeterminate disabled label="Small, mixed and locked" description="Mixed, disabled, and small at once." />
          <Checkbox size="sm" required invalid label="Small, required and invalid" description="Required, flagged, and small." />
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <Switch size="sm" checked label="Small switch on" />
            <Switch size="lg" defaultChecked disabled label="Large switch, preset on and locked" />
          </Stack>
          <Radio size="sm" disabled required orientation="vertical" label="Locked vertical choice"
            options={[{ value: "a", label: "Morning shift" }, { value: "b", label: "Evening shift" }]} />
          <Select size="sm" disabled aria-label="Locked small select" options={[{ value: "a", label: "Option A" }, { value: "b", label: "Option B" }]} />
          <NativeSelect size="lg" fullWidth invalid aria-label="Locked large select" defaultValue="b"
            options={[{ value: "a", label: "Option A" }, { value: "b", label: "Option B" }]} />
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <NumberField size="sm" disabled label="Small locked count" defaultValue={2} />
            <NumberField size="lg" readOnly label="Large read-only count" defaultValue={6} />
          </Stack>
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <Rating size="md" readOnly value={4} aria-label="Read-only rating" />
            <Rating size="md" disabled value={3} aria-label="Disabled rating" />
          </Stack>
        </Stack>
      </Card>

      <Card title="Groups, locked as a whole" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <ToggleGroup disabled variant="outline" size="lg" orientation="vertical" aria-label="Locked services"
            items={[{ value: "pickup", label: "Pickup" }, { value: "delivery", label: "Delivery" }, { value: "storage", label: "Storage" }]} />
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <Toggle defaultPressed variant="outline" size="lg">Outline, preset pressed</Toggle>
            <Toggle pressed size="md">Explicit medium, pressed</Toggle>
          </Stack>
          <Field label="Invoice number" disabled orientation="horizontal">
            {(c) => <input class="ds-input" {...c} value="INV-2041" />}
          </Field>
          <Field label="Delivery note" required orientation="horizontal">
            {(c) => <input class="ds-input" {...c} value="" placeholder="Required, horizontal" />}
          </Field>
        </Stack>
      </Card>

      <Card title="Buttons and cards that carry their state" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <Button loading variant="ghost" size="sm">Ghost, loading</Button>
            <Button loading size="sm">Small, loading</Button>
          </Stack>
          <Button fullWidth variant="primary">Full-width primary, locked by the host</Button>
          <Card interactive variant="flat" padding="md" title="Flat, interactive">
            <Stack gap={2}>
              <Text size="sm">A flat card that still lifts on hover and rings on focus — the interaction, not the surface, is what it carries.</Text>
              <Button variant="secondary" size="sm" onClick={() => setNotice("Flat card action noted.")}>Open flat card</Button>
            </Stack>
          </Card>
          <Card interactive variant="muted" padding="md" title="Muted, interactive">
            <Stack gap={2}>
              <Text size="sm">Muted and interactive: the same lift on a tinted surface.</Text>
              <Button variant="secondary" size="sm" onClick={() => setNotice("Muted card action noted.")}>Open muted card</Button>
            </Stack>
          </Card>
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <Progress showValue size="md" tone="primary" value={64} label="Primary progress" />
            <Spinner showValue size="sm" color="primary" value={42} label="Primary spinner" />
          </Stack>
        </Stack>
      </Card>

      <Card title="Rows, menus, and the mixed state" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <List aria-label="Locked queue">
            <ListItem dense disableGutters disabled>
              <ListItemText primary="Sealed entry" secondary="Dense, gutterless and disabled — all three at once." />
            </ListItem>
            <ListItemButton dense disableGutters selected onClick={() => setNotice("Current entry kept.")}>
              <ListItemText primary="Current entry" secondary="Dense, gutterless and selected — all three at once." />
            </ListItemButton>
          </List>
          <Menubar aria-label="Locked menu" onValueChange={(v) => setNotice(v ? `Opened the ${v} menu.` : "All menus closed.")}>
            <MenubarMenu value="file">
              <MenubarTrigger>File</MenubarTrigger>
              <MenubarContent>
                <MenubarItem danger disabled inset onSelect={() => setNotice("Danger item is locked.")}>Delete sealed file</MenubarItem>
                <MenubarItem onSelect={() => setNotice("Report opened.")}>Open report</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
          <Stack gap={3} style={{ "min-width": 0 }}>
            <Checkbox indeterminate invalid required label="Mixed, invalid and required" description="The three states together: partly done, failed, and still required." />
            <Checkbox disabled indeterminate required label="Mixed, locked and required" description="Locked while mixed, and still required." />
            <Checkbox defaultChecked disabled required label="Preset on, locked and required" description="Starts checked, cannot move, and the form still requires it." />
          </Stack>
        </Stack>
      </Card>

      <Card title="Pinned open, at its side" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Popover arrow defaultOpen placement="bottom-start" trigger="Pinned popover" title="Pinned at bottom-start">
            <Text size="sm">Opened on mount, with its arrow, at the first placement it had never combined with.</Text>
          </Popover>
          <Stack direction="row" gap={2} wrap>
            <Button variant="secondary" onClick={() => setStage("left")}>Drawer on the left</Button>
            <Button variant="secondary" onClick={() => setStage("right")}>Swipeable drawer on the right</Button>
            <Button variant="secondary" onClick={() => setStage("bottom")}>Swipeable drawer on the bottom</Button>
          </Stack>
          <Text size="sm" color="muted">One at a time, so the panels never stack. Picking again remounts it, so <code>defaultOpen</code> fires again.</Text>
          <Show when={stage() === "left"}>
            <Drawer defaultOpen side="left" title="Left-hand drawer" description="Opened on mount, on the physical left side."
              actions={<Button variant="secondary" onClick={() => setNotice("Left drawer notes saved.")}>Save notes</Button>}>
              <Text size="sm">The drawer arrived open on the left; the close button or Escape is the way out.</Text>
            </Drawer>
          </Show>
          <Show when={stage() === "right"}>
            <SwipeableDrawer defaultOpen disableSwipeToOpen side="right" title="Right-hand drawer" description="Opened on mount on the right, and a swipe cannot open it."
              actions={<Button variant="secondary" onClick={() => setNotice("Right drawer notes saved.")}>Save notes</Button>}>
              <Text size="sm">Drag from the right edge and nothing opens — the panel is already there, and locked against swiping open.</Text>
            </SwipeableDrawer>
          </Show>
          <Show when={stage() === "bottom"}>
            <SwipeableDrawer defaultOpen side="bottom" title="Bottom drawer" description="Opened on mount, on the bottom edge."
              actions={<Button variant="secondary" onClick={() => setNotice("Bottom drawer notes saved.")}>Save notes</Button>}>
              <Text size="sm">The bottom panel arrived open; drag it down or use the close button.</Text>
            </SwipeableDrawer>
          </Show>
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <Tooltip inverted open={tipOpen()} toggle onOpenChange={setTipOpen} content="An inverted toggle tip the host holds open.">
              <Button variant="secondary">Inverted, toggle, open</Button>
            </Tooltip>
            <Tooltip disabled inverted toggle content="An inverted toggle tip that is disabled never opens.">
              <Button variant="secondary">Inverted, toggle, disabled</Button>
            </Tooltip>
          </Stack>
          <MessageScroller busy autoScroll={false} defaultScrollPosition="end" label="Handover messages" style={{ height: "180px" }}>
            <ChatMessage role="system">Handover started — the terminal is locked to the signed-off state.</ChatMessage>
            <ChatMessage role="assistant" name="Duty desk">Every control below is already decided. Nothing here is waiting on you.</ChatMessage>
            <ChatMessage role="user" name="You">Understood — I will only inspect.</ChatMessage>
          </MessageScroller>
        </Stack>
      </Card>

      <Card title="Small shapes, static" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Stack direction="row" gap={4} wrap style={{ "min-width": 0 }}>
            <Skeleton static shape="text" width={160} />
            <Skeleton static shape="circle" />
          </Stack>
          <Table size="md" striped hoverable wrap plainHeaders aria-label="Locked ledger">
            <TableHead><TableRow>
              <TableHeaderCell>Entry</TableHeaderCell><TableHeaderCell>State</TableHeaderCell><TableHeaderCell>Size</TableHeaderCell>
            </TableRow></TableHead>
            <TableBody>
              <TableRow><TableCell>Checkbox</TableCell><TableCell>checked, small</TableCell><TableCell>sm</TableCell></TableRow>
              <TableRow><TableCell>Switch</TableCell><TableCell>preset on, large</TableCell><TableCell>lg</TableCell></TableRow>
              <TableRow><TableCell>Rating</TableCell><TableCell>read-only, explicit</TableCell><TableCell>md</TableCell></TableRow>
            </TableBody>
          </Table>
          <Stack wrap direction="column" justify="center" align="stretch" gap={2} style={{ "min-width": 0 }}>
            <Stack direction="row" gap={2} wrap>
              <Chip>Checked</Chip>
              <Chip>Locked</Chip>
              <Chip>Preset</Chip>
            </Stack>
            <Stack direction="row" gap={2} wrap>
              <Badge tone="success">Signed off</Badge>
              <Badge tone="warning">Review pending</Badge>
            </Stack>
          </Stack>
          <Separator decorative orientation="horizontal" />
          <InputGroup aria-label="Reference">
            <InputGroupAddon align="start" disablePointerEvents><InputGroupText>REF</InputGroupText></InputGroupAddon>
            <InputGroupInput value="LOCKED-38" aria-label="Reference" readonly />
          </InputGroup>
          <Text truncate color="danger" weight="semibold">A truncated danger line that runs past its container and ends with an ellipsis instead of spilling.</Text>
          <Text mono color="primary" weight="semibold">mono primary semibold — the three axes together.</Text>
          <Text size="sm" color="muted">Static placeholders, an explicit medium table, a wrapping column stack, a pointer-proof addon, and typographic axes drawn together — each at a combination no earlier block used.</Text>
        </Stack>
      </Card>

      <Text size="sm" color="muted">No control above waits for a decision: every state was set by the host, at a size or side that state had never been seen at.</Text>
    </Stack>
  );
}
