import { createSignal, Show } from "solid-js";
import {
  Badge, Button, Card, Item, ItemContent, ItemDescription, ItemMedia, ItemTitle, Stack, StatusDot, Tabs, Text, ToggleGroup,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Studio booking desk", category: "Application", description: "A rental-studio desk where the last non-default value triples finally meet on one tag: secondary/small/vertical Tabs, multiple/small/vertical and outline/small/vertical ToggleGroups, outline and muted small Items (as section, button and submit/reset), a row/centre/end Stack status bar, and seven Buttons each pairing a non-default variant, size and shape. Every control below draws three prop values together that no other block ever put on one tag.", height: 2400 };

const SERVICES = [
  { value: "lighting", label: "Lighting rig" },
  { value: "recording", label: "Recording" },
  { value: "stream", label: "Live stream" },
  { value: "catering", label: "Catering" },
];

const GEAR = [
  { value: "camera", label: "Camera A" },
  { value: "microphone", label: "Microphone set" },
  { value: "mixer", label: "Mixer" },
  { value: "lights", label: "Softbox pair" },
];

export default function App34() {
  const [notice, setNotice] = createSignal("");
  const [tab, setTab] = createSignal("desk");
  const [services, setServices] = createSignal<string[]>(["recording"]);
  const [gear, setGear] = createSignal("camera");
  const [slot, setSlot] = createSignal("");

  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h2" size="xl" weight="semibold">Studio booking desk</Text>
        <Text color="muted">One desk, three ways of choosing. The status bar, the tab rail, the choice groups and the booking actions each draw three prop values together that no other block ever put on one tag.</Text>
      </Stack>

      <Stack direction="row" align="center" justify="end" gap={3} wrap style={{ "align-items": "center" }}>
        <StatusDot tone="success" pulse label="Studio B is open" />
        <Text size="sm">Studio B · Open until 22:00</Text>
        <Badge tone="info" size="lg">3 bookings today</Badge>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Tabs variant="secondary" size="sm" orientation="vertical" aria-label="Studio sections" value={tab()} onChange={setTab} items={[
        {
          value: "desk", label: "Desk", content: (
            <Stack gap={4} style={{ "min-width": 0 }}>
              <Card title="Services" padding="sm">
                <Text size="sm">Any number of services, stacked as a small multiple-choice column.</Text>
                <ToggleGroup type="multiple" size="sm" orientation="vertical" aria-label="Services"
                  items={SERVICES} value={services()} onChange={(v) => setServices(Array.isArray(v) ? v : [])} />
              </Card>
              <Card title="Booking actions" padding="sm">
                <Text size="sm">Every action pairs a non-default variant, size and shape: small pills, large circles and large pills, ghost and danger beside secondary.</Text>
                <Stack gap={3}>
                  <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
                    <Button variant="secondary" size="sm" shape="pill" onClick={() => setNotice("Slot held for 30 minutes.")}>Hold slot</Button>
                    <Button variant="ghost" size="sm" shape="pill" onClick={() => setNotice("Note added to the booking.")}>Add note</Button>
                    <Button variant="danger" size="sm" shape="circle" aria-label="Cancel hold" prefix={<Icon name="x" size="sm" />} onClick={() => setNotice("Hold cancelled.")} />
                    <Button variant="secondary" size="lg" shape="circle" aria-label="Book studio" prefix={<Icon name="check" size="sm" />} onClick={() => setNotice("Studio booked.")} />
                  </Stack>
                  <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
                    <Button variant="ghost" size="lg" shape="pill" onClick={() => setNotice("Studio tour started.")}>Tour the studio</Button>
                    <Button variant="ghost" size="lg" shape="circle" aria-label="Call the desk" prefix={<Icon name="bell" size="sm" />} onClick={() => setNotice("The desk was called.")} />
                    <Button variant="danger" size="lg" shape="pill" onClick={() => setNotice("Booking cancelled.")}>Cancel booking</Button>
                  </Stack>
                </Stack>
              </Card>
            </Stack>
          ),
        },
        {
          value: "schedule", label: "Schedule", content: (
            <Stack gap={4} style={{ "min-width": 0 }}>
              <form onSubmit={(e) => { e.preventDefault(); setNotice(`Booking confirmed for ${slot() || "the first free slot"}.`); }}
                onReset={(e) => { e.preventDefault(); setSlot(""); setNotice("Schedule selection cleared."); }}>
                <Stack gap={3}>
                  <Item variant="outline" size="sm" as="section">
                    <ItemMedia variant="icon"><Icon name="clock" size="sm" /></ItemMedia>
                    <ItemContent>
                      <ItemTitle>Morning sessions</ItemTitle>
                      <ItemDescription>Two rooms, one desk. Pick a slot below.</ItemDescription>
                    </ItemContent>
                  </Item>
                  <Item variant="muted" size="sm" as="button" onClick={() => setSlot("09:00 · Studio A")}>
                    <ItemMedia variant="icon"><Icon name="clock" size="sm" /></ItemMedia>
                    <ItemContent>
                      <ItemTitle>09:00 · Studio A</ItemTitle>
                      <ItemDescription>Free · Camera and lighting included</ItemDescription>
                    </ItemContent>
                  </Item>
                  <Item variant="outline" size="sm" as="button" type="submit" onClick={() => setSlot("11:30 · Studio B")}>
                    <ItemMedia variant="icon"><Icon name="clock" size="sm" /></ItemMedia>
                    <ItemContent>
                      <ItemTitle>11:30 · Studio B</ItemTitle>
                      <ItemDescription>Confirm this slot</ItemDescription>
                    </ItemContent>
                  </Item>
                  <Item variant="muted" size="sm" as="button" type="reset">
                    <ItemMedia variant="icon"><Icon name="x" size="sm" /></ItemMedia>
                    <ItemContent>
                      <ItemTitle>Clear the day</ItemTitle>
                      <ItemDescription>Reset the schedule selection</ItemDescription>
                    </ItemContent>
                  </Item>
                  <Item variant="muted" size="sm" as="section">
                    <ItemMedia variant="icon"><Icon name="bell" size="sm" /></ItemMedia>
                    <ItemContent>
                      <ItemTitle>Evening sessions</ItemTitle>
                      <ItemDescription>Full — join the waitlist from the desk.</ItemDescription>
                    </ItemContent>
                  </Item>
                </Stack>
              </form>
            </Stack>
          ),
        },
        {
          value: "gear", label: "Gear", content: (
            <Stack gap={4} style={{ "min-width": 0 }}>
              <Card title="Gear hire" padding="sm">
                <Text size="sm">One piece of gear at a time, outlined as a small vertical column.</Text>
                <ToggleGroup variant="outline" size="sm" orientation="vertical" aria-label="Gear hire"
                  items={GEAR} value={gear()} onChange={(v) => setGear(typeof v === "string" ? v : "camera")} />
              </Card>
              <Card title="Hire notes" padding="sm">
                <Item variant="muted" size="sm" as="section">
                  <ItemMedia variant="icon"><Icon name="check" size="sm" /></ItemMedia>
                  <ItemContent>
                    <ItemTitle>{GEAR.find((g) => g.value === gear())?.label ?? "Camera A"} reserved</ItemTitle>
                    <ItemDescription>Collected at the desk with a signed slip. Late returns lose the deposit.</ItemDescription>
                  </ItemContent>
                </Item>
              </Card>
            </Stack>
          ),
        },
      ]} />
    </Stack>
  );
}
