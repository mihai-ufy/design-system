import { For, Show, createSignal } from "solid-js";
import {
  Avatar, Badge, Button, Calendar, Card, Checkbox, Chip, Combobox, DataTable, FormGroup,
  Menu, Modal, NumberField, Popover, Select, Stack, Stepper, Switch, Text, TextField,
  type ComboboxOption, type DataTableColumn, type DataTableSort, type MenuEntry,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Purchase order approval", category: "Application", description: "One approval desk where the props only ever drawn separately meet in a single control: a non-linear, alternative-labelled Stepper; an arrow Popover placed on top; deletable approver Chips with avatars and tones; a decimal, euro-prefixed NumberField; a row FormGroup locked by a switch; a DataTable sorted, pre-selected and filtered to one column; a circle Menu opening to the left; a free-solo Combobox with an error; a prefixed, suffixed TextField with an error; a disabled Select with an error; a Monday-first Calendar with a preselected deadline; and a small, close-free Modal for the decision.", height: 1550 };

interface LineItem { id: string; item: string; qty: number; unit: number }

const LINE_ITEMS: LineItem[] = [
  { id: "l1", item: "Safety boots, size 42", qty: 12, unit: 89.5 },
  { id: "l2", item: "Cut-resistant gloves (pair)", qty: 24, unit: 14.25 },
  { id: "l3", item: "LED head torches", qty: 8, unit: 32 },
  { id: "l4", item: "First-aid restock kit", qty: 4, unit: 61.75 },
  { id: "l5", item: "Spill-control mats", qty: 10, unit: 23.4 },
];

const COLUMNS: DataTableColumn<LineItem>[] = [
  { id: "item", header: "Item", sortable: true, wrap: true },
  { id: "qty", header: "Qty", sortable: true, align: "end", accessor: (r) => r.qty },
  { id: "unit", header: "Unit", sortable: true, align: "end", cell: (r) => `€${r.unit.toFixed(2)}` },
  { id: "total", header: "Total", sortable: true, align: "end", accessor: (r) => r.qty * r.unit, cell: (r) => `€${(r.qty * r.unit).toFixed(2)}` },
];

const SUPPLIERS: ComboboxOption[] = [
  { value: "acme", label: "Acme Safety Supply" },
  { value: "north", label: "North PPE Ltd" },
  { value: "harbour", label: "Harbour Tools" },
];

const STEPS = [
  { label: "Request", description: "Raised by stores" },
  { label: "Quote", description: "Supplier priced" },
  { label: "Approvals", description: "Two signatures" },
  { label: "Release", description: "Order placed" },
];

const euro = (n: number) => `€${n.toFixed(2)}`;

export default function App31() {
  const [stage, setStage] = createSignal(2);
  const [sort, setSort] = createSignal<DataTableSort>({ id: "total", direction: "desc" });
  const [selected, setSelected] = createSignal<string[]>(["l1", "l3"]);
  const [amount, setAmount] = createSignal(1284.5);
  const [reference, setReference] = createSignal("1042");
  const [referenceError, setReferenceError] = createSignal("Use two letters and four digits, e.g. AB-1234.");
  const [supplier, setSupplier] = createSignal<string | null>(null);
  const [supplierError, setSupplierError] = createSignal("Pick a supplier, or type a new one and press Enter.");
  const [approvers, setApprovers] = createSignal([
    { name: "Ada Lovelace", tone: "warning" as const },
    { name: "Grace Hopper", tone: "info" as const },
    { name: "Alan Turing", tone: "info" as const },
  ]);
  const [locked, setLocked] = createSignal(false);
  const [delivery, setDelivery] = createSignal(true);
  const [insurance, setInsurance] = createSignal(false);
  const [deadline, setDeadline] = createSignal("Saturday, 27 December 2026");
  const [deciding, setDeciding] = createSignal(false);
  const [notice, setNotice] = createSignal("");

  const checkReference = (v: string) => {
    setReference(v);
    setReferenceError(/^[A-Z]{2}-\d{4}$/.test(v.trim()) ? "" : "Use two letters and four digits, e.g. AB-1234.");
  };
  const removeApprover = (name: string) => setApprovers((list) => list.filter((a) => a.name !== name));
  const orderItems: MenuEntry[] = [
    { label: "Download quote", icon: <Icon name="download" size="sm" />, onSelect: () => setNotice("Quote downloaded for PO-1042.") },
    { label: "Duplicate order", icon: <Icon name="copy" size="sm" />, onSelect: () => setNotice("Order duplicated as a draft.") },
    { type: "separator" },
    { label: "Cancel order", danger: true, onSelect: () => setNotice("Order cancelled from the overflow menu.") },
  ];

  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h1">Purchase order approval</Text>
        <Text color="muted">Approving PO-1042 needs every control below at once — each one carries a pair of props the other blocks only ever drew one at a time. Jump the stepper, sort the lines, delete an approver, fix the reference, and approve when the amount agrees with the table.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Card title="Approval stages" padding="sm">
        <Text size="sm">The <code>Stepper</code> is <code>nonLinear</code> <em>and</em> <code>alternativeLabel</code>: every stage is clickable, and each label sits under its marker instead of beside it.</Text>
        <Stepper steps={STEPS} nonLinear alternativeLabel activeStep={stage()} onChange={setStage} aria-label="Approval stages" />
        <Text size="sm" color="muted">Current stage: <strong>{STEPS[stage()].label}</strong> — {STEPS[stage()].description}.</Text>
      </Card>

      <Card title="Line items" padding="sm">
        <Text size="sm">One <code>DataTable</code>: <code>sort</code> is controlled, <code>defaultSelected</code> pre-ticks two lines, and <code>filterColumn="item"</code> scopes the filter to the item name instead of every column.</Text>
        <DataTable columns={COLUMNS} data={LINE_ITEMS} getRowId={(r) => r.id} filterable filterColumn="item" filterPlaceholder="Filter items..."
          selectable defaultSelected={["l1", "l3"]} selected={selected()} onSelectionChange={setSelected}
          sort={sort()} onSortChange={setSort} aria-label="Purchase order line items" />
        <Text size="sm" color="muted">Selected: {selected().length} of {LINE_ITEMS.length} lines · Sorted by {sort() ? `${sort()!.id} (${sort()!.direction})` : "nothing"}.</Text>
      </Card>

      <Card title="Amount, reference and supplier" padding="sm">
        <Stack gap={4}>
          <Stack direction="row" gap={4} wrap>
            <div style={{ "flex": "1 1 220px", "min-width": 0, "box-sizing": "border-box" }}>
              <NumberField label="Approved total" prefix={<span>€</span>} decimalScale={2} step={0.5} min={0} value={amount()} onChange={setAmount} />
            </div>
            <div style={{ "flex": "1 1 220px", "min-width": 0, "box-sizing": "border-box" }}>
              <TextField label="Purchase order reference" prefix={<span>PO-</span>} suffix={<span>/26</span>}
                value={reference()} error={referenceError() || undefined}
                onChange={(e) => checkReference(e.currentTarget.value)} />
            </div>
          </Stack>
          <Text size="sm" color="muted">The <code>NumberField</code> pairs <code>decimalScale</code> with a <code>prefix</code>; the <code>TextField</code> carries <code>prefix</code>, <code>suffix</code> and an <code>error</code> at once — fix <code>{reference()}</code> to clear it. Approved total: {euro(amount())}.</Text>
          <div style={{ "max-width": "420px", "min-width": 0, "box-sizing": "border-box" }}>
            <Combobox label="Supplier" options={SUPPLIERS} allowCustomValue value={supplier()}
              error={supplierError() || undefined} placeholder="Pick or type a supplier"
              onChange={(v) => { setSupplier(v); if (v) setSupplierError(""); }} />
          </div>
          <Text size="sm" color="muted">A free-solo <code>Combobox</code> (<code>allowCustomValue</code>) with its own <code>error</code>: typing a supplier that is not in the list and pressing Enter commits it.</Text>
          <div style={{ "max-width": "420px", "min-width": 0, "box-sizing": "border-box" }}>
            <Select label="Payment terms" value="30" disabled error="Locked by finance until the quote is approved."
              options={[
                { value: "14", label: "14 days" },
                { value: "30", label: "30 days" },
                { value: "45", label: "45 days" },
                { value: "60", label: "60 days" },
              ]} onChange={() => undefined} />
          </div>
          <Text size="sm" color="muted">A disabled <code>Select</code> still carries its <code>error</code>: the lock is the message.</Text>
        </Stack>
      </Card>

      <Card title="Approvers" padding="sm">
        <Text size="sm">Each <code>Chip</code> is deletable (<code>onDelete</code>), avatar-led (<code>avatar</code>) and toned — all three in one instance. Deleting removes the approver from the order.</Text>
        <Stack direction="row" gap={2} wrap>
          <For each={approvers()}>{(a) => (
            <Chip tone={a.tone} avatar={<Avatar name={a.name} size="sm" />} onDelete={() => removeApprover(a.name)}>{a.name}</Chip>
          )}</For>
          <Show when={!approvers().length}><Text size="sm" color="muted">No approvers left — the order cannot be approved.</Text></Show>
        </Stack>
        <Text size="sm" color="muted">{approvers().length} approver{approvers().length === 1 ? "" : "s"} on this order.</Text>
      </Card>

      <Stack direction="row" gap={4} wrap style={{ "align-items": "flex-start" }}>
        <Card title="Terms" padding="sm" style={{ "flex": "1 1 340px", "min-width": 0, "box-sizing": "border-box" }}>
          <Text size="sm">A <code>FormGroup</code> in a row that a finance lock disables as a whole — <code>row</code> and <code>disabled</code> together.</Text>
          <Switch label="Finance lock" checked={locked()} onChange={setLocked} />
          <FormGroup label="Terms accepted" row disabled={locked()} hint={locked() ? "Terms are locked while finance reviews the quote." : undefined}>
            <Checkbox label="Price includes delivery" checked={delivery()} onChange={setDelivery} />
            <Checkbox label="Transit insurance" checked={insurance()} onChange={setInsurance} />
          </FormGroup>
          <Text size="sm" color="muted">Delivery: {delivery() ? "included" : "not included"} · Insurance: {insurance() ? "added" : "not added"} · Group {locked() ? "disabled" : "enabled"}.</Text>
        </Card>
        <Card title="Deadline" padding="sm" style={{ "flex": "1 1 300px", "min-width": 0, "box-sizing": "border-box" }}>
          <Text size="sm">A <code>Calendar</code> that starts on Monday (<code>weekStart</code>) with a preselected deadline (<code>defaultValue</code>).</Text>
          <div style={{ "max-width": "300px", "min-width": 0, "box-sizing": "border-box" }}>
            <Calendar weekStart={1} defaultValue={new Date(2026, 11, 27)} min={new Date(2026, 11, 1)} max={new Date(2026, 11, 31)}
              aria-label="Approval deadline" onChange={(d) => setDeadline(d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }))} />
          </div>
          <Text size="sm" color="muted">Deadline: {deadline()}.</Text>
        </Card>
      </Stack>

      <Card title="Help and order actions" padding="sm">
        <Text size="sm">A <code>Popover</code> with its <code>arrow</code> placed <code>top</code>, beside a circle <code>Menu</code> (<code>triggerShape</code>) opening <code>left-start</code>.</Text>
        <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
          <Popover arrow placement="top" trigger="What does approval release?" title="Approval release">
            <Text size="sm">Approving releases the order to the supplier and starts the delivery clock. The amount, reference and approvers above are what the supplier sees.</Text>
          </Popover>
          <Menu placement="left-start" triggerShape="circle" trigger={<Icon name="ellipsis" size="sm" />} aria-label="Order actions" items={orderItems} />
        </Stack>
      </Card>

      <Stack gap={3} style={{ "align-items": "flex-start" }}>
        <Badge tone="info" size="sm">PO-1042 · {STEPS[stage()].label}</Badge>
        <Button onClick={() => setDeciding(true)}>Approve order</Button>
        <Text size="sm" color="muted">The decision opens a <code>Modal</code> at <code>size="sm"</code> with <code>showClose</code> off: no corner button, only Approve or Back.</Text>
      </Stack>

      <Modal size="sm" showClose={false} open={deciding()} onOpenChange={setDeciding} title="Approve PO-1042?"
        description={`Approve ${euro(amount())} to ${supplier() ?? "the supplier"} for ${LINE_ITEMS.length} lines? The order cannot be edited after release.`}
        actions={<>
          <Button variant="secondary" onClick={() => setDeciding(false)}>Back</Button>
          <Button onClick={() => { setDeciding(false); setNotice("PO-1042 approved and released to the supplier."); }}>Approve</Button>
        </>}>
        <Text size="sm">Reference: <strong>PO-{reference()}</strong> · Deadline: {deadline()} · Approvers: {approvers().length}.</Text>
      </Modal>
    </Stack>
  );
}
