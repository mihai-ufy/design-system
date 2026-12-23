import { Show, createSignal } from "solid-js";
import {
  Chart, Choicebox, CommandMenu, Gauge, NativeSelect, NavigationMenu, Pagination, Paper, Progress,
  Radio, Rating, Select, Slider, Stack, Stepper, Tabs, Text,
  type ChartDatum, type TabItem,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "First day, at the edges", category: "Application", description: "A first-day welcome desk built on the edges the other blocks never drew: data-array fields (CommandItem keywords, ChartSeries colors, StepperStep icons and disabled steps, option descriptions and disabled options, a disabled TabItem) and boundary states — Progress and Gauge at 0 and 100, an unrated Rating, a one-page Pagination, a Slider pinned at min === max, and a Chart with no rows at all.", height: 1180 };

const NAV = [
  { value: "welcome", label: <Text size="sm">Welcome</Text>, href: "#/blocks", active: true },
  {
    value: "handbook",
    label: <Text size="sm">Handbook</Text>,
    content: (
      <Stack gap={2}>
        <Text size="sm">The handbook covers hours, holidays and who to ask first. It is the same for every hall.</Text>
        <Text size="sm" color="muted">Printed copies sit by the front desk.</Text>
      </Stack>
    ),
  },
  { value: "benefits", label: <Text size="sm">Benefits</Text>, disabled: true },
  { value: "payroll", label: <Text size="sm">Payroll</Text>, href: "#/blocks" },
];

const COMMANDS = [
  { id: "badge", label: "Print a badge", group: "Paperwork", icon: <Icon name="user" size="sm" />, shortcut: "B", keywords: "photo id pass", onSelect: () => {} },
  { id: "tour", label: "Book the hall tour", group: "Paperwork", icon: <Icon name="house" size="sm" />, keywords: "walkthrough rooms", onSelect: () => {} },
  { id: "laptop", label: "Collect a laptop", group: "Kit", icon: <Icon name="terminal" size="sm" />, keywords: "computer charger login", onSelect: () => {} },
  { id: "locker", label: "Assign a locker", group: "Kit", icon: <Icon name="lock" size="sm" />, keywords: "key storage", onSelect: () => {} },
];

const WEEK: ChartDatum[] = [
  { label: "Mon", visits: 4, signups: 1 },
  { label: "Tue", visits: 6, signups: 3 },
  { label: "Wed", visits: 5, signups: 2 },
  { label: "Thu", visits: 8, signups: 4 },
  { label: "Fri", visits: 7, signups: 3 },
];

const PAPER_TABS: TabItem[] = [
  { value: "id", label: "ID check", content: <Text size="sm">Passport or driving licence, copied at the desk. Nothing leaves the building.</Text> },
  { value: "right", label: "Right to work", disabled: true, content: <Text size="sm">Checked by payroll on day two.</Text> },
  { value: "contract", label: "Contract", content: <Text size="sm">Two copies: one signed here, one to keep.</Text> },
];

