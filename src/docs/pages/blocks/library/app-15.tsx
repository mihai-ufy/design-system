import { For, Show, createMemo, createSignal } from "solid-js";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, Attachment, Avatar, Badge, Bubble,
  BubbleContent, BubbleGroup, BubbleReactions, Button, Card, CardMedia, ChatMessage, Checkbox,
  CollapseGroup, Container, Field, Gauge, Grid, GridItem, IconButton, InputOtp, Item, ItemContent,
  ItemDescription, ItemMedia, ItemTitle, List, ListDivider, ListItem, ListItemText,
  Marker, MarkerContent, Masonry, Menu, MessageScroller, MobileStepper, NativeSelect, Note, NumberField,
  Paper, Popover, Progress, Radio, Rating, Select, Separator, Skeleton, Spinner, Stack, StatusDot,
  Stepper, SwipeableDrawer, Switch, Tabs, Text, Textarea, TextField, ToggleGroup, Tooltip,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Holiday stay booking", category: "Application", description: "A stay search: breakpoint Masonry of listings, swipe drawers for filters and saved stays, a text MobileStepper booking flow, and a host thread with verification.", height: 3200 };

type RoomType = "studio" | "flat" | "house";
interface Stay { id: number; name: string; place: string; price: number; rating: number; rooms: string; host: string; avail: number; tone: "neutral" | "info" | "success" | "warning" | "danger"; status: string; }

const STAYS: Stay[] = [
  { id: 1, name: "Harbour studio, sea-facing", place: "Lisbon", price: 84, rating: 4.8, rooms: "1 room · sleeps 2", host: "Inês", avail: 92, tone: "success", status: "2 rooms left" },
  { id: 2, name: "Tile-roof flat by the funicular", place: "Porto", price: 67, rating: 4.6, rooms: "2 rooms · sleeps 4", host: "Tomás", avail: 64, tone: "info", status: "Available" },
  { id: 3, name: "Alfama house with a courtyard", place: "Lisbon", price: 118, rating: 4.9, rooms: "3 rooms · sleeps 6", host: "Marta", avail: 38, tone: "warning", status: "Filling fast" },
  { id: 4, name: "Dune cottage, ten minutes to the beach", place: "Ericeira", price: 96, rating: 4.7, rooms: "2 rooms · sleeps 4", host: "Rui", avail: 81, tone: "neutral", status: "Available" },
  { id: 5, name: "Old-town loft, piano included", place: "Coimbra", price: 59, rating: 4.4, rooms: "1 room · sleeps 3", host: "Sofia", avail: 55, tone: "neutral", status: "Available" },
  { id: 6, name: "Garden house on the river", place: "Braga", price: 104, rating: 4.8, rooms: "3 rooms · sleeps 5", host: "Paulo", avail: 22, tone: "danger", status: "1 room left" },
];
const ROOM_TYPES: { value: RoomType; label: string }[] = [
  { value: "studio", label: "Studio" }, { value: "flat", label: "Flat" }, { value: "house", label: "House" },
];
const AMENITIES = ["Wi-Fi", "Kitchen", "Washer", "Air conditioning", "Parking"];
const FAQS = [
  ["How does the confirmation code work?", "We send a six-digit code after you request a stay. Enter it on step 2 — it is checked before the host sees your request."],
  ["Can I change my dates?", "Free up to seven days before arrival. After that, the host decides case by case."],
  ["Is the deposit refundable?", "Yes, in full if you cancel more than 30 days before arrival."],
];
const HOST_NOTES = [
  { value: "house", title: "House rules", content: "Quiet after 23:00, shoes off in the courtyard house, and the piano is for listening, not lessons." },
  { value: "checkin", title: "Check-in", content: "Key box by the blue door. The code is in the confirmation message, not in this listing." },
  { value: "parking", title: "Parking", content: "Two free spots by the garden gate; street parking is coin-operated until 20:00." },
];

