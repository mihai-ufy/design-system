import { Show, createSignal } from "solid-js";
import {
  AlertDialog, Card, CardMedia, Field, Item, ModelSelector, ModelSelectorBar, NumberField,
  ReasoningEffortSelector, SidebarMenu, SidebarMenuButton, SidebarMenuItem, Stack, Switch,
  Text, Textarea, type ModelOption,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Named fields, host-pinned alert", category: "Application", description: "The last unexercised naming and host-control surface: an AlertDialog whose open state a switch owns, a Field pinned to an explicit id, fields named only by aria-label or aria-labelledby with their input and key events reported back, selectors named the same way, and external links carrying target and rel through CardMedia, Item and SidebarMenuButton.", height: 1250 };

const MODELS: ModelOption[] = [
  { id: "review-sonnet", name: "Review Sonnet", provider: "Acme", description: "Balanced review model", efforts: ["low", "medium", "high", "max"] },
  { id: "review-haiku", name: "Review Haiku", provider: "Acme", description: "Fast first pass", efforts: ["low", "medium"] },
  { id: "review-opus", name: "Review Opus", provider: "Acme", description: "Deepest review", efforts: ["high", "max"] },
];

export default function App29() {
  const [alertOpen, setAlertOpen] = createSignal(false);
  const [notice, setNotice] = createSignal("");
  const [coupon, setCoupon] = createSignal("");
  const [couponError, setCouponError] = createSignal("Enter the review code REVIEW10.");
  const [lastInput, setLastInput] = createSignal("");
  const [lastKey, setLastKey] = createSignal("");
  const [model, setModel] = createSignal("review-sonnet");
  const [effort, setEffort] = createSignal<"low" | "medium" | "high" | "max">("medium");

  return (
    <Stack gap={5} style={{ "max-width": "760px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h1">Named fields, host-pinned alert</Text>
        <Text color="muted">Every control here is named without a visible label, or pinned to an id the host chose, and the confirm dialog answers to a switch — not to a trigger.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Card title="Host owns the alert" padding="sm">
        <Stack gap={3}>
          <Text size="sm">The switch is the state: flip it on and the <code>AlertDialog</code> opens through <code>open</code>; close it inside and the switch follows through <code>onOpenChange</code>. Its action and cancel report back, then close — the dialog never decides for itself.</Text>
          <Stack direction="row" gap={4} wrap>
            <Switch label="Publish check" checked={alertOpen()} onChange={setAlertOpen} />
          </Stack>
          <AlertDialog open={alertOpen()} onOpenChange={setAlertOpen} variant="danger" title="Publish the review?"
            description="Publishing posts the review to every reviewer at once. It can be edited afterwards, but the first version is the one people see."
            onAction={() => setNotice("Review published from the host-controlled AlertDialog.")}
            onCancel={() => setNotice("Publishing held — the AlertDialog was cancelled by the host.")}
            actionLabel="Publish now" cancelLabel="Hold" />
        </Stack>
      </Card>

      <Card title="Named by an explicit id" padding="sm">
        <Stack gap={3}>
          <Text size="sm">The <code>Field</code> below takes <code>id="app-29-coupon"</code>, so the label points at that input and the description and error take <code>app-29-coupon-description</code> and <code>app-29-coupon-error</code> — the host can find every part by name instead of guessing a generated id. Typing clears the error.</Text>
          <Field id="app-29-coupon" label="Review code" description="The code on the reviewer's badge. It is not case-sensitive."
            error={couponError() || undefined}>
            {(c) => <input class="ds-input" {...c} value={coupon()} onInput={(e) => { setCoupon(e.currentTarget.value); setCouponError(""); }} placeholder="REVIEW10" />}
          </Field>
          <Text size="sm" color="muted">Input id: <code>app-29-coupon</code> · description: <code>app-29-coupon-description</code> · error: <code>app-29-coupon-error</code></Text>
        </Stack>
      </Card>

      <Card title="Named without a visible label" padding="sm">
        <Stack gap={4}>
          <Text size="sm">No label is drawn for any of these: each control is named by <code>aria-label</code> or <code>aria-labelledby</code> alone. The deposit reports every <code>onInput</code> and <code>onKeyDown</code> it receives — type, then press an arrow key.</Text>
          <Stack direction="row" gap={3} wrap>
            <NumberField aria-label="Deposit in pounds" min={0} max={500} step={5} defaultValue={40}
              onInput={(e) => setLastInput(e.currentTarget.value)}
              onKeyDown={(e) => setLastKey(e.key)} />
            <Stack gap={1}>
              <Text id="app-29-rate-label" size="sm" weight="semibold">Weekly rate</Text>
              <NumberField aria-labelledby="app-29-rate-label" min={0} max={200} step={1} defaultValue={12} />
            </Stack>
          </Stack>
          <Text size="sm" role="status">Last input: <code>{lastInput() || "—"}</code> · last key: <code>{lastKey() || "—"}</code></Text>
          <Textarea aria-label="Handover note" placeholder="What should the next reviewer know first?" defaultValue="Badge photo is booked for the first morning." rows={3} />
          <ModelSelectorBar>
            <ModelSelector aria-label="Choose the review model" models={MODELS} value={model()} onChange={(id) => { setModel(id); setNotice(`Review model: ${id}.`); }} />
            <ReasoningEffortSelector aria-label="Choose reasoning depth" value={effort()} onChange={(e) => { setEffort(e); setNotice(`Reasoning depth: ${e}.`); }} />
          </ModelSelectorBar>
        </Stack>
      </Card>

      <Card title="External links keep their target and rel" padding="sm">
        <Stack gap={3}>
          <Text size="sm">A whole <code>CardMedia</code> opens its source in a new tab, an <code>Item</code> links out the same way, and a <code>SidebarMenuButton</code> carries its own <code>rel</code> — each link passes <code>target</code> and <code>rel</code> through instead of dropping them.</Text>
          <CardMedia src="https://picsum.photos/seed/review-desk/640/360" alt="The review desk in the morning light" title="Review desk" height={160}
            href="https://example.com/review-desk" target="_blank" rel="noreferrer noopener" />
          <Item href="https://example.com/review-policy" target="_blank" rel="noreferrer noopener">
            <Icon name="shield" size="sm" />
            <Text size="sm">Review policy — opens in a new tab</Text>
          </Item>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton href="https://example.com/review-handbook" target="_blank" rel="noopener" isActive icon={<Icon name="book-open" size="sm" />}>Review handbook</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </Stack>
      </Card>
    </Stack>
  );
}
