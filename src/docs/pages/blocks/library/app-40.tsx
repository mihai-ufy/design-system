import { createSignal, Show } from "solid-js";
import {
  Button, Card, Checkbox, Field, InputOtp, Item, ItemContent, ItemTitle, Modal, Stack, Text, TextField,
  ToggleGroup, Tooltip,
} from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Five at once, sized", category: "Application", description: "A sign-off ledger where the last never-drawn combinations are five flags on one tag, or a locked control written out at its size: a Checkbox that is checked, mixed, locked, invalid and required at once, sized checked and preset boxes, a disabled ToggleGroup written out in full, a horizontal disabled-and-required Field, a number code that is disabled and invalid, disabled button Items, mono text at weight, tooltips that are inverted, disabled or click-held at a placement, and a large Modal that opens on mount with no close button. A boolean+union triple audit of all 97 blocks left only these coherent triples — the rest are the same state written twice (checked with defaultChecked, open with defaultOpen) or a disabled control asked to be open.", height: 1700 };

export default function App40() {
  const [notice, setNotice] = createSignal("");
  const [sealed, setSealed] = createSignal(false);
  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h2" size="xl" weight="semibold">Five at once, sized</Text>
        <Text color="muted">Every control below is locked, flagged or sized in more ways than one at the same time — five flags on the first box, then the same idea written out at an explicit size, type or placement. Nothing here is waiting on a press; the combination is the finding.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Card title="Five flags, one box" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Checkbox checked indeterminate disabled invalid required label="Checked, mixed, locked, invalid and required"
            description="Ticked and partly done at once, frozen in place, flagged wrong, and still owed by the form — five flags on one box." />
          <Checkbox size="sm" checked disabled label="Small: checked and locked"
            description="The small size with a check the host set and cannot move." />
          <Checkbox size="sm" defaultChecked invalid label="Small: preset on and invalid"
            description="Starts checked, drawn as wrong, at the small size." />
          <Checkbox size="md" defaultChecked disabled label="Medium: preset on and locked"
            description="The explicit medium size, preset on and frozen." />
          <Checkbox size="md" defaultChecked indeterminate label="Medium: preset on and mixed"
            description="Starts checked but reads as partly done, at the explicit medium size." />
          <Checkbox size="sm" checked invalid label="Small: checked and invalid"
            description="Ticked and flagged wrong, at the small size." />
          <Checkbox size="md" defaultChecked required label="Medium: preset on and required"
            description="Starts checked and still owed, at the explicit medium size." />
          <Checkbox size="sm" checked required label="Small: checked and required"
            description="Ticked and still owed, at the small size." />
        </Stack>
      </Card>

      <Card title="Locked groups, written out in full" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <ToggleGroup type="multiple" variant="outline" size="lg" orientation="vertical" disabled aria-label="Sealed modules"
            items={[{ value: "billing", label: "Billing" }, { value: "exports", label: "Exports" }, { value: "audit", label: "Audit log" }]} />
          <ToggleGroup type="single" variant="outline" size="sm" orientation="horizontal" disabled aria-label="Sealed layout"
            items={[{ value: "compact", label: "Compact" }, { value: "comfortable", label: "Comfortable" }]} />
          <Text size="sm" color="muted">Both groups are disabled and still written out in full — type, variant, size and orientation — so the locked state reads at the size it was sealed at.</Text>
        </Stack>
      </Card>

      <Card title="Locked at a size, not just locked" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Field label="Sealed reference" disabled required orientation="horizontal">
            {(c) => <input class="ds-input" {...c} value="REF-1040" />}
          </Field>
          <InputOtp type="number" disabled invalid length={6} label="Sealed entry code" />
          <form onSubmit={(e) => { e.preventDefault(); setNotice("The sealed submit row cannot file anything."); }}>
            <Item variant="outline" size="sm" as="button" type="submit" disabled>
              <ItemContent>
                <ItemTitle>File the sealed entry</ItemTitle>
              </ItemContent>
            </Item>
          </form>
          <Text mono truncate weight="semibold" size="sm">SEALED-REF-1040-CHECKED-MIXED-LOCKED-INVALID-REQUIRED</Text>
          <Text mono size="sm" weight="semibold" color="primary">SEALED · READ ONLY · SIZE SM</Text>
          <Text as="strong" mono weight="medium">Mono strong, medium weight</Text>
        </Stack>
      </Card>

      <Card title="Tips that cannot open, or open and stay" padding="sm">
        <Stack direction="row" gap={3} wrap style={{ "min-width": 0 }}>
          <Tooltip content="Inverted, disabled, on the left: this tip never opens." placement="left" inverted disabled>
            <Button variant="ghost">Left, sealed</Button>
          </Tooltip>
          <Tooltip content="Inverted and click-held on the right: press to pin it." placement="right" inverted toggle>
            <Button variant="ghost">Right, pinned</Button>
          </Tooltip>
          <Tooltip content="Disabled and click-held on top: the click never opens it." placement="top" disabled toggle>
            <Button variant="ghost">Top, sealed</Button>
          </Tooltip>
        </Stack>
        <Text size="sm" color="muted">Each tooltip pairs its state with a placement, so the sealed or pinned behaviour is drawn where it would appear.</Text>
      </Card>

      <Card title="Sealed on mount, at large" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Text size="sm">One at a time, so dialogs never stack. Picking again remounts it, so <code>defaultOpen</code> fires again.</Text>
          <Stack direction="row" gap={2} wrap>
            <Button variant="secondary" onClick={() => { setSealed(false); requestAnimationFrame(() => setSealed(true)); }}>Sealed Modal</Button>
          </Stack>
          <Show when={sealed()}>
            <Modal defaultOpen showClose={false} size="lg" title="Ledger sealed"
              description="Opened on mount at the large size, with no close button: Escape, or the button below, is the way out."
              onOpenChange={(open) => setNotice(open ? "Sealed Modal opened." : "Sealed Modal closed.")}
              actions={<Button onClick={() => setNotice("Seal noted — Escape closes the Modal.")}>Noted</Button>}>
              <Text size="sm">The modal arrived open at large and stays open until the host closes it; the corner close button was left out on purpose.</Text>
            </Modal>
          </Show>
          <TextField label="Note on the seal" placeholder="Read the seal first, then sign" />
        </Stack>
      </Card>

      <Text size="sm" color="muted">Five flags on a box is where the audit ends: the remaining combinations are the same state written twice, or a control asked to be open, checked or selected while disabled.</Text>
    </Stack>
  );
}