export default function App27() {
  const [step, setStep] = createSignal(0);
  const [rating, setRating] = createSignal(0);
  const [notice, setNotice] = createSignal("Nothing picked yet — the desk starts empty on purpose.");
  const [tab, setTab] = createSignal("id");

  return (
    <Stack gap={6} style={{ "max-width": "720px", margin: "0 auto", padding: "var(--ds-space-5)" }}>
      <Stack gap={1}>
        <Text as="h1">First day at North Hall</Text>
        <Text color="muted">Welcome. Everything below is at an edge: empty, full, single, or fixed — the way day one actually arrives.</Text>
      </Stack>

      <NavigationMenu items={NAV} aria-label="First day" />

      <CommandMenu
        items={COMMANDS.map((c) => ({ ...c, onSelect: () => setNotice(`Queued: ${c.label}.`) }))}
        placeholder="Search first-day tasks…"
      />

      <Stepper
        activeStep={step()}
        onChange={(n) => { setStep(n); setNotice(`Step ${n + 1} of 4.`); }}
        aria-label="First-day paperwork"
        steps={[
          { label: "Paperwork", icon: <Icon name="check" size="sm" />, completed: true, content: <Text size="sm">ID and contract done at the desk.</Text> },
          { label: "Badge photo", icon: <Icon name="user" size="sm" />, disabled: true, content: <Text size="sm">The photographer is away until day two, so this step waits.</Text> },
          { label: "Hall tour", content: <Text size="sm">Thirty minutes, starting at the front desk.</Text> },
          { label: "First week", content: <Text size="sm">Buddy rota and first shifts.</Text> },
        ]}
      />

      <Paper style={{ padding: "var(--ds-space-5)" }}>
        <Stack gap={5}>
          <Text as="h2">Choose how you get paid</Text>
          <Radio
            label="Pay method"
            name="pay-method"
            onChange={(v) => setNotice(`Pay method: ${v}.`)}
            options={[
              { value: "bank", label: "Bank transfer", description: "Into your account on the 28th." },
              { value: "cash", label: "Cash at the desk", description: "Fridays only, with ID." },
              { value: "card", label: "Payroll card", description: "Locked until the first cycle.", disabled: true },
            ]}
          />
          <Choicebox
            label="First-week kit"
            name="first-week-kit"
            multiple
            onChange={(v) => setNotice(`Kit: ${v.join(", ") || "none"}.`)}
            options={[
              { value: "laptop", label: "Laptop", description: "Charged, logged in, in the front desk drawer." },
              { value: "keys", label: "Hall keys", description: "Signed out against your name." },
              { value: "uniform", label: "Uniform", description: "Sizing is measured on day two.", disabled: true },
            ]}
          />
          <Stack gap={3} style={{ "flex-direction": "row", "flex-wrap": "wrap" }}>
            <Select
              label="Home hall"
              placeholder="Pick a hall…"
              onChange={(v) => setNotice(`Home hall: ${v ?? "none"}.`)}
              options={[
                { value: "north", label: "North hall" },
                { value: "south", label: "South hall" },
                { value: "roof", label: "Roof plant", disabled: true },
              ]}
            />
            <NativeSelect
              aria-label="Shift pattern"
              placeholder="Shift pattern"
              defaultValue="early"
              options={[
                { label: "Weekdays", options: [{ value: "early", label: "Early — 06:00" }, { value: "late", label: "Late — 14:00" }] },
                { label: "Weekends", disabled: true, options: [{ value: "weekend", label: "Weekend — 09:00" }] },
              ]}
            />
          </Stack>
          <Tabs items={PAPER_TABS} value={tab()} onChange={setTab} aria-label="Paperwork" />
        </Stack>
      </Paper>

      <Paper style={{ padding: "var(--ds-space-5)" }}>
        <Stack gap={4}>
          <Text as="h2">Where things stand</Text>
          <Progress value={0} showValue label="Onboarding complete" />
          <Progress value={100} showValue tone="success" label="Welcome pack handed over" />
          <Stack gap={3} style={{ "flex-direction": "row", "flex-wrap": "wrap" }}>
            <Gauge value={0} max={100} label="Hours worked" />
            <Gauge value={100} max={100} tone="success" label="Checklist signed" />
          </Stack>
          <Stack gap={1}>
            <Text size="sm">How was the welcome?</Text>
            <Rating value={rating()} onChange={(v) => { setRating(v); setNotice(`Welcome rated ${v} of 5.`); }} />
            <Text size="sm" color="muted">Unrated until you pick a star.</Text>
          </Stack>
          <Slider label="Team size for onboarding" min={5} max={5} value={5} showValue />
          <Pagination total={1} page={1} showLabels aria-label="First-day pages" />
        </Stack>
      </Paper>

      <Stack gap={4}>
        <Text as="h2">Visitors this week</Text>
        <Chart
          type="bar"
          height={200}
          aria-label="Visitors and signups this week"
          data={WEEK}
          series={[
            { key: "visits", label: "Visits", color: "var(--ds-chart-2)" },
            { key: "signups", label: "Signups", color: "var(--ds-chart-4)" },
          ]}
        />
        <Text as="h2">Last week (no rows yet)</Text>
        <Chart
          type="line"
          height={160}
          aria-label="Visitors last week"
          data={[]}
          series={[{ key: "visits", label: "Visits", color: "var(--ds-chart-1)" }]}
        />
      </Stack>

      <Show when={notice()}>{(n) => <p role="status" style={{ margin: 0 }}>{n()}</p>}</Show>
    </Stack>
  );
}
