import { createSignal, Show } from "solid-js";
import {
  Button, Card, Chip, Collapse, Field, List, ListItem, ListItemText, Menubar, MenubarContent, MenubarItem,
  MenubarMenu, MenubarTrigger, NativeSelect, Plan, Popover, Questionnaire, ResizableHandle, ResizablePanel,
  ResizablePanelGroup, SpeedDial, Stack, StackTrace, Text, Tooltip,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Pre-set and locked", category: "Application", description: "Controls that arrive already decided and cannot be changed: a chip pre-selected and disabled, a field that is both disabled and required, an open dial and a streaming plan that start open on load. A presence audit of every boolean prop pair against all 93 blocks found these pairs never on one tag before — most of the rest are the same state written two ways, or a disabled control with an error on it.", height: 2150 };

const TRACE = "TypeError: Cannot read properties of undefined (reading 'total')\n    at chargeCustomer (src/billing.ts:42:11)\n    at node:internal/modules/cjs/loader:1400:14";

export default function App36() {
  const [notice, setNotice] = createSignal("");
  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h2" size="xl" weight="semibold">Pre-set and locked</Text>
        <Text color="muted">Every control below starts in a state and stays there: <code>defaultSelected</code> with <code>disabled</code>, <code>defaultOpen</code> with <code>streaming</code> or <code>disableSwipeToClose</code>-style locks, <code>busy</code> with <code>disabled</code>. The initial state is written on the tag, not in a signal the host has to keep in sync.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Card title="Pre-set choices" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Stack direction="row" gap={2} wrap style={{ "min-width": 0 }}>
            <Chip selectable defaultSelected disabled>EU billing</Chip>
            <Chip selectable defaultSelected disabled>Quarterly</Chip>
            <Text size="sm" color="muted">Pre-selected and disabled: the chip reads as chosen, and no press can unchoose it.</Text>
          </Stack>
          <Field label="Work email" disabled required id="app36-email">
            {(c) => <NativeSelect {...c} placeholder="Choose an address" options={[
              { value: "ada@example.com", label: "ada@example.com" },
              { value: "grace@example.com", label: "grace@example.com" },
            ]} />}
          </Field>
          <NativeSelect fullWidth invalid aria-label="Billing region" value="eu"
            onChange={(e) => setNotice(`Billing region changed to ${e.currentTarget.value}.`)}
            options={[
              { value: "eu", label: "Europe (EUR)" },
              { value: "us", label: "United States (USD)" },
              { value: "gb", label: "United Kingdom (GBP)" },
            ]} />
          <Text size="sm" color="muted">The select is full-width and flagged invalid at once: the error state is drawn even though the field is the one the host locked.</Text>
        </Stack>
      </Card>

      <Card title="Locked rows and menus" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <List aria-label="Locked project rows">
            <ListItem dense disabled>
              <ListItemText primary="Billing project" secondary="Locked by finance until the invoice clears." />
            </ListItem>
            <ListItem disableGutters disabled>
              <ListItemText primary="Audit trail" secondary="Read-only; the gutters are gone too." />
            </ListItem>
          </List>
          <Menubar aria-label="Project menu">
            <MenubarMenu value="project">
              <MenubarTrigger>Project</MenubarTrigger>
              <MenubarContent>
                <MenubarItem onSelect={() => setNotice("Project renamed to Billing project.")}>Rename project</MenubarItem>
                <MenubarItem danger inset onSelect={() => setNotice("Delete is locked: the project still has open invoices.")}>Delete project</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
          <Text size="sm" color="muted">Dense and gutterless rows that cannot be pressed, and a danger item set inset in its menu — the two locks live on the row and the item, not on the list or the bar.</Text>
        </Stack>
      </Card>

      <Card title="Starts open, stays open" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Plan defaultOpen streaming title="Billing fix plan" description="The agent is still drafting; the plan is already expanded."
            steps={[
              { id: "guard", title: "Guard the missing total", status: "done", detail: "A missing total reads as zero instead of throwing." },
              { id: "charge", title: "Charge the corrected total", status: "active", detail: "Re-runs the charge against the guarded total." },
              { id: "report", title: "Report the correction", status: "pending" },
            ]} />
          <StackTrace defaultOpen defaultShowInternal trace={TRACE} aria-label="Stack trace for the failed charge" />
          <Collapse open disabled title="Sign-off notes">
            <Text size="sm">Open and locked: the panel is showing, and the trigger cannot fold it away.</Text>
          </Collapse>
        </Stack>
      </Card>

      <Card title="Locked tools" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Questionnaire busy disabled label="Billing confirmation" onSubmit={(a) => setNotice(`Confirmation submitted: ${JSON.stringify(a)}.`)} items={[
            { name: "confirm", prompt: "Confirm the corrected charge?", required: true, choices: [
              { value: "yes", label: "Charge the corrected total" },
              { value: "no", label: "Hold the charge" },
            ] },
          ]} />
          <ResizablePanelGroup direction="horizontal" style={{ height: "220px", "min-height": 0, "min-width": 0 }}>
            <ResizablePanel defaultSize={50} minSize={30} maxSize={70} style={{ "min-width": 0, overflow: "auto" }}>
              <Stack gap={2} style={{ padding: "var(--ds-space-3)" }}>
                <Text weight="semibold">Invoice</Text>
                <Text size="sm">The left pane is fixed at half the width: the handle between the panes is disabled.</Text>
              </Stack>
            </ResizablePanel>
            <ResizableHandle disabled withHandle />
            <ResizablePanel defaultSize={50} minSize={30} maxSize={70} style={{ "min-width": 0, overflow: "auto" }}>
              <Stack gap={2} style={{ padding: "var(--ds-space-3)" }}>
                <Text weight="semibold">Receipt</Text>
                <Text size="sm">Dragging does nothing; the grip is there to say the split is deliberate.</Text>
              </Stack>
            </ResizablePanel>
          </ResizablePanelGroup>
          <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
            <Popover arrow defaultOpen trigger="Locked summary" title="Locked summary">
              <Text size="sm">Opened on load, arrow and all. Close it with the button or Escape; it does not come back by itself.</Text>
            </Popover>
            <Tooltip defaultOpen inverted content="Locked until the invoice clears.">
              <Button variant="secondary">Why locked?</Button>
            </Tooltip>
            <SpeedDial defaultOpen disabled direction="up" label="Locked actions" actions={[
              { label: "Export invoice", icon: <Icon name="download" size="sm" />, onClick: () => setNotice("Export is locked.") },
              { label: "Email receipt", icon: <Icon name="mail" size="sm" />, onClick: () => setNotice("Email is locked.") },
            ]} />
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
}
