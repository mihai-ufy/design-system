import { For, Show, createMemo, createSignal } from "solid-js";
import {
  AppBar, BottomNavigation, Button, Card, CardMedia, Chip, Combobox, Fab, FormGroup, IconButton,
  Link, MobileStepper, Note, NumberField, Paper, Rating, Slider, Stack, Stepper, Text, Timeline,
  TimelineContent, TimelineConnector, TimelineDot, TimelineItem, TimelineOppositeContent,
  TimelineSeparator, ToggleGroup, Toolbar,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Used-car marketplace", category: "Application", description: "A used-car search: a range price Slider, a free-solo location Combobox, deletable filter Chips, read-only seller Ratings, an alternate history Timeline, a buying MobileStepper and a vertical sell checklist.", height: 3500 };

type Fuel = "petrol" | "diesel" | "electric" | "hybrid";

interface Car {
  id: number;
  name: string;
  fuel: Fuel;
  price: number;
  km: number;
  location: string;
  year: number;
  rating: number;
  seller: string;
}

const CARS: Car[] = [
  { id: 1, name: "Volkswagen Golf GTI", fuel: "petrol", price: 24900, km: 68000, location: "Lisbon", year: 2019, rating: 4.5, seller: "Alto Cars" },
  { id: 2, name: "Tesla Model 3", fuel: "electric", price: 38500, km: 41200, location: "Porto", year: 2021, rating: 4.8, seller: "North EV" },
  { id: 3, name: "Honda Civic", fuel: "petrol", price: 17800, km: 112000, location: "Faro", year: 2018, rating: 4.2, seller: "Algarve Auto" },
  { id: 4, name: "Toyota Corolla Hybrid", fuel: "hybrid", price: 22400, km: 55300, location: "Lisbon", year: 2020, rating: 4.6, seller: "Baixa Motors" },
  { id: 5, name: "Ford Focus", fuel: "diesel", price: 13900, km: 148000, location: "Braga", year: 2017, rating: 3.9, seller: "Minho Cars" },
  { id: 6, name: "Hyundai Kona Electric", fuel: "electric", price: 31200, km: 29800, location: "Coimbra", year: 2022, rating: 4.7, seller: "Centro EV" },
];

const LOCATIONS = ["Lisbon", "Porto", "Faro", "Braga", "Coimbra"].map((label) => ({ value: label, label }));
const FUELS: { value: Fuel; label: string }[] = [
  { value: "petrol", label: "Petrol" },
  { value: "diesel", label: "Diesel" },
  { value: "electric", label: "Electric" },
  { value: "hybrid", label: "Hybrid" },
];
const PRICE_MIN = 10000;
const PRICE_MAX = 45000;
const KM_MAX = 200000;
const BUY_STEPS = ["Search", "Shortlist", "View", "Offer"];
const SELL_STEPS = [
  { label: "Photos", description: "Six daylight photos, wheels and boot included." },
  { label: "Details", description: "Mileage, service history and any faults, plainly." },
  { label: "Inspection", description: "A mechanic checks brakes, tyres and battery." },
  { label: "Publish", description: "Your car goes live for the price you set." },
];

const euros = (v: number) => `€${v.toLocaleString("en-US")}`;

export default function App14() {
  const [location, setLocation] = createSignal<string | null>(null);
  const [price, setPrice] = createSignal<readonly [number, number]>([PRICE_MIN, PRICE_MAX]);
  const [fuels, setFuels] = createSignal<string[]>(FUELS.map((f) => f.value));
  const [maxKm, setMaxKm] = createSignal(KM_MAX);
  const [saved, setSaved] = createSignal<number[]>([2]);
  const [selected, setSelected] = createSignal<Car>(CARS[0]);
  const [buyStep, setBuyStep] = createSignal(0);
  const [sellStep, setSellStep] = createSignal(0);
  const [nav, setNav] = createSignal("browse");
  const [showNote, setShowNote] = createSignal(true);
  const [offer, setOffer] = createSignal(24900);
  const [notice, setNotice] = createSignal("");

  const visible = createMemo(() => CARS.filter((car) =>
    car.price >= price()[0] && car.price <= price()[1]
    && fuels().includes(car.fuel)
    && car.km <= maxKm()
    && (!location() || car.location.toLowerCase() === location()!.toLowerCase())));

  const restrictions = createMemo(() => {
    const out: { id: string; label: string; clear: () => void }[] = [];
    if (location()) out.push({ id: "location", label: `Location: ${location()}`, clear: () => setLocation(null) });
    if (price()[0] !== PRICE_MIN || price()[1] !== PRICE_MAX)
      out.push({ id: "price", label: `Price ${euros(price()[0])} – ${euros(price()[1])}`, clear: () => setPrice([PRICE_MIN, PRICE_MAX]) });
    for (const f of FUELS) if (!fuels().includes(f.value))
      out.push({ id: `no-${f.value}`, label: `No ${f.label.toLowerCase()}`, clear: () => setFuels((all) => [...all, f.value]) });
    if (maxKm() < KM_MAX) out.push({ id: "km", label: `Up to ${maxKm().toLocaleString("en-US")} km`, clear: () => setMaxKm(KM_MAX) });
    return out;
  });

  const clearAll = () => {
    setLocation(null);
    setPrice([PRICE_MIN, PRICE_MAX]);
    setFuels(FUELS.map((f) => f.value));
    setMaxKm(KM_MAX);
  };
  const toggleSaved = (id: number) =>
    setSaved((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const pickCar = (car: Car) => {
    setSelected(car);
    setOffer(car.price);
    setBuyStep(2);
    setNotice(`${car.name} selected — step 3 of the buying flow.`);
  };
  const offerError = () => (offer() < selected().price * 0.85
    ? `Offers under 85% of ${euros(selected().price)} rarely get answered.`
    : undefined);

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <AppBar position="sticky" elevation={2} title="CarHunt"
        actions={
          <Stack direction="row" align="center" gap={2} style={{ "min-width": 0 }}>
            <IconButton shape="square" aria-label="Notifications"><Icon name="bell" size="sm" /></IconButton>
            <Button size="sm" variant="secondary">Saved ({saved().length})</Button>
          </Stack>
        }>
        <IconButton shape="circle" variant="primary" aria-label="Search cars"><Icon name="search" size="sm" /></IconButton>
      </AppBar>

      <Stack gap={4} style={{ "max-width": "960px", margin: "0 auto", "box-sizing": "border-box" }}>
        <Toolbar variant="dense" disableGutters>
          <Text weight="semibold">Find your next car</Text>
          <span style={{ flex: 1, "min-width": 0 }} />
          <Text size="sm" color="muted">{visible().length} of {CARS.length} cars</Text>
        </Toolbar>

        <Show when={showNote()}>
          <Note tone="info" title="Price alert" icon={<Icon name="bell" size="sm" />} onClose={() => setShowNote(false)}
            action={<Link href="#/blocks" color="secondary" underline="always">Manage alerts</Link>}>
            New cars inside your price range arrive by email, once a day — nothing else.
          </Note>
        </Show>

        <Paper variant="outlined" style={{ "box-sizing": "border-box" }}>
          <Stack gap={4} style={{ padding: "var(--ds-space-4)", "box-sizing": "border-box" }}>
            <Combobox label="Location" allowCustomValue options={LOCATIONS} value={location()} onChange={setLocation}
              placeholder="Search a town, or type your own" hint="Free text is kept as its own town — no match, no results." />
            <Slider label="Price range" min={PRICE_MIN} max={PRICE_MAX} step={500} showValue
              format={euros} value={price()}
              onChange={(v) => { if (Array.isArray(v) && v.length === 2) setPrice(v as readonly [number, number]); }} />
            <ToggleGroup type="multiple" size="sm" variant="outline" aria-label="Fuel"
              items={FUELS.map((f) => ({ value: f.value, label: f.label }))} value={fuels()}
              onChange={(v) => { if (Array.isArray(v)) setFuels(v); }} />
            <NumberField label="Max mileage" decimalScale={0} step={1000} min={20000} max={KM_MAX}
              value={maxKm()} onChange={setMaxKm} suffix={<span>km</span>} />
          </Stack>
        </Paper>

        <Show when={restrictions().length > 0}>
          <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
            <Text size="sm" weight="semibold">Active filters</Text>
            <For each={restrictions()}>{(r) => <Chip onDelete={r.clear}>{r.label}</Chip>}</For>
          </Stack>
        </Show>

        <Show when={visible().length > 0} fallback={
          <Stack gap={2}>
            <Text size="sm" color="muted">No cars match those filters — try a wider price range or clear a filter.</Text>
            <Button variant="secondary" onClick={clearAll}>Clear all filters</Button>
          </Stack>
        }>
          <For each={visible()}>{(car) => (
            <Card padding="none" style={{ overflow: "hidden" }}>
              <CardMedia src={`https://picsum.photos/seed/carhunt-${car.id}/640/320`} alt={car.name} title={car.name}
                href="#/blocks" height={160} />
              <Stack gap={2} style={{ padding: "var(--ds-space-4)", "box-sizing": "border-box" }}>
                <Stack direction="row" align="center" justify="between" wrap style={{ "min-width": 0 }}>
                  <Text weight="semibold" as="h3">{car.name}</Text>
                  <Text weight="semibold">{euros(car.price)}</Text>
                </Stack>
                <Text size="sm" color="muted">{car.year} · {car.km.toLocaleString("en-US")} km · {car.fuel} · {car.location}</Text>
                <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
                  <Rating label={`${car.seller} seller rating`} value={car.rating} readOnly precision={0.5} size="sm" />
                  <Text size="sm" color="muted">{car.seller} · {car.rating.toFixed(1)}</Text>
                </Stack>
                <Stack direction="row" align="center" justify="between" wrap style={{ "min-width": 0 }}>
                  <Button variant="secondary" onClick={() => pickCar(car)}>Details</Button>
                  <IconButton shape="circle" variant={saved().includes(car.id) ? "primary" : "default"}
                    aria-label={saved().includes(car.id) ? `Remove ${car.name} from saved` : `Save ${car.name}`}
                    aria-pressed={saved().includes(car.id) ? "true" : "false"} onClick={() => toggleSaved(car.id)}>
                    <Icon name="heart" size="sm" />
                  </IconButton>
                </Stack>
              </Stack>
            </Card>
          )}</For>
        </Show>

        <Stack gap={2}>
          <Text weight="semibold" as="h3">History — {selected().name}</Text>
          <Timeline position="alternate" size="large" aria-label={`History of ${selected().name}`}>
            <TimelineItem>
              <TimelineSeparator>
                <TimelineDot color="success"><Icon name="check" size="sm" /></TimelineDot>
                <TimelineConnector />
              </TimelineSeparator>
              <TimelineContent>
                <Text weight="semibold">First registered</Text>
                <Text size="sm" color="muted">One owner from new; {selected().location} registration.</Text>
              </TimelineContent>
              <TimelineOppositeContent>{selected().year}</TimelineOppositeContent>
            </TimelineItem>
            <TimelineItem>
              <TimelineSeparator>
                <TimelineDot color="primary" variant="outlined"><Icon name="wrench" size="sm" /></TimelineDot>
                <TimelineConnector />
              </TimelineSeparator>
              <TimelineContent>
                <Text weight="semibold">Dealer service</Text>
                <Text size="sm" color="muted">Brakes, oil and filters, with invoices kept by the seller.</Text>
              </TimelineContent>
              <TimelineOppositeContent>{selected().year + 2}</TimelineOppositeContent>
            </TimelineItem>
            <TimelineItem>
              <TimelineSeparator>
                <TimelineDot color="warning"><Icon name="shield" size="sm" /></TimelineDot>
                <TimelineConnector />
              </TimelineSeparator>
              <TimelineContent>
                <Text weight="semibold">Inspection due</Text>
                <Text size="sm" color="muted">Next check due this year — the seller booked it in advance.</Text>
              </TimelineContent>
              <TimelineOppositeContent>2026</TimelineOppositeContent>
            </TimelineItem>
          </Timeline>
        </Stack>

        <Stack gap={2}>
          <Text weight="semibold" as="h3">Buying flow</Text>
          <MobileStepper variant="progress" steps={BUY_STEPS.length} activeStep={buyStep()} onChange={setBuyStep} />
          <Text size="sm">Step {buyStep() + 1} of {BUY_STEPS.length}: {BUY_STEPS[buyStep()]} — {[
            "Use the filters above to narrow the list.",
            "Save the cars you like with the heart button.",
            "Pick Details on a car to see its history here.",
            "Make an offer below; it is sent to the seller as written.",
          ][buyStep()]}</Text>
          <Show when={buyStep() === 3}>
            <FormGroup label="Your offer" row hint={`Asking ${euros(selected().price)} — a good offer keeps the seller engaged.`} error={offerError()}>
              <NumberField label="Offer" decimalScale={2} step={100} min={0} value={offer()} onChange={setOffer}
                suffix={<span>€</span>} />
              <Button onClick={() => setNotice(`Offer of ${euros(Math.round(offer()))} sent for ${selected().name}.`)}>Send offer</Button>
            </FormGroup>
          </Show>
        </Stack>

        <Stack gap={2}>
          <Text weight="semibold" as="h3">Sell your car</Text>
          <Stepper orientation="vertical" nonLinear steps={SELL_STEPS} activeStep={sellStep()} onChange={setSellStep} />
        </Stack>

        <Stack direction="row" justify="end">
          <Fab size="lg" variant="extended" onClick={() => { setSellStep(0); setNotice("Selling starts with photos — step 1 of the checklist."); }}>
            <Icon name="plus" size="sm" /> Sell your car
          </Fab>
        </Stack>

        <BottomNavigation showLabels aria-label="CarHunt" value={nav()} onChange={setNav} items={[
          { value: "browse", label: "Browse", icon: <Icon name="house" size="sm" /> },
          { value: "saved", label: "Saved", icon: <Icon name="heart" size="sm" /> },
          { value: "sell", label: "Sell", icon: <Icon name="plus" size="sm" /> },
          { value: "profile", label: "Profile", icon: <Icon name="user" size="sm" /> },
        ]} />

        <Show when={notice()}>{(n) => <p role="status" style={{ margin: 0, color: "var(--ds-text)" }}>{n()}</p>}</Show>
      </Stack>
    </div>
  );
}
