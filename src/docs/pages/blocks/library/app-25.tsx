import { Show, createSignal } from "solid-js";
import {
  AiContext, AlertDialog, Badge, Button, Card, Checkbox, Choicebox, ContextCard, DatePicker, Drawer, Grid, GridItem,
  InputOtp, Item, ItemContent, ItemDescription, ItemTitle, Menu, Modal, NumberField, Popover, Radio, Rating,
  ResizableHandle, ResizablePanel, ResizablePanelGroup, Select, Sidebar, SidebarContent, SidebarGroup,
  SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
  SidebarTrigger, Stack, Switch, SwipeableDrawer, Text, TextField, ThemeToggle, Tooltip,
  type MenuEntry,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Control room, every edge", category: "Application", description: "A control-room desk where every panel docks to a different edge and every popover, card, menu and tooltip opens from a different side: drawers and swipeable drawers on start, bottom, left and right, a left sidebar, second-value Grid alignment, placement-driven overlays, a named form, and dialogs that report their submit and cancel.", height: 3400 };

const ZONES = [
  { value: "north", label: "North hall" },
  { value: "south", label: "South hall" },
  { value: "roof", label: "Roof plant" },
];

const CREW = [
  { value: "mara", label: "Mara" },
  { value: "jon", label: "Jon" },
  { value: "priya", label: "Priya" },
];

const MENU_ITEMS: MenuEntry[] = [
  { label: "Read the log" },
  { label: "Acknowledge the alarm" },
  { type: "separator" },
  { label: "Escalate", danger: true },
];

export default function App25() {
  const [notice, setNotice] = createSignal("");
  const [count, setCount] = createSignal(4);
  const [score, setScore] = createSignal(4);
  const [layout, setLayout] = createSignal<number[]>([]);
  const say = (m: string) => setNotice(m);

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <SidebarProvider shortcut={false} style={{ "min-width": 0, "box-sizing": "border-box" }}>
        <Sidebar side="left" collapsible="icon" aria-label="Control room">
          <SidebarHeader><Text weight="semibold">Control room</Text></SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Desk</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive icon={<Icon name="layout-dashboard" size="sm" />}>Overview</SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton icon={<Icon name="bell" size="sm" />}>Alarms</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <SidebarInset>
          <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box", "min-width": 0 }}>
            <Stack gap={2} style={{ "min-width": 0 }}>
              <Stack direction="row" justify="between" align="start" wrap style={{ "min-width": 0 }}>
                <div style={{ "min-width": 0 }}>
                  <Text as="h3" weight="semibold">Control room, every edge</Text>
                  <Text as="p" size="md">Every panel docks to an edge and every overlay opens from a side the other blocks did not use. The triggers below are the only way in; the notice line reports what opened, submitted or cancelled.</Text>
                  <Text as="em" size="sm" color="muted">Defaults are drawn explicitly here — a left sidebar, a start-aligned grid, a plain item — so the second value is never mistaken for the only one.</Text>
                </div>
                <Stack direction="row" align="center" gap={2}>
                  <SidebarTrigger />
                  <ThemeToggle aria-label="Switch theme" onChange={(theme) => say(`Theme set to ${theme}.`)} />
                </Stack>
              </Stack>
              <Show when={notice()}><Text size="sm" role="status">{notice()}</Text></Show>
            </Stack>

            <Card title="Edges — drawers on every side" padding="sm">
              <Stack gap={4} style={{ "min-width": 0 }}>
                <Stack direction="row" gap={2} wrap style={{ "min-width": 0 }}>
                  <Drawer side="start" title="Start panel" description="The logical start edge, following the text direction."
                    trigger={<Button variant="secondary" size="sm">Start drawer</Button>}
                    onOpenAutoFocus={() => say("Start drawer opened — focus moved into the panel.")}>
                    <Stack gap={3}>
                      <Text size="sm">Shift notes for the start of the hall.</Text>
                      <Badge size="sm" tone="info">logical</Badge>
                    </Stack>
                  </Drawer>
                  <Drawer side="bottom" title="Bottom panel" description="A sheet from the bottom edge."
                    trigger={<Button variant="secondary" size="sm">Bottom drawer</Button>}
                    onOpenAutoFocus={() => say("Bottom drawer opened — focus moved into the panel.")}>
                    <Stack gap={3}>
                      <Text size="sm">Day log, oldest first.</Text>
                      <Badge size="sm" tone="info">physical</Badge>
                    </Stack>
                  </Drawer>
                  <SwipeableDrawer side="left" title="Left panel" description="A physical left edge, drag to close."
                    trigger={<Button variant="secondary" size="sm">Left swipe drawer</Button>}
                    onOpenAutoFocus={() => say("Left swipe drawer opened — focus moved into the panel.")}>
                    <Stack gap={3}>
                      <Text size="sm">Alarms waiting for a hand.</Text>
                      <Badge size="sm" tone="warning">3 open</Badge>
                    </Stack>
                  </SwipeableDrawer>
                  <SwipeableDrawer side="right" title="Right panel" description="A physical right edge, drag to close."
                    trigger={<Button variant="secondary" size="sm">Right swipe drawer</Button>}
                    onOpenAutoFocus={() => say("Right swipe drawer opened — focus moved into the panel.")}>
                    <Stack gap={3}>
                      <Text size="sm">Crew on the floor right now.</Text>
                      <Badge size="sm" tone="success">all present</Badge>
                    </Stack>
                  </SwipeableDrawer>
                </Stack>
                <Grid justify="evenly" align="start" spacing={2} style={{ "min-width": 0 }}>
                  <GridItem md={4} style={{ "min-width": 0 }}>
                    <Stack gap={1}><Badge tone="success">Power</Badge><Text size="sm">Stable at 48.1 kV</Text></Stack>
                  </GridItem>
                  <GridItem md={4} style={{ "min-width": 0 }}>
                    <Stack gap={1}><Badge tone="warning">Water</Badge><Text size="sm">Pump two at 70%</Text></Stack>
                  </GridItem>
                  <GridItem md={4} style={{ "min-width": 0 }}>
                    <Stack gap={1}><Badge tone="info">Air</Badge><Text size="sm">Hall at 21 degrees</Text></Stack>
                  </GridItem>
                </Grid>
                <Grid justify="end" align="start" spacing={2} style={{ "min-width": 0 }}>
                  <GridItem md={4} style={{ "min-width": 0 }}>
                    <Text size="sm" color="muted">This grid is justified to the end, aligned to the start: its one cell hugs the right edge.</Text>
                  </GridItem>
                </Grid>
              </Stack>
            </Card>

            <Card title="Anchors — popovers, cards, menus, tooltips" padding="sm">
              <Stack gap={4} style={{ "min-width": 0 }}>
                <Stack direction="row" gap={2} wrap align="start" style={{ "min-width": 0 }}>
                  <Popover placement="right" trigger="Right popover" title="To the right">
                    <Text size="sm">The panel opens on the right of its trigger, not below it.</Text>
                  </Popover>
                  <Popover placement="start" trigger="Start popover" title="To the start">
                    <Text size="sm">The panel opens on the start side, following the text direction.</Text>
                  </Popover>
                  <Menu placement="bottom" trigger="Menu below" items={MENU_ITEMS} />
                  <Menu placement="top" trigger="Menu above" items={MENU_ITEMS} />
                  <Menu placement="right-start" trigger="Menu right" items={MENU_ITEMS} />
                  <Menu placement="start-start" trigger="Menu at start" items={MENU_ITEMS} />
                  <Menu placement="end-start" trigger="Menu at end" items={MENU_ITEMS} />
                </Stack>
                <Stack direction="row" gap={4} wrap align="start" style={{ "min-width": 0 }}>
                  <Text size="sm">Hover the <ContextCard placement="left" openDelay={0} closeDelay={0}
                    content={<Text size="sm">This card opens to the left of its trigger.</Text>}>left card</ContextCard> or the <ContextCard placement="end" openDelay={0} closeDelay={0}
                    content={<Text size="sm">This card opens on the end side of its trigger.</Text>}>end card</ContextCard>.</Text>
                  <Tooltip placement="start" content="The tip opens on the start side."><Button variant="ghost" size="sm">Start tip</Button></Tooltip>
                  <Tooltip placement="end" content="The tip opens on the end side."><Button variant="ghost" size="sm">End tip</Button></Tooltip>
                  <Stack gap={1} align="start" style={{ "min-width": 0 }}>
                    <AiContext placement="bottom" usedTokens={92000} maxTokens={200000} modelId="frontier-1" />
                    <AiContext placement="top-start" usedTokens={184000} maxTokens={200000} modelId="frontier-mini" />
                    <Text size="sm" color="muted">Context opens below and at the top start.</Text>
                  </Stack>
                </Stack>
              </Stack>
            </Card>

            <Card title="Named form — every field carries a name" padding="sm">
              <form onSubmit={(e) => { e.preventDefault(); say("Check submitted — every named field posted under its own name."); }} style={{ "min-width": 0 }}>
                <Stack gap={4} style={{ "min-width": 0 }}>
                  <Stack gap={1} style={{ "min-width": 0 }}>
                    <Text as="label" id="plant-name-label" size="md">Plant name</Text>
                    <TextField aria-labelledby="plant-name-label" placeholder="North hall" />
                  </Stack>
                  <Stack direction="row" gap={4} wrap style={{ "min-width": 0 }}>
                    <Checkbox name="sprinklers" value="sprinklers-on" label="Sprinklers armed" defaultChecked onChange={(on) => say(`Sprinklers ${on ? "armed" : "off"}.`)} />
                    <Switch name="night-light" label="Night light" defaultChecked onChange={(on) => say(`Night light ${on ? "on" : "off"}.`)} />
                    <NumberField label="Pumps running" value={count()} onChange={setCount} min={0} max={6} step={1}
                      onBlur={(e) => say(`Pumps left as ${(e.target as HTMLInputElement).value || "0"}.`)} />
                  </Stack>
                  <Stack direction="row" gap={4} wrap align="start" style={{ "min-width": 0 }}>
                    <Radio name="shift" label="Shift" defaultValue="day"
                      options={[{ value: "day", label: "Day" }, { value: "night", label: "Night" }]}
                      onChange={(v) => say(`Shift set to ${v}.`)} />
                    <Select name="zone" label="Zone" defaultValue="north" options={ZONES} onChange={(v) => say(`Zone set to ${v ?? "none"}.`)} />
                    <Choicebox name="crew" label="Crew on duty" defaultValue={["mara"]} options={CREW} onChange={(v) => say(`Crew: ${v.join(", ") || "none"}.`)} />
                  </Stack>
                  <Stack direction="row" gap={4} wrap align="start" style={{ "min-width": 0 }}>
                    <DatePicker name="inspect" aria-label="Inspection date" placeholder="Inspection date" />
                    <InputOtp name="access-code" label="Access code" length={4} onComplete={(v) => say(`Access code entered: ${v}.`)} />
                    <Rating label="Hall condition" value={score()} onChange={setScore}
                      onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") say(`Rating moved with ${e.key} — now ${score()} of 5.`); }} />
                  </Stack>
                  <Stack gap={2} style={{ "min-width": 0 }}>
                    <Item as="button" type="submit" variant="default">
                      <ItemContent><ItemTitle>Run the check</ItemTitle><ItemDescription>Submits the form above.</ItemDescription></ItemContent>
                    </Item>
                    <Item as="button" type="reset" variant="default">
                      <ItemContent><ItemTitle>Reset the form</ItemTitle><ItemDescription>Restores the named fields to their defaults.</ItemDescription></ItemContent>
                    </Item>
                    <Item as="div" variant="default">
                      <ItemContent><ItemTitle>Read-only note</ItemTitle><ItemDescription>A plain div item — no button, no link.</ItemDescription></ItemContent>
                    </Item>
                  </Stack>
                  <Stack direction="row" gap={2} wrap style={{ "min-width": 0 }}>
                    <Card title="Hall manual" href="#/blocks" target="_blank" rel="noopener noreferrer" padding="sm" style={{ "min-width": 0 }}>
                      <Text size="sm">Opens the manual in a new tab, with an explicit rel.</Text>
                    </Card>
                    <Modal title="Shift note" description="Saved from this modal's form."
                      trigger={<Button variant="secondary">Write a note</Button>}
                      onSubmit={() => say("Shift note saved from the modal.")}>
                      <TextField label="Note" placeholder="What changed this shift?" />
                    </Modal>
                    <AlertDialog title="Shut down the hall?" description="The pumps stop and the log closes."
                      trigger={<Button variant="danger">Shut down</Button>}
                      cancelLabel="Keep running" actionLabel="Shut down"
                      onCancel={() => say("Shutdown cancelled — the hall keeps running.")}
                      onAction={() => say("Shutdown confirmed.")} />
                  </Stack>
                </Stack>
              </form>
            </Card>

            <Card title="Split — the host reads the layout" padding="sm">
              <Stack gap={3} style={{ "min-width": 0 }}>
                <ResizablePanelGroup direction="horizontal" onLayout={(sizes) => setLayout(sizes)} style={{ "min-width": 0, "min-height": "120px" }}>
                  <ResizablePanel defaultSize={60} minSize={30} maxSize={80} style={{ padding: "var(--ds-space-4)", "box-sizing": "border-box", "min-width": 0 }}>
                    <Text size="sm">Live readings — drag the handle to widen this side.</Text>
                  </ResizablePanel>
                  <ResizableHandle withHandle />
                  <ResizablePanel defaultSize={40} minSize={20} maxSize={70} style={{ padding: "var(--ds-space-4)", "box-sizing": "border-box", "min-width": 0 }}>
                    <Text size="sm">Event log — it keeps the rest of the width.</Text>
                  </ResizablePanel>
                </ResizablePanelGroup>
                <Text size="sm" color="muted">Layout reported by onLayout: {layout().length ? `${layout().map((n) => `${Math.round(n)}%`).join(" / ")}` : "waiting for the first layout"}. Count left as {count()} pumps, hall rated {score()} of 5.</Text>
              </Stack>
            </Card>
          </Stack>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
