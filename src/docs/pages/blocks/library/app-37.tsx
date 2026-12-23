import { createSignal, Show } from "solid-js";
import {
  Button, Card, Checkbox, Chip, InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText,
  InputOtp, List, ListItem, ListItemButton, ListItemText, Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem,
  MenubarMenu, MenubarTrigger, Message, MessageAction, MessageActions, MessageContent, Modal, Reasoning, SpeedDial,
  Stack, SwipeableDrawer, Text, Tooltip,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Settled, not editable", category: "Application", description: "A handover audit where every control arrives already decided: selected rows and chips, checked boxes, codes and coupons that are both locked and invalid, a menu and a message action already pressed, and disclosures the host keeps open. A boolean-pair audit of all 94 blocks left only these coherent pairs — the rest are the same state written twice (open with defaultOpen, checked with defaultChecked) or a disabled control asked to be open.", height: 2300 };

export default function App37() {
  const [notice, setNotice] = createSignal("");
  const [stage, setStage] = createSignal<"modal" | "drawer">("modal");
  const [reasoningOpen, setReasoningOpen] = createSignal(true);
  const [dialOpen, setDialOpen] = createSignal(true);
  const [tipOpen, setTipOpen] = createSignal(false);
  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h2" size="xl" weight="semibold">Settled, not editable</Text>
        <Text color="muted">The audit was signed before this page loaded. Every control below is already in its final state: selected, checked, pressed or open — and locked there, so the reader can inspect it but not move it. Where the host owns the state, a switch on this page moves it, not the control itself.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Card title="Rows that are already the current one" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <List aria-label="Settled queue">
            <ListItem dense disableGutters>
              <ListItemText primary="Audit file" secondary="Dense and gutterless, plain and pressable." />
            </ListItem>
            <ListItemButton dense selected onClick={() => setNotice("Audit file is the current row.")}>
              <ListItemText primary="Audit file — current" secondary="Dense and selected." />
            </ListItemButton>
            <ListItemButton disableGutters selected onClick={() => setNotice("Countersign is the current row.")}>
              <ListItemText primary="Countersign — current" secondary="Gutterless and selected." />
            </ListItemButton>
            <ListItemButton disabled selected onClick={() => setNotice("Sealed: this row cannot move.")}>
              <ListItemText primary="Sealed record — current" secondary="Selected and disabled: the current row, locked in place." />
            </ListItemButton>
          </List>
          <Stack direction="row" gap={2} wrap style={{ "min-width": 0 }}>
            <Chip selectable selected disabled>EU billing</Chip>
            <Text size="sm" color="muted">The chip is controlled-selected and disabled at once — chosen by the host, not by a press.</Text>
          </Stack>
        </Stack>
      </Card>

      <Card title="Checked, and not yours to change" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Checkbox checked disabled label="Archive on completion" description="Locked on by the audit script." />
          <Checkbox defaultChecked required label="I confirm the handover" description="Starts checked, and the form still requires it." />
          <Checkbox defaultChecked invalid label="Sign-off received" description="Starts checked, but the sign-off did not arrive." />
          <Checkbox indeterminate disabled label="Partially migrated records" description="Mixed, and locked while the migration finishes." />
          <Checkbox indeterminate required label="All sub-teams migrated" description="Mixed, and still required before release." />
          <Checkbox indeterminate invalid label="Data checks passed" description="Mixed, and the checks that ran failed." />
          <Checkbox disabled required label="Legal hold acknowledged" description="Locked, and still required." />
          <Checkbox disabled invalid label="Tax form filed" description="Locked, and flagged invalid." />
          <Checkbox required invalid label="Manager countersign" description="Required and invalid: still to do." />
        </Stack>
      </Card>

      <Card title="Locked codes and a locked coupon" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <InputOtp disabled invalid length={4} label="Audit code" defaultValue="42" />
          <Text size="sm" color="muted">The code is entered and invalid, and every slot is disabled — the error is the finding, not an invitation to fix it here.</Text>
          <InputGroup disabled invalid aria-label="Coupon code">
            <InputGroupAddon align="start"><InputGroupText>CODE</InputGroupText></InputGroupAddon>
            <InputGroupInput value="WELCOME10" aria-label="Coupon code" />
            <InputGroupAddon align="end">
              <InputGroupButton onClick={() => setNotice("The coupon is locked and invalid.")}>Apply</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <Text size="sm" color="muted">The group disables its input and button and flags both invalid at once.</Text>
        </Stack>
      </Card>

      <Card title="Menus and messages, already pressed" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Menubar aria-label="Audit menu" onValueChange={(v) => setNotice(v ? `Opened the ${v} menu.` : "All menus closed.")}>
            <MenubarMenu value="audit">
              <MenubarTrigger>Audit</MenubarTrigger>
              <MenubarContent>
                <MenubarItem onSelect={() => setNotice("Audit report opened.")}>Open report</MenubarItem>
                <MenubarCheckboxItem defaultChecked disabled onChange={() => setNotice("The ruler is locked on.")}>Ruler</MenubarCheckboxItem>
                <MenubarItem inset disabled onSelect={() => setNotice("Sealed items cannot be opened.")}>Sealed item</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
          <Text size="sm" color="muted">The ruler starts checked and disabled; the sealed item is inset and disabled. Both stay put when the menu opens.</Text>
          <Message from="assistant" name="Assistant">
            <MessageContent>
              <Text size="sm">The handover is settled. The pin below is already pressed, and locked: the answer it pins is the one the audit keeps.</Text>
            </MessageContent>
            <MessageActions label="Answer actions">
              <MessageAction label="Pin answer" pressed disabled><Icon name="bookmark" size="sm" /></MessageAction>
              <MessageAction label="Copy answer" onClick={() => setNotice("Answer copied.")}><Icon name="copy" size="sm" /></MessageAction>
            </MessageActions>
          </Message>
        </Stack>
      </Card>

      <Card title="The host owns the open state" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Reasoning streaming open={reasoningOpen()} onOpenChange={setReasoningOpen} duration={2} autoClose={false}
            label="Assistant analysis — still thinking, pinned open by the host">
            <Text size="sm">Streaming, but the reviewer pinned it open: closing it is the host signal above, not the panel deciding when thinking ends.</Text>
          </Reasoning>
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <SpeedDial open={dialOpen()} disabled direction="up" label="Locked quick actions" actions={[
              { label: "Export audit", icon: <Icon name="download" size="sm" />, onClick: () => setNotice("Export is locked.") },
              { label: "Email audit", icon: <Icon name="mail" size="sm" />, onClick: () => setNotice("Email is locked.") },
            ]} />
            <Stack gap={2}>
              <Button variant="secondary" onClick={() => setDialOpen(false)}>Close the dial (host)</Button>
              <Button variant="secondary" onClick={() => setDialOpen(true)}>Open the dial (host)</Button>
              <Text size="sm" color="muted">The dial is open and disabled: its own button cannot move it. The host buttons do.</Text>
            </Stack>
          </Stack>
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <Tooltip inverted disabled content="Locked tip: inverted, and disabled, so it never opens.">
              <Button variant="secondary">Inverted, disabled</Button>
            </Tooltip>
            <Tooltip disabled toggle content="A toggle tip that is disabled never opens on click either.">
              <Button variant="secondary">Toggle, disabled</Button>
            </Tooltip>
            <Tooltip toggle open={tipOpen()} onOpenChange={setTipOpen} content="A toggle tip the host opens and closes.">
              <Button variant="secondary">Toggle tip</Button>
            </Tooltip>
            <Tooltip inverted open content="An inverted tip the host holds open.">
              <Button variant="secondary">Inverted, open</Button>
            </Tooltip>
          </Stack>
        </Stack>
      </Card>

      <Card title="Opens on load, swipe-locked" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Text size="sm">One at a time, so the dialogs never stack. Picking again remounts it, so <code>defaultOpen</code> fires again.</Text>
          <Stack direction="row" gap={2} wrap>
            <Button variant="secondary" onClick={() => setStage("modal")}>Modal</Button>
            <Button variant="secondary" onClick={() => setStage("drawer")}>Swipeable drawer</Button>
          </Stack>
          <Show when={stage() === "modal"}>
            <Modal defaultOpen showClose={false} title="Audit sealed" description="Opened on mount, with no close button: Escape, or the button below, is the way out."
              onOpenChange={(open) => setNotice(open ? "Sealed Modal opened." : "Sealed Modal closed.")}
              actions={<Button onClick={() => setNotice("Sealed noted — Escape closes the Modal.")}>Noted</Button>}>
              <Text size="sm">The modal arrived open and stays open until the host closes it; the corner close button was left out on purpose.</Text>
            </Modal>
          </Show>
          <Show when={stage() === "drawer"}>
            <SwipeableDrawer defaultOpen disableSwipeToOpen disableSwipeToClose side="start"
              title="Sealed drawer" description="Opened on mount, and a swipe can neither open nor close it."
              onOpenChange={(open) => setNotice(open ? "Sealed drawer opened." : "Sealed drawer closed.")}
              actions={<Button variant="secondary" onClick={() => setNotice("Drawer notes saved.")}>Save notes</Button>}>
              <Text size="sm">Drag the panel towards its edge and nothing happens — use the close button or Escape.</Text>
            </SwipeableDrawer>
          </Show>
        </Stack>
      </Card>
    </Stack>
  );
}
