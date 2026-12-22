import { For, Show, createMemo, createSignal } from "solid-js";
import {
  Badge, Button, Checkbox, Fab, FormGroup, List, ListItemButton, ListItemText, ListSubheader,
  MobileStepper, NumberField, Paper, Radio, Separator, SwipeableDrawer, Text, TextField, Toolbar,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Bike repair booking", category: "Application", description: "Phone-width repair booking: a swipeable drawer picks the bike, a grouped add-on form and a stepped quantity set the job, and a mobile stepper walks service, schedule and review to one floating Book action.", height: 720 };

const BASE_PRICE = 39;
const BIKES = [
  { name: "Road bike", detail: "Carbon frame, 11-speed" },
  { name: "Hybrid", detail: "Aluminium frame" },
  { name: "E-bike", detail: "Battery check included" },
];
const ADDONS = [
  { id: "brakes", label: "Brake pads", price: 18 },
  { id: "chain", label: "Chain lube", price: 9 },
  { id: "sealant", label: "Tyre sealant", price: 12 },
];
const SLOTS = [
  { value: "morning", label: "Morning", description: "8:00 – 11:00" },
  { value: "afternoon", label: "Afternoon", description: "12:00 – 15:00" },
  { value: "evening", label: "Evening", description: "16:00 – 19:00" },
];

export default function App08() {
  const [step, setStep] = createSignal(0);
  const [bike, setBike] = createSignal(BIKES[0].name);
  const [drawerOpen, setDrawerOpen] = createSignal(false);
  const [bikes, setBikes] = createSignal(1);
  const [extras, setExtras] = createSignal<string[]>(["chain"]);
  const [slot, setSlot] = createSignal("morning");
  const [notice, setNotice] = createSignal("");
  const [booked, setBooked] = createSignal(false);
  const addonTotal = createMemo(() => ADDONS.filter((a) => extras().includes(a.id)).reduce((s, a) => s + a.price, 0));
  const total = createMemo(() => bikes() * (BASE_PRICE + addonTotal()));
  const toggleExtra = (id: string, on: boolean) => setExtras((xs) => (on ? [...xs, id] : xs.filter((x) => x !== id)));
  const pickBike = (name: string) => { setBike(name); setDrawerOpen(false); };
  const book = () => {
    if (step() < 2) { setNotice("Draft saved. Pick a time slot, then review to book."); return; }
    setBooked(true);
    setNotice(`Booked: ${bikes()} × ${bike()} in the ${slot()} slot for $${total()}.`);
  };
  const reset = () => { setBooked(false); setStep(0); setExtras(["chain"]); setBikes(1); setNotice(""); };
  const row = { display: "flex", "justify-content": "space-between", gap: "var(--ds-space-3)", color: "var(--ds-text)" } as const;
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Paper elevation={2} style={{ position: "relative", width: "100%", "max-width": "430px", margin: "0 auto", overflow: "hidden", "box-sizing": "border-box" }}>
        <Toolbar>
          <SwipeableDrawer
            side="start"
            open={drawerOpen()}
            onOpenChange={setDrawerOpen}
            trigger={<Button variant="secondary" size="sm" prefix={<Icon name="menu" size="sm" />}>Choose bike</Button>}
            title="Choose your bike"
            description="The bike you pick is carried through the booking."
            swipeAreaWidth={20}
          >
            <List aria-label="Your bikes">
              <ListSubheader>Your bikes</ListSubheader>
              <For each={BIKES}>{(b) => (
                <ListItemButton selected={bike() === b.name} onClick={() => pickBike(b.name)}>
                  <ListItemText primary={b.name} secondary={b.detail} />
                </ListItemButton>
              )}</For>
            </List>
          </SwipeableDrawer>
          <Text weight="semibold" as="span">Fix &amp; Ride</Text>
          <span style={{ flex: 1 }} />
          <Badge size="sm">{bike()}</Badge>
        </Toolbar>
        <Show when={!booked()} fallback={
          <div style={{ display: "grid", gap: "var(--ds-space-3)", "justify-items": "start", padding: "var(--ds-space-6) var(--ds-space-4)", "box-sizing": "border-box" }}>
            <Icon name="circle-check" />
            <Text weight="semibold">Booking confirmed</Text>
            <Text size="sm" color="muted">{notice()}</Text>
            <Button variant="secondary" size="sm" onClick={reset}>Book another bike</Button>
          </div>
        }>
          <div style={{ display: "grid", gap: "var(--ds-space-4)", padding: "var(--ds-space-4)", "min-height": "380px", "box-sizing": "border-box" }}>
            <Show when={step() === 0}>
              <div style={{ display: "grid", gap: "var(--ds-space-4)" }}>
                <div>
                  <Text weight="semibold">Service</Text>
                  <Text size="sm" color="muted">Full service for {bike()}: brakes, gears and tyres. ${BASE_PRICE} per bike.</Text>
                </div>
                <NumberField label="Bikes" value={bikes()} onChange={setBikes} min={1} max={6} step={1} hint="One booking can cover up to six bikes." />
                <FormGroup label="Add-ons" hint="Charged per bike.">
                  <For each={ADDONS}>{(a) => (
                    <Checkbox label={`${a.label} — $${a.price}`} checked={extras().includes(a.id)} onChange={(on) => toggleExtra(a.id, on)} />
                  )}</For>
                </FormGroup>
              </div>
            </Show>
            <Show when={step() === 1}>
              <div style={{ display: "grid", gap: "var(--ds-space-4)" }}>
                <div>
                  <Text weight="semibold">Schedule</Text>
                  <Text size="sm" color="muted">Pick a slot; we text a confirmation.</Text>
                </div>
                <Radio label="Time slot" value={slot()} onChange={setSlot} options={SLOTS} />
                <TextField label="Your name" placeholder="Ada Lovelace" autocomplete="name" />
              </div>
            </Show>
            <Show when={step() === 2}>
              <div style={{ display: "grid", gap: "var(--ds-space-3)", "align-content": "start" }}>
                <Text weight="semibold">Review</Text>
                <div style={row}><span>Bike</span><strong>{bike()}</strong></div>
                <div style={row}><span>Bikes</span><strong>{bikes()}</strong></div>
                <div style={row}><span>Add-ons</span><strong>{extras().length ? ADDONS.filter((a) => extras().includes(a.id)).map((a) => a.label).join(", ") : "None"}</strong></div>
                <div style={row}><span>Time slot</span><strong>{SLOTS.find((s) => s.value === slot())?.label}</strong></div>
                <Separator />
                <div style={row}><span>Total</span><strong>${total()}</strong></div>
              </div>
            </Show>
          </div>
          <Show when={notice()}>{(n) => <p role="status" style={{ margin: 0, padding: "0 var(--ds-space-4) var(--ds-space-3)", color: "var(--ds-text)" }}>{n()}</p>}</Show>
          <div style={{ padding: "0 var(--ds-space-4) var(--ds-space-3)", "box-sizing": "border-box" }}>
            <MobileStepper steps={3} variant="dots" activeStep={step()} onChange={setStep} />
          </div>
          <Fab style={{ position: "absolute", right: "var(--ds-space-4)", bottom: "76px" }} variant="extended" onClick={book}>
            <Icon name={step() === 2 ? "check" : "pencil"} size="sm" />
            <span>{step() === 2 ? "Book now" : "Save draft"}</span>
          </Fab>
        </Show>
      </Paper>
    </div>
  );
}
