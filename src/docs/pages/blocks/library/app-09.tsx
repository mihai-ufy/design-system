import { For, Show, createMemo, createSignal } from "solid-js";
import {
  AppBar, Badge, Button, ButtonGroup, Card, Container, DatePicker, Grid, GridItem, IconButton,
  Modal, MultiSelect, Note, NumberField, Separator, Stack, Stepper, Text, TextField, ToggleGroup,
  Tooltip,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Weekend trip planner", category: "Application", description: "A three-step trip planner: AppBar and Container/Grid layout, a Stepper over DatePicker, MultiSelect and ToggleGroup choices, and a Modal to confirm the estimate.", height: 720 };

const PACES = [
  { value: "relaxed", label: "Relaxed" },
  { value: "balanced", label: "Balanced" },
  { value: "packed", label: "Packed" },
];
const INTERESTS = [
  { value: "food", label: "Food" },
  { value: "history", label: "History" },
  { value: "nature", label: "Nature" },
  { value: "museums", label: "Museums" },
  { value: "beaches", label: "Beaches" },
  { value: "nightlife", label: "Nightlife" },
];
const BUDGETS = [
  { value: "low", label: "Low", per: 120 },
  { value: "mid", label: "Mid", per: 180 },
  { value: "high", label: "High", per: 260 },
];
const PACE_MULTIPLIER: Record<string, number> = { relaxed: 1.15, balanced: 1, packed: 0.9 };

export default function App09() {
  const [step, setStep] = createSignal(0);
  const [destination, setDestination] = createSignal("Lisbon");
  const [departure, setDeparture] = createSignal<Date | null>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 9);
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [pace, setPace] = createSignal("balanced");
  const [interests, setInterests] = createSignal<string[]>(["food", "history"]);
  const [travellers, setTravellers] = createSignal(2);
  const [budget, setBudget] = createSignal("mid");
  const [noteVisible, setNoteVisible] = createSignal(true);
  const [confirmOpen, setConfirmOpen] = createSignal(false);
  const [confirmed, setConfirmed] = createSignal(false);

  const budgetPer = createMemo(() => BUDGETS.find((b) => b.value === budget())?.per ?? 180);
  const total = createMemo(() => Math.round(travellers() * budgetPer() * (PACE_MULTIPLIER[pace()] ?? 1) + interests().length * 12));
  const dateLabel = () => (departure() ? departure()!.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" }) : "No date picked");
  const steps = createMemo(() => [
    { label: "Destination", description: "Where and when", completed: step() > 0 },
    { label: "Travellers", description: "Who and what", completed: step() > 1 },
    { label: "Review", description: "Check the estimate", completed: step() > 2 },
  ]);
  const row = { display: "flex", "justify-content": "space-between", gap: "var(--ds-space-3)", color: "var(--ds-text)" } as const;
  const reset = () => {
    setConfirmed(false);
    setStep(0);
    setDestination("Lisbon");
    setInterests(["food", "history"]);
    setTravellers(2);
    setBudget("mid");
    setPace("balanced");
  };

  return (
    <div style={{ background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <AppBar title="Wander plan"
        actions={<Badge size="sm">{travellers()} {travellers() === 1 ? "traveller" : "travellers"}</Badge>}>
        <Tooltip content="Pick a place, set the pace, then confirm the estimate." placement="bottom">
          <IconButton aria-label="About trip planning"><Icon name="circle-help" /></IconButton>
        </Tooltip>
      </AppBar>
      <Container maxWidth="md">
        <div style={{ padding: "var(--ds-space-4)", "box-sizing": "border-box" }}>
          <Stack gap={4}>
            <Show when={noteVisible()}>
              <Note tone="info" title="Prices update nightly" onClose={() => setNoteVisible(false)}>
                The estimate below is a starting point — flights and hotels are priced again when you confirm.
              </Note>
            </Show>
            <Show when={!confirmed()} fallback={
              <Card>
                <Stack gap={3} align="start">
                  <Icon name="circle-check" />
                  <Text weight="semibold">Trip planned for {destination() || "your destination"}</Text>
                  <Text size="sm" color="muted">
                    {travellers()} {travellers() === 1 ? "traveller" : "travellers"} leaving {dateLabel()} — {pace()} pace, estimated ${total()}.
                  </Text>
                  <Button variant="secondary" size="sm" onClick={reset}>Plan another trip</Button>
                </Stack>
              </Card>
            }>
              <Stepper steps={steps()} activeStep={step()} onChange={setStep} aria-label="Trip planning" />
              <Card>
                <Show when={step() === 0}>
                  <Stack gap={4}>
                    <Grid spacing={2}>
                      <GridItem xs={12} md={6}>
                        <TextField label="Destination" placeholder="Lisbon" value={destination()} onInput={(e) => setDestination(e.currentTarget.value)} />
                      </GridItem>
                      <GridItem xs={12} md={6}>
                        <DatePicker aria-label="Departure date" native={false} value={departure()} onChange={setDeparture} clearable min={new Date()} placeholder="Pick a departure" />
                      </GridItem>
                    </Grid>
                    <Stack gap={2}>
                      <Text weight="semibold">Pace</Text>
                      <ToggleGroup items={PACES} value={pace()} onChange={(v) => { if (typeof v === "string") setPace(v); }} aria-label="Trip pace" />
                    </Stack>
                  </Stack>
                </Show>
                <Show when={step() === 1}>
                  <Stack gap={4}>
                    <Grid spacing={2}>
                      <GridItem xs={12} md={7}>
                        <MultiSelect label="Interests" options={INTERESTS} value={interests()} onChange={setInterests} hint={`${interests().length} selected`} />
                      </GridItem>
                      <GridItem xs={12} md={5}>
                        <NumberField label="Travellers" value={travellers()} onChange={setTravellers} min={1} max={8} />
                      </GridItem>
                    </Grid>
                    <Stack gap={2}>
                      <Text weight="semibold">Budget per person</Text>
                      <div>
                        <ButtonGroup label="Budget">
                          <For each={BUDGETS}>{(b) => (
                            <Button variant={budget() === b.value ? "primary" : "secondary"} onClick={() => setBudget(b.value)}>{b.label}</Button>
                          )}</For>
                        </ButtonGroup>
                      </div>
                    </Stack>
                  </Stack>
                </Show>
                <Show when={step() === 2}>
                  <Stack gap={3}>
                    <div style={row}><span>Destination</span><strong>{destination() || "—"}</strong></div>
                    <div style={row}><span>Departure</span><strong>{dateLabel()}</strong></div>
                    <div style={row}><span>Travellers</span><strong>{travellers()}</strong></div>
                    <div style={row}><span>Pace</span><strong>{PACES.find((p) => p.value === pace())?.label}</strong></div>
                    <div style={row}><span>Interests</span><strong>{interests().length ? interests().map((i) => INTERESTS.find((x) => x.value === i)?.label ?? i).join(", ") : "None"}</strong></div>
                    <Separator />
                    <div style={row}><span>Estimated total</span><strong>${total()}</strong></div>
                    <div>
                      <Modal
                        open={confirmOpen()}
                        onOpenChange={setConfirmOpen}
                        trigger={<Button variant="primary">Confirm trip</Button>}
                        title="Confirm your trip"
                        description={`${destination() || "Your destination"} · ${dateLabel()} · ${travellers()} ${travellers() === 1 ? "traveller" : "travellers"}`}
                        actions={
                          <>
                            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>Cancel</Button>
                            <Button variant="primary" onClick={() => { setConfirmed(true); setConfirmOpen(false); }}>Confirm — ${total()}</Button>
                          </>
                        }
                      >
                        <Text size="sm">This reserves the estimate for 24 hours. No payment is taken yet.</Text>
                      </Modal>
                    </div>
                  </Stack>
                </Show>
              </Card>
              <Stack direction="row" justify="between" align="center">
                <Button variant="secondary" disabled={step() === 0} onClick={() => setStep(step() - 1)}>Back</Button>
                <Text size="sm" color="muted">Step {step() + 1} of 3</Text>
                <Button variant="secondary" disabled={step() === 2} onClick={() => setStep(step() + 1)}>Next</Button>
              </Stack>
            </Show>
          </Stack>
        </div>
      </Container>
    </div>
  );
}
