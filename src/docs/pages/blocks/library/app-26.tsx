import { Show, createSignal } from "solid-js";
import {
  Card, Combobox, MultiSelect, SplitButton, Stack, Text, Toaster, toast,
  type ComboboxOption, type MenuEntry,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Dispatch desk, field controls", category: "Application", description: "A dispatch desk whose job form needs the field surface the other blocks never set: Combobox and MultiSelect with names, custom prefix filters, errors and disabled locked instances, a free-solo MultiSelect, and a loading SplitButton whose confirmations arrive as actionable, timed toasts.", height: 900 };

const ROUTES: ComboboxOption[] = [
  { value: "nh", label: "North hall — morning" },
  { value: "nhn", label: "North hall — night" },
  { value: "sh", label: "South hall — morning" },
  { value: "roof", label: "Roof plant — checks" },
  { value: "dock", label: "Dock — loading" },
  { value: "yard", label: "Yard — stores" },
];

const CHANNELS: ComboboxOption[] = [
  { value: "radio", label: "Radio channel" },
  { value: "phone", label: "Phone desk" },
  { value: "paper", label: "Paper log" },
  { value: "screen", label: "Control screen" },
  { value: "walkie", label: "Walkie-talkie" },
];

/** Prefix match, not substring: a code or the start of a label word, so "n" finds North hall and "ro" finds Roof plant. */
const prefixFilter = (option: ComboboxOption, query: string): boolean => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return option.value.toLowerCase().startsWith(q) || option.label.toLowerCase().split(" ").some((word) => word.startsWith(q));
};

export default function App26() {
  const [route, setRoute] = createSignal<string | null>(null);
  const [routeError, setRouteError] = createSignal("");
  const [channels, setChannels] = createSignal<string[]>([]);
  const [channelError, setChannelError] = createSignal("");
  const [assigning, setAssigning] = createSignal(false);
  const [notice, setNotice] = createSignal("");

  const assign = () => {
    if (assigning()) return;
    if (!route()) setRouteError("Pick a route before assigning the job.");
    if (!channels().length) setChannelError("Pick at least one contact channel.");
    if (!route() || !channels().length) {
      setNotice("Nothing assigned — the highlighted fields need a value first.");
      return;
    }
    setAssigning(true);
    setTimeout(() => {
      setAssigning(false);
      setNotice(`Job assigned to ${route()} over ${channels().length} channel${channels().length === 1 ? "" : "s"}.`);
      toast.success({
        title: "Job assigned",
        description: `${route()} · ${channels().join(", ")}`,
        action: "Undo",
        duration: Infinity,
        onAction: () => {
          setNotice("Assignment undone — the job is back in the queue.");
          toast.info({ title: "Assignment undone", duration: 3000 });
        },
      });
    }, 800);
  };

  const secondary: MenuEntry[] = [
    { label: "Assign to backup crew", onSelect: () => setNotice("Backup crew asked to take the job.") },
    { label: "Hold for the next shift", onSelect: () => setNotice("Job held for the next shift.") },
    { type: "separator" },
    { label: "Escalate to the duty lead", danger: true, onSelect: () => setNotice("Escalated to the duty lead.") },
  ];

  const withdraw: MenuEntry[] = [
    { label: "Withdraw this assignment", danger: true, onSelect: () => setNotice("Assignment withdrawn.") },
    { label: "Return to the queue", onSelect: () => setNotice("Job returned to the queue.") },
  ];

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Toaster />
      <Stack gap={4} style={{ "max-width": "720px", margin: "0 auto", "box-sizing": "border-box", "min-width": 0 }}>
        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text as="h3" weight="semibold">Dispatch desk, field controls</Text>
          <Text as="p" size="md">Every control below carries a form <code>name</code> and a prefix filter — type <code>n</code> and only the routes starting with it appear. Locked instances keep the night shift's saved values; the live ones validate on assign and clear their own error as soon as they are fixed.</Text>
          <Show when={notice()}><Text size="sm" role="status">{notice()}</Text></Show>
        </Stack>

        <Card title="Assign a job" padding="md">
          <Stack gap={4} style={{ "min-width": 0 }}>
            <Combobox
              label="Route"
              name="route"
              options={ROUTES}
              value={route()}
              onChange={(v) => { setRoute(v); setRouteError(""); }}
              filter={prefixFilter}
              placeholder="Start typing a route code"
              hint="Prefix match on the code or the first word of the label."
              error={routeError() || undefined}
            />
            <Combobox
              label="Locked depot"
              name="depot-locked"
              options={ROUTES}
              defaultValue="nhn"
              disabled
              hint="Locked for the night shift; only the desk lead can change it."
            />
            <MultiSelect
              label="Contact channels"
              name="channels"
              options={CHANNELS}
              value={channels()}
              onChange={(v) => { setChannels(v); setChannelError(""); }}
              filter={prefixFilter}
              placeholder="Pick channels, or type your own"
              allowCustomValue
              hint="Free-solo: a typed name that matches no channel becomes a channel of its own."
              error={channelError() || undefined}
            />
            <MultiSelect
              label="Locked channels"
              name="channels-locked"
              options={CHANNELS}
              defaultValue={["radio", "paper"]}
              disabled
              hint="The night shift's channels, locked with the depot."
            />
            <Stack gap={2} style={{ "min-width": 0 }}>
              <SplitButton
                variant="secondary"
                size="lg"
                prefix={<Icon name="arrow-right" size="sm" />}
                loading={assigning()}
                onClick={assign}
                items={secondary}
                menuLabel="Other ways to assign"
              >
                Assign job
              </SplitButton>
              <SplitButton
                fullWidth
                variant="ghost"
                onClick={() => setNotice("Assignment withdrawn.")}
                items={withdraw}
                menuLabel="Withdraw options"
              >
                Withdraw assignment
              </SplitButton>
            </Stack>
          </Stack>
        </Card>

        <Card title="Toast timing" padding="md">
          <Stack gap={3} style={{ "min-width": 0 }}>
            <Text size="sm">Toasts carry an action and a lifetime here: the pinned one stays until dismissed or its action is pressed, the short one leaves on its own.</Text>
            <Stack direction="row" gap={2} wrap style={{ "min-width": 0 }}>
              <SplitButton
                variant="secondary"
                size="sm"
                prefix={<Icon name="clock" size="sm" />}
                onClick={() => toast.show({
                  title: "Pinned until dismissed",
                  description: "duration is Infinity, so this toast waits for a hand.",
                  action: "Acknowledge",
                  duration: Infinity,
                  onAction: () => setNotice("Pinned toast acknowledged."),
                })}
                items={[{ label: "Show a short toast instead", onSelect: () => toast.info({ title: "Short toast", description: "This one dismisses itself after three seconds.", duration: 3000 }) }]}
                menuLabel="Toast options"
              >
                Pinned toast
              </SplitButton>
              <SplitButton
                variant="secondary"
                size="sm"
                prefix={<Icon name="check" size="sm" />}
                onClick={() => toast.success({
                  title: "Saved with an action",
                  description: "Undo reports back through onAction.",
                  action: "Undo",
                  duration: 8000,
                  onAction: () => setNotice("Saved change undone from the toast."),
                })}
                items={[{ label: "Report it", onSelect: () => setNotice("Toast reported to the desk.") }]}
                menuLabel="Toast options"
              >
                Action toast
              </SplitButton>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </div>
  );
}