export default function App15() {
  const [tab, setTab] = createSignal("stays");
  const [selected, setSelected] = createSignal<Stay>(STAYS[0]);
  const [saved, setSaved] = createSignal<number[]>([1, 3]);
  const [roomType, setRoomType] = createSignal<RoomType | undefined>(undefined);
  const [area, setArea] = createSignal("any");
  const [sort, setSort] = createSignal("recommended");
  const [guests, setGuests] = createSignal(2);
  const [breakfast, setBreakfast] = createSignal(false);
  const [amenities, setAmenities] = createSignal<string[]>(["Wi-Fi", "Kitchen"]);
  const [step, setStep] = createSignal(0);
  const [code, setCode] = createSignal("");
  const [length, setLength] = createSignal("3");
  const [arrival, setArrival] = createSignal("afternoon");
  const [busy, setBusy] = createSignal(false);
  const [filtersOpen, setFiltersOpen] = createSignal(false);
  const [savedOpen, setSavedOpen] = createSignal(false);
  const [notice, setNotice] = createSignal("");
  const [showDanger, setShowDanger] = createSignal(true);

  const visible = createMemo(() => {
    let out = STAYS.filter((s) => area() === "any" || s.place === area());
    if (sort() === "price-low") out = [...out].sort((a, b) => a.price - b.price);
    if (sort() === "price-high") out = [...out].sort((a, b) => b.price - a.price);
    if (sort() === "rating") out = [...out].sort((a, b) => b.rating - a.rating);
    return out;
  });
  const someAmenities = () => amenities().length > 0 && amenities().length < AMENITIES.length;
  const allAmenities = () => amenities().length === AMENITIES.length;
  const toggleAmenity = (name: string, on: boolean) =>
    setAmenities((xs) => (on ? [...xs, name] : xs.filter((x) => x !== name)));
  const toggleSaved = (id: number) => {
    const was = saved().includes(id);
    setSaved((ids) => (was ? ids.filter((x) => x !== id) : [...ids, id]));
    setNotice(was ? "Removed from saved stays." : "Saved — find it in Saved stays.");
  };
  const total = () => Math.round(selected().price * Number(length()) * (breakfast() ? 1.15 : 1) * guests() * 0.5) + (breakfast() ? 12 : 0);
  const pickStay = (stay: Stay) => { setSelected(stay); setNotice(`${stay.name} selected — ${stay.price} per night in ${stay.place}.`); };
  const request = () => {
    if (code().length < 6) { setNotice("Enter the six-digit confirmation code on step 2 first."); return; }
    setNotice(`Request sent to ${selected().host} for ${selected().name}: ${length()} nights, ${guests()} guest${guests() === 1 ? "" : "s"}, about $${total()}.`);
  };

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Container maxWidth="lg" disableGutters style={{ "max-width": "960px", margin: "0 auto", "box-sizing": "border-box" }}>
        <Stack gap={2}>
          <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
            <Text as="h1" size="2xl" weight="regular" color="default">Stay in Portugal</Text>
            <Badge size="lg" mono tone="success">6 stays</Badge>
            <StatusDot tone="warning" pulse label="2 rooms left in Lisbon" />
            <span style={{ flex: 1, "min-width": "8px" }} />
            <Tooltip content="Prices include taxes. Cleaning is charged once." placement="top">
              <IconButton aria-label="How prices work"><Icon name="circle-help" size="sm" /></IconButton>
            </Tooltip>
            <Tooltip content="Hosts reply in about an hour" placement="left">
              <IconButton aria-label="Host response time"><Icon name="message-square" size="sm" /></IconButton>
            </Tooltip>
            <Tooltip content="Saved stays open from the right edge" placement="right">
              <IconButton aria-label="Saved stays help"><Icon name="bookmark" size="sm" /></IconButton>
            </Tooltip>
          </Stack>
          <Text as="h2" size="xl" weight="inherit" color="muted">Weekend and week-long homes, checked against your dates before you ask.</Text>
          <Text size="inherit" weight="inherit" color="primary">Filter from the bottom sheet — it opens only from its button, never from the edge.</Text>
        </Stack>

        <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
          <SwipeableDrawer side="bottom" disableSwipeToOpen open={filtersOpen()} onOpenChange={setFiltersOpen}
            trigger={<Button variant="secondary">Filters</Button>} title="Filter stays" description="Room type, area, sort and who is coming.">
            <Stack gap={4} style={{ padding: "var(--ds-space-4)", "box-sizing": "border-box" }}>
              <ToggleGroup type="single" variant="default" size="lg" orientation="vertical" aria-label="Room type"
                items={ROOM_TYPES.map((r) => ({ value: r.value, label: r.label }))} value={roomType()} onChange={(v) => setRoomType(typeof v === "string" ? (v as RoomType) : undefined)} />
              <Field label="Area" description="The city the stay is listed in.">
                {(c) => <NativeSelect {...c} size="lg" value={area()} onChange={(e) => setArea((e.target as HTMLSelectElement).value)}
                  options={[{ value: "any", label: "Anywhere" }, { value: "Lisbon", label: "Lisbon" }, { value: "Porto", label: "Porto" }, { value: "Ericeira", label: "Ericeira" }, { value: "Coimbra", label: "Coimbra" }, { value: "Braga", label: "Braga" }]} />}
              </Field>
              <Select label="Sort by" size="lg" value={sort()} onChange={(v) => setSort(v ?? "recommended")}
                options={[{ value: "recommended", label: "Recommended" }, { value: "price-low", label: "Price: low to high" }, { value: "price-high", label: "Price: high to low" }, { value: "rating", label: "Highest rated" }]} />
              <NumberField label="Guests" size="lg" value={guests()} onChange={setGuests} min={1} max={6} step={1} />
              <Switch size="lg" label="Add breakfast" checked={breakfast()} onChange={setBreakfast} />
              <Stack gap={2}>
                <Checkbox size="sm" label="All amenities" indeterminate={someAmenities()} checked={allAmenities()}
                  onChange={(on) => setAmenities(on ? AMENITIES : [])} />
                <For each={AMENITIES}>{(a) => (
                  <Checkbox size="sm" label={a} checked={amenities().includes(a)} onChange={(on) => toggleAmenity(a, on)} />
                )}</For>
              </Stack>
            </Stack>
          </SwipeableDrawer>
          <Menu placement="top-end" aria-label="Sort stays" trigger={<span>Sort: {sort()}</span>} items={[
            { type: "item", label: "Recommended", onSelect: () => setSort("recommended") },
            { type: "item", label: "Price: low to high", onSelect: () => setSort("price-low") },
            { type: "item", label: "Price: high to low", onSelect: () => setSort("price-high") },
            { type: "separator" },
            { type: "item", label: "Highest rated", onSelect: () => setSort("rating") },
          ]} />
          <Popover placement="top" title="Your dates" trigger="Mar 12 – Mar 15">
            <Stack gap={2}>
              <Text size="sm" color="muted">Three nights, {guests()} guest{guests() === 1 ? "" : "s"}. Change the length on step 1 of the booking flow below.</Text>
              <Button size="sm" variant="secondary" onClick={() => setTab("book")}>Change dates</Button>
            </Stack>
          </Popover>
          <SwipeableDrawer side="end" disableSwipeToClose open={savedOpen()} onOpenChange={setSavedOpen}
            trigger={<Button variant="secondary">Saved ({saved().length})</Button>} title="Saved stays" description="Close this drawer with its close button — the edge swipe is disabled.">
            <List dense disablePadding aria-label="Saved stays">
              <For each={STAYS.filter((s) => saved().includes(s.id))}>{(s, i) => (
                <>
                  <Show when={i() > 0}><ListDivider variant="middle" /></Show>
                  <ListItem disableGutters secondaryAction={<IconButton size="sm" aria-label={`Remove ${s.name} from saved`} onClick={() => toggleSaved(s.id)}><Icon name="x" size="sm" /></IconButton>}>
                    <ListItemText primary={s.name} secondary={`${s.place} · $${s.price} a night`} />
                  </ListItem>
                </>
              )}</For>
            </List>
          </SwipeableDrawer>
        </Stack>

        <Tabs variant="underline" size="lg" aria-label="Stay sections" value={tab()} onChange={setTab} items={[
          { value: "stays", label: "Stays" }, { value: "book", label: "Book" }, { value: "host", label: "Host" }, { value: "faq", label: "FAQ" },
        ]} />

        <Show when={tab() === "stays"}>
          <Stack gap={4}>
            <Show when={showDanger()}>
              <Note tone="danger" title="One room left" icon={<Icon name="triangle-alert" size="sm" />} onClose={() => setShowDanger(false)}>
                The garden house in Braga has a single room left for March. Book it before the next request.
              </Note>
            </Show>
            <Masonry cols={1} xs={1} sm={2} md={2} lg={3} xl={3} spacing={16}>
              <For each={visible()}>{(stay, i) => (
                <Card variant={i() % 2 ? "flat" : "muted"} padding="lg" style={{ overflow: "hidden" }}>
                  <CardMedia src={`https://picsum.photos/seed/stay-${stay.id}/640/420`} alt={stay.name} title={stay.name} height={180} loading="eager" />
                  <Stack gap={2} style={{ padding: "var(--ds-space-4)", "box-sizing": "border-box" }}>
                    <Stack direction="row" align="center" justify="between" wrap gap={2} style={{ "min-width": 0 }}>
                      <Text weight="semibold" as="h3" truncate>{stay.name}</Text>
                      <Text weight="semibold">${stay.price}</Text>
                    </Stack>
                    <Text size="sm" color="muted">{stay.place} · {stay.rooms}</Text>
                    <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
                      <Rating label={`${stay.host}'s rating for ${stay.name}`} value={stay.rating} readOnly size="lg" precision={0.5} />
                      <Text size="sm" color="muted">{stay.rating.toFixed(1)} · {stay.host}</Text>
                    </Stack>
                    <Gauge value={stay.avail} tone="primary" size="sm" showValue label={`${stay.name} availability`} />
                    <Stack direction="row" align="center" justify="between" wrap gap={2} style={{ "min-width": 0 }}>
                      <StatusDot tone={stay.tone} label={stay.status} />
                      <Button size="md" shape="pill" onClick={() => pickStay(stay)}>View</Button>
                    </Stack>
                  </Stack>
                </Card>
              )}</For>
              <Card variant="default" padding="md">
                <Stack gap={2} style={{ padding: "var(--ds-space-4)", "box-sizing": "border-box" }}>
                  <Text as="h5" size="sm" weight="semibold">Floor plan</Text>
                  <CardMedia src="https://picsum.photos/seed/stay-plan/640/360" alt="Floor plan of the selected stay" title="Floor plan" height={140} objectFit="contain" />
                  <Text size="sm" color="muted">{selected().name} — the plan is drawn to scale, doors swing inward.</Text>
                </Stack>
              </Card>
            </Masonry>
            <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
              <Avatar name={selected().host} size="md" shape="square" />
              <Text weight="semibold">{selected().host}</Text>
              <Text size="sm" color="muted">Hosts in {selected().place} · verified in 2024</Text>
              <Progress value={step() === 0 ? 33 : step() === 1 ? 66 : 100} tone="primary" size="lg" showValue label="Booking progress" style={{ flex: 1, "min-width": "160px" }} />
            </Stack>
          </Stack>
        </Show>

        <Show when={tab() === "book"}>
          <Stack gap={4}>
            <Grid justify="center" align="stretch" spacing={2}>
              <GridItem xs={12} md={7}>
                <Paper square style={{ "box-sizing": "border-box" }}>
                  <Stack gap={4} style={{ padding: "var(--ds-space-4)", "box-sizing": "border-box" }}>
                    <MobileStepper variant="text" steps={3} activeStep={step()} onChange={setStep} />
                    <Show when={step() === 0}>
                      <Stack gap={4}>
                        <Text as="h5" size="sm" weight="semibold">1 · Dates and length</Text>
                        <Field label="Length of stay" required description="Nights, counted from check-in." orientation="horizontal">
                          {(c) => <NativeSelect {...c} size="lg" value={length()} onChange={(e) => setLength((e.target as HTMLSelectElement).value)}
                            options={[{ value: "1", label: "1 night" }, { value: "2", label: "2 nights" }, { value: "3", label: "3 nights" }, { value: "5", label: "5 nights" }, { value: "7", label: "7 nights" }]} />}
                        </Field>
                        <TextField size="lg" label="Arrival time" placeholder="16:00" />
                        <Radio orientation="vertical" size="sm" label="Check-in" value={arrival()} onChange={setArrival}
                          options={[{ value: "afternoon", label: "Mid-afternoon" }, { value: "evening", label: "Late evening" }]} />
                      </Stack>
                    </Show>
                    <Show when={step() === 1}>
                      <Stack gap={4}>
                        <Text as="h5" size="sm" weight="semibold">2 · Confirm the code</Text>
                        <InputOtp type="number" length={6} label="Confirmation code" value={code()} onChange={setCode} />
                        <Text size="sm" color="muted">Six digits, from the message after step 1. Enter it before requesting.</Text>
                        <Textarea resize="none" autoResize label="Arrival note" rows={2} maxLength={200} placeholder="Gate code, parking, anything the host should know." />
                        <Stack direction="row" align="center" wrap gap={3} style={{ "min-width": 0 }}>
                          <Spinner size="lg" color="current" value={68} showValue={false} label="Checking availability" />
                          <Skeleton shape="circle" width={40} height={40} static />
                          <Skeleton shape="text" width="70%" static />
                        </Stack>
                        <Text size="sm" color="muted">Availability is checked against the host's calendar when you request — the ring above is what that check looks like.</Text>
                      </Stack>
                    </Show>
                    <Show when={step() === 2}>
                      <Stack gap={4}>
                        <Text as="h5" size="sm" weight="semibold">3 · Review</Text>
                        <Stack gap={1}>
                          <Stack direction="row" justify="between"><Text size="sm">Stay</Text><Text size="sm" weight="semibold">{selected().name}</Text></Stack>
                          <Stack direction="row" justify="between"><Text size="sm">Nights</Text><Text size="sm" weight="semibold">{length()}</Text></Stack>
                          <Stack direction="row" justify="between"><Text size="sm">Guests</Text><Text size="sm" weight="semibold">{guests()}</Text></Stack>
                          <Stack direction="row" justify="between"><Text size="sm">Breakfast</Text><Text size="sm" weight="semibold">{breakfast() ? "Included" : "Not included"}</Text></Stack>
                          <Separator orientation="horizontal" />
                          <Stack direction="row" justify="between"><Text weight="semibold">Total</Text><Text weight="semibold">${total()}</Text></Stack>
                        </Stack>
                        <Stepper orientation="horizontal" alternativeLabel steps={[
                          { label: "Dates" }, { label: "Code" }, { label: "Request" },
                        ]} activeStep={step()} onChange={setStep} />
                        <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
                          <Button variant="primary" size="md" shape="pill" loading={busy()} onClick={() => { setBusy(true); request(); setBusy(false); }}>Request to book</Button>
                          <Button variant="danger" size="md" shape="pill" onClick={() => { setStep(0); setNotice("Booking reset — start again at the dates."); }}>Cancel</Button>
                        </Stack>
                      </Stack>
                    </Show>
                  </Stack>
                </Paper>
              </GridItem>
              <GridItem xs={12} md={5}>
                <Stack gap={4}>
                  <Note tone="warning" title="Breakfast adds 15%" icon={<Icon name="info" size="sm" />}>
                    Breakfast is cooked by the host and charged once per stay, on top of the nightly price.
                  </Note>
                  <Note tone="neutral" title="Free cancellation" icon={<Icon name="shield" size="sm" />}>
                    Full refund up to seven days before arrival; the host keeps the cleaning fee after that.
                  </Note>
                  <Card title="Availability" padding="sm">
                    <Stack gap={2} style={{ padding: "var(--ds-space-3)", "box-sizing": "border-box" }}>
                      <Progress value={selected().avail} tone="success" size="lg" showValue label={`${selected().name} booked`} />
                      <Gauge value={selected().avail} tone="primary" size="md" showValue label={`${selected().name} occupancy`} />
                      <Text size="sm" color="muted">{selected().avail}% of March is already booked for {selected().name}.</Text>
                    </Stack>
                  </Card>
                </Stack>
              </GridItem>
            </Grid>
          </Stack>
        </Show>

        <Show when={tab() === "host"}>
          <Stack gap={4}>
            <MessageScroller defaultScrollPosition="end" label="Messages with {selected().host}">
              <ChatMessage role="system">Conversation started · {selected().place}</ChatMessage>
              <ChatMessage role="user" name="You">Is the courtyard quiet after 23:00?</ChatMessage>
              <ChatMessage role="assistant" name={selected().host}>Yes — the neighbours work weekdays, and the gate closes at midnight.</ChatMessage>
              <ChatMessage role="assistant" name={selected().host}>I left the key-box code with your confirmation.</ChatMessage>
            </MessageScroller>
            <BubbleGroup aria-label="Host quick replies">
              <Bubble align="start"><BubbleContent>Key box is by the blue door.</BubbleContent><BubbleReactions side="top" align="start" aria-label="Reactions"><span>👍</span></BubbleReactions></Bubble>
              <Bubble align="end" variant="secondary"><BubbleContent>Perfect — see you on the 12th.</BubbleContent><BubbleReactions side="bottom" align="end" aria-label="Reactions"><span>❤️</span></BubbleReactions></Bubble>
            </BubbleGroup>
            <Stack gap={2}>
              <Text as="h5" size="sm" weight="semibold">From the host</Text>
              <Attachment name="house-manual.pdf" mediaType="application/pdf" description="14 pages · check-in, heating, waste" />
              <Attachment name="courtyard.jpg" mediaType="image/jpeg" url="https://picsum.photos/seed/courtyard/320/240" description="The courtyard at dusk" variant="card" onRemove={() => setNotice("Photo removed from the host pack.")} />
              <Marker variant="default"><MarkerContent>Last message from {selected().host} · today, 09:12</MarkerContent></Marker>
              <Marker variant="border"><MarkerContent>House rules apply from check-in, not from arrival.</MarkerContent></Marker>
            </Stack>
            <Stack gap={2}>
              <Text as="h5" size="sm" weight="semibold">Amenities and services</Text>
              <Item variant="muted" as="section" size="default">
                <ItemMedia variant="icon"><Icon name="globe" size="sm" /></ItemMedia>
                <ItemContent><ItemTitle>Fast Wi-Fi</ItemTitle><ItemDescription>200 Mbps throughout, code in the manual.</ItemDescription></ItemContent>
              </Item>
              <Item variant="outline" as="section" size="default">
                <ItemMedia variant="image"><img src="https://picsum.photos/seed/kitchen/160/160" alt="" width={48} height={48} style={{ "object-fit": "cover" }} /></ItemMedia>
                <ItemContent><ItemTitle>Fitted kitchen</ItemTitle><ItemDescription>Oven, kettle and a coffee grinder.</ItemDescription></ItemContent>
              </Item>
              <ListDivider variant="full" />
              <Text size="sm" color="muted">Everything above is included in the nightly price except breakfast.</Text>
            </Stack>
          </Stack>
        </Show>

        <Show when={tab() === "faq"}>
          <Stack gap={4}>
            <Accordion type="multiple" collapsible defaultValue={["q0"]}>
              <For each={FAQS}>{(f, i) => (
                <AccordionItem value={`q${i()}`}>
                  <AccordionTrigger>{f[0]}</AccordionTrigger>
                  <AccordionContent>{f[1]}</AccordionContent>
                </AccordionItem>
              )}</For>
            </Accordion>
            <CollapseGroup type="single" defaultValue={["house"]} items={HOST_NOTES} />
            <Stack direction="row" align="center" wrap gap={2} style={{ "min-width": 0 }}>
              <Text size="sm" color="muted">Still unsure?</Text>
              <Separator orientation="vertical" />
              <Button variant="ghost" size="sm" onClick={() => setTab("host")}>Message the host</Button>
            </Stack>
          </Stack>
        </Show>

        <Show when={notice()}>{(n) => <p role="status" style={{ margin: 0, color: "var(--ds-text)" }}>{n()}</p>}</Show>
      </Container>
    </div>
  );
}
