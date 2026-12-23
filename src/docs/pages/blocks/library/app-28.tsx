import { Show, createSignal } from "solid-js";
import {
  AlertDialog, AppBar, BottomNavigation, Button, Card, CommandMenu, Drawer, IconButton, Modal,
  Stack, Switch, SwipeableDrawer, Text, type CommandItem,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "First paint, open on load", category: "Application", description: "What a host sees before any interaction: a Modal, AlertDialog, Drawer, SwipeableDrawer and CommandMenu each start open on mount through defaultOpen (remounted one at a time, so they never stack), the same dialogs run host-controlled through open and onOpenChange, an AppBar pins absolutely inside its own host, and a BottomNavigation switches between static and fixed.", height: 1150 };

const COMMANDS: CommandItem[] = [
  { id: "welcome", label: "Show the welcome note", group: "Start", shortcut: "W", keywords: "hello first", icon: <Icon name="info" size="sm" /> },
  { id: "checklist", label: "Open the launch checklist", group: "Start", shortcut: "L", keywords: "tasks steps", icon: <Icon name="check" size="sm" /> },
  { id: "desk", label: "Jump to the front desk", group: "Go", shortcut: "D", keywords: "home hall", icon: <Icon name="house" size="sm" /> },
];

const NAV = [
  { value: "desk", label: "Desk", icon: <Icon name="house" size="sm" /> },
  { value: "search", label: "Search", icon: <Icon name="search" size="sm" /> },
  { value: "you", label: "You", icon: <Icon name="user" size="sm" /> },
];

