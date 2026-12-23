import { Show, createSignal } from "solid-js";
import {
  AppBar, Card, ContextMenu, IconButton, Popover, Stack, Switch, Text, Textarea,
  type MenuEntry,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Host-styled triggers, pinned bar", category: "Application", description: "The last three prop names no block ever set, plus the one value every run left alone: a Popover and a ContextMenu whose triggers are restyled wholesale through triggerClass (replacing, not extending, the default trigger styles), a Textarea named only by aria-labelledby, and an AppBar switched between static and fixed — fixed gated behind a switch, as in app-28, so it pins to the viewport only when the host asks.", height: 1150 };

// triggerClass replaces the trigger's class entirely, so each custom class below carries the whole
// trigger style itself (layout, sizing, colours, focus) from tokens — there is no default class left
// under it to fall back on. A blank triggerClass reads as the default in Popover, Menu and ContextMenu.
const triggerStyles = `
  .app30-popover-trigger { display: inline-flex; align-items: center; gap: var(--ds-space-2); box-sizing: border-box;
    min-width: 0; max-width: 100%; height: 36px; padding: 0 var(--ds-space-4);
    font: inherit; font-size: var(--ds-text-sm); font-weight: var(--ds-weight-semibold);
    color: var(--ds-on-primary); background: var(--ds-primary-strong); border: 1px solid var(--ds-primary-strong);
    border-radius: 999px; cursor: pointer; }
  .app30-popover-trigger:focus-visible { outline: 2px solid var(--ds-focus); outline-offset: 2px; }
  .app30-context-trigger { display: flex; flex-direction: column; gap: var(--ds-space-2); box-sizing: border-box;
    width: 100%; max-width: 100%; min-width: 0; min-height: 120px; padding: var(--ds-space-4);
    background: var(--ds-bg-alt); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md);
    cursor: context-menu; }
  .app30-context-trigger[data-expanded] { background: var(--ds-primary-soft); }
`;

export default function App30() {
  const [fixed, setFixed] = createSignal(false);
  const [notice, setNotice] = createSignal("");
  const [brief, setBrief] = createSignal("Pin the bar only when the desk is on one screen; everywhere else it scrolls away like any other header.");

  const contextItems: MenuEntry[] = [
    { label: "Rename this note", onSelect: () => setNotice("Renamed from the host-styled ContextMenu.") },
    { label: "Duplicate this note", onSelect: () => setNotice("Duplicated from the host-styled ContextMenu.") },
    { type: "separator" },
    { label: "Archive this note", danger: true, onSelect: () => setNotice("Archived from the host-styled ContextMenu.") },
  ];

  return (
    <Stack gap={5} style={{ "max-width": "760px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <style>{triggerStyles}</style>
      <Stack gap={1}>
        <Text as="h1">Host-styled triggers, pinned bar</Text>
        <Text color="muted">A <code>triggerClass</code> does not add to a trigger's styling — it replaces it, so the host's class has to carry the whole trigger. The bar below is <code>position="fixed"</code> only while its switch is on.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      {/* Fixed is out of flow, so the host reserves the bar's line itself while it is pinned. */}
      <Show when={fixed()}><div style={{ height: "var(--ds-control-height-lg)", "box-sizing": "border-box" }} /></Show>
      <AppBar position={fixed() ? "fixed" : "static"} color="primary" elevation={2} title="Desk notes"
        actions={<IconButton shape="circle" aria-label="Desk notes settings" onClick={() => setNotice("Settings opened from the AppBar.")}><Icon name="settings" size="sm" /></IconButton>}>
        <Icon name="menu" size="sm" />
      </AppBar>
      <Stack direction="row" gap={3} wrap>
        <Switch label="Pin app bar to viewport" checked={fixed()} onChange={setFixed} />
        <Text size="sm" color="muted">{fixed()
          ? "Fixed: the bar pins to the top of the viewport and scrolls over the page; the spacer above reserves its line."
          : "Static: the bar sits in flow and scrolls away with the page. Flip the switch to pin it."}</Text>
      </Stack>

      <Card title="Popover trigger, restyled wholesale" padding="sm">
        <Stack gap={3}>
          <Text size="sm">The pill on the left takes <code>triggerClass="app30-popover-trigger"</code>: its primary fill, pill radius and focus ring are the class's own, because <code>ds-popover__trigger</code> is gone. The default trigger beside it shows what was replaced.</Text>
          <Stack direction="row" gap={3} wrap>
            <Popover triggerClass="app30-popover-trigger" trigger="Host-styled popover" title="Styled by the host"
              onOpenChange={(open) => setNotice(open ? "The host-styled Popover opened." : "The host-styled Popover closed.")}>
              <Text size="sm">The trigger above is a plain button with one class — no <code>ds-popover__trigger</code> underneath it.</Text>
            </Popover>
            <Popover trigger="Default trigger" title="Default styling">
              <Text size="sm">This one keeps <code>ds-popover__trigger</code>: surface fill, border, 36px line.</Text>
            </Popover>
          </Stack>
        </Stack>
      </Card>

      <Card title="ContextMenu trigger, restyled wholesale" padding="sm">
        <Stack gap={3}>
          <Text size="sm">Right-click (or hold a touch or pen press for 700&nbsp;ms) the panel below: its <code>triggerClass="app30-context-trigger"</code> replaces the dashed <code>ds-context-menu__trigger</code> box with a filled one, and highlights while the menu is open.</Text>
          <ContextMenu triggerClass="app30-context-trigger" items={contextItems}>
            <Text weight="semibold" as="h3">Morning note</Text>
            <Text size="sm" color="muted">Badge photos booked for the first shift. Right-click anywhere in this panel.</Text>
          </ContextMenu>
        </Stack>
      </Card>

      <Card title="Textarea named only by aria-labelledby" padding="sm">
        <Stack gap={3}>
          <Text size="sm">No visible <code>label</code> and no <code>aria-label</code>: the heading below is the textarea's name, through <code>aria-labelledby="app-30-brief-label"</code>. The hint still links through <code>aria-describedby</code>.</Text>
          <Stack gap={1}>
            <Text id="app-30-brief-label" size="sm" weight="semibold">Brief for the next shift</Text>
            <Textarea aria-labelledby="app-30-brief-label" rows={4} maxLength={280}
              hint="One line the next shift should read first."
              defaultValue={brief()} onChange={setBrief} />
          </Stack>
          <Text size="sm" color="muted">Brief: {brief().length} characters (live counter: {brief().length}/280).</Text>
        </Stack>
      </Card>
    </Stack>
  );
}