export default function App28() {
  const [stage, setStage] = createSignal("modal");
  const [notice, setNotice] = createSignal("The welcome Modal opened on first paint — no trigger was pressed.");
  const [modalOpen, setModalOpen] = createSignal(false);
  const [drawerOpen, setDrawerOpen] = createSignal(false);
  const [commandOpen, setCommandOpen] = createSignal(false);
  const [fixedNav, setFixedNav] = createSignal(false);
  const [nav, setNav] = createSignal("desk");

  // Unmount first, then mount: defaultOpen only fires on mount, so picking a
  // dialog again (or the same one) replays its first paint instead of stacking
  // on the dialog already open.
  const pick = (d: string) => {
    setStage("");
    setTimeout(() => {
      setStage(d);
      setNotice(`The ${d} opened on mount (defaultOpen) — close it and pick again to replay its first paint.`);
    }, 30);
  };

  return (
    <Stack gap={5} style={{ "max-width": "760px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h1">First paint, open on load</Text>
        <Text color="muted">Some hosts need a dialog already open when the page arrives — a welcome, a safety check, a palette. These start with <code>defaultOpen</code>; the switches below show the same dialogs host-controlled through <code>open</code>.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Card title="Starts open on mount" padding="sm">
        <Stack gap={3}>
          <Text size="sm">One at a time, so the dialogs never stack. Picking again remounts the dialog, so <code>defaultOpen</code> fires again.</Text>
          <Stack direction="row" gap={2} wrap>
            <Button variant="secondary" onClick={() => pick("modal")}>Modal</Button>
            <Button variant="secondary" onClick={() => pick("alert")}>Alert dialog</Button>
            <Button variant="secondary" onClick={() => pick("drawer")}>Drawer</Button>
            <Button variant="secondary" onClick={() => pick("swipeable")}>Swipeable drawer</Button>
            <Button variant="secondary" onClick={() => pick("command")}>Command menu</Button>
          </Stack>
          <Show when={stage() === "modal"}>
            <Modal defaultOpen title="Welcome to the launch desk" description="This Modal opened on mount, before any trigger existed."
              onOpenChange={(open) => setNotice(open ? "Welcome Modal opened." : "Welcome Modal closed.")}
              actions={<Button onClick={() => setNotice("Welcome noted — close the Modal to continue.")}>Got it</Button>}>
              <Text size="sm">First paint is the whole point: the host set <code>defaultOpen</code>, and the dialog was there when the page rendered.</Text>
            </Modal>
          </Show>
          <Show when={stage() === "alert"}>
            <AlertDialog defaultOpen variant="danger" title="Publish the launch note?"
              description="Publishing posts the note to every hall at once. You can edit it afterwards, but the first version is the one people see."
              onAction={() => setNotice("Launch note published from the AlertDialog that opened on mount.")}
              onCancel={() => setNotice("Publishing held — the AlertDialog opened on mount and was cancelled.")}
              actionLabel="Publish now" cancelLabel="Hold" />
          </Show>
          <Show when={stage() === "drawer"}>
            <Drawer defaultOpen side="end" title="Launch checklist" description="Opened on mount, so the first thing a new starter sees is what is left to do."
              onOpenChange={(open) => setNotice(open ? "Checklist Drawer opened." : "Checklist Drawer closed.")}
              actions={<Button onClick={() => setNotice("Checklist printed from the Drawer that opened on mount.")}>Print checklist</Button>}>
              <Stack gap={2}>
                <Text size="sm">Badge photo and hall tour are booked for the first morning.</Text>
                <Text size="sm">The welcome pack is waiting at the front desk.</Text>
              </Stack>
            </Drawer>
          </Show>
          <Show when={stage() === "swipeable"}>
            <SwipeableDrawer defaultOpen side="start" title="Front-desk notes" description="A swipeable Drawer opened on mount from the start edge."
              onOpenChange={(open) => setNotice(open ? "Front-desk Drawer opened." : "Front-desk Drawer closed.")}
              actions={<Button variant="secondary" onClick={() => setNotice("Notes saved from the Drawer that opened on mount.")}>Save notes</Button>}>
              <Text size="sm">Drag the panel towards its edge to close it, or press Escape. Mouse drags scroll; touch and pen drags swipe.</Text>
            </SwipeableDrawer>
          </Show>
          <Show when={stage() === "command"}>
            <CommandMenu defaultOpen hotkey={false} placeholder="Search launch commands…"
              onOpenChange={(open) => setNotice(open ? "Command menu opened on mount." : "Command menu closed.")}
              items={COMMANDS.map((c) => ({ ...c, onSelect: () => setNotice(`Ran: ${c.label} (from the menu that opened on mount).`) }))} />
          </Show>
        </Stack>
      </Card>

      <Card title="Host owns open" padding="sm">
        <Stack gap={4}>
          <Text size="sm">The same dialogs, controlled: a switch is the state, and closing a dialog reports back through <code>onOpenChange</code> instead of deciding for itself.</Text>
          <Stack direction="row" gap={4} wrap>
            <Switch label="Controlled Modal" checked={modalOpen()} onChange={setModalOpen} />
            <Switch label="Controlled Drawer" checked={drawerOpen()} onChange={setDrawerOpen} />
            <Switch label="Controlled command menu" checked={commandOpen()} onChange={setCommandOpen} />
          </Stack>
          <Modal open={modalOpen()} onOpenChange={setModalOpen} size="lg" title="Controlled Modal"
            description="The switch above is the state; this dialog follows it."
            actions={<Button variant="secondary" onClick={() => setModalOpen(false)}>Close from inside</Button>}>
            <Text size="sm">Flip the switch off and the dialog closes from outside; close it here and the switch follows.</Text>
          </Modal>
          <Drawer open={drawerOpen()} onOpenChange={setDrawerOpen} side="end" title="Controlled Drawer"
            description="Same contract as the Modal, on an edge panel.">
            <Text size="sm">The Drawer opened by a switch, not by a trigger.</Text>
          </Drawer>
          <CommandMenu open={commandOpen()} onOpenChange={setCommandOpen} hotkey={false} placeholder="Search controlled commands…"
            items={COMMANDS.map((c) => ({ ...c, onSelect: () => setNotice(`Ran: ${c.label} (controlled command menu).`) }))} />
        </Stack>
      </Card>

      <Stack gap={3}>
        <Text as="h2">Pinned chrome</Text>
        <div style={{ position: "relative", height: "340px", overflow: "hidden", border: "1px solid var(--ds-border)", "border-radius": "var(--ds-radius-lg)", "box-sizing": "border-box", "min-width": 0 }}>
          <AppBar position="absolute" color="primary" elevation={2} title="Launch desk"
            actions={<IconButton shape="circle" aria-label="Launch desk help" onClick={() => setNotice("Help: this AppBar is absolute inside its host, so it pins to the host, not the page.")}><Icon name="info" size="sm" /></IconButton>}>
            <Icon name="house" size="sm" />
          </AppBar>
          <Stack gap={2} style={{ padding: "calc(var(--ds-control-height-lg) + var(--ds-space-4)) var(--ds-space-4)", "box-sizing": "border-box" }}>
            <Text as="h3">Inside the host</Text>
            <Text size="sm">The bar above is <code>position="absolute"</code>: it pins to this bordered host (top, full width) and scrolls away with it, unlike <code>fixed</code>, which pins to the viewport.</Text>
            <Text size="sm" color="muted">The log below is long enough to scroll inside a real host; the bar stays at the host's top edge either way.</Text>
            <Text size="sm">09:00 — welcome pack handed over.</Text>
            <Text size="sm">09:15 — badge photo booked.</Text>
            <Text size="sm">09:30 — hall tour starts at the front desk.</Text>
            <Text size="sm">10:00 — first shift briefed.</Text>
          </Stack>
        </div>
        <Stack direction="row" gap={4} wrap>
          <Switch label="Pin bottom navigation to viewport" checked={fixedNav()} onChange={setFixedNav} />
          <Text size="sm" color="muted">Static by default; the switch opts the bar into <code>position="fixed"</code>, pinning it to the bottom of the viewport instead of the flow.</Text>
        </Stack>
        <BottomNavigation position={fixedNav() ? "fixed" : "static"} showLabels aria-label="Launch desk sections" value={nav()} onChange={setNav} items={NAV} />
      </Stack>
    </Stack>
  );
}
