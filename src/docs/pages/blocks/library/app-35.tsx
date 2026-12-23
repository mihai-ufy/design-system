import { createSignal, Show } from "solid-js";
import {
  Button, Card, Item, ItemContent, ItemDescription, ItemMedia, ItemTitle, Stack, Tabs, Text, ToggleGroup,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Workspace preferences", category: "Application", description: "A preferences desk where four prop values finally meet on one tag: ToggleGroups written out in full (type, variant, size and orientation), Items as buttons with an explicit variant, size, element and type, Text with all four typographic values, and Buttons and Tabs pairing their value triples with loading, fullWidth or disabled. Every control below draws a quadruple no other block ever put on one tag.", height: 2100 };

const MODULES = [
  { value: "calendar", label: "Calendar" },
  { value: "tasks", label: "Tasks" },
  { value: "notes", label: "Notes" },
  { value: "files", label: "Files" },
];

const LAYOUTS = [
  { value: "focused", label: "Focused" },
  { value: "split", label: "Split" },
  { value: "wide", label: "Wide" },
];

const DENSITIES = [
  { value: "comfortable", label: "Comfortable" },
  { value: "compact", label: "Compact" },
];

const PANELS = [
  { value: "activity", label: "Activity" },
  { value: "search", label: "Search" },
  { value: "settings", label: "Settings" },
];

export default function App35() {
  const [notice, setNotice] = createSignal("");
  const [modules, setModules] = createSignal<string[]>(["calendar", "tasks"]);
  const [layout, setLayout] = createSignal("focused");
  const [density, setDensity] = createSignal("comfortable");
  const [panels, setPanels] = createSignal<string[]>(["activity"]);
  const [choice, setChoice] = createSignal("");
  const [saving, setSaving] = createSignal(false);

  const save = () => {
    if (saving()) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setNotice("Preferences saved for this workspace.");
    }, 900);
  };

  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h2" size="xl" weight="semibold">Workspace preferences</Text>
        <Text color="muted">Four values, one tag. Each control below is written out in full — type, variant, size and orientation; variant, size, element and type; the four typographic values — in a combination no other block ever used.</Text>
      </Stack>

      <Show when={notice()}>{(n) => <Text size="sm" role="status">{n()}</Text>}</Show>

      <Card title="Modules" padding="sm">
        <Text size="sm">Any number of modules, as an outlined small vertical column.</Text>
        <ToggleGroup type="multiple" variant="outline" size="sm" orientation="vertical" aria-label="Modules"
          items={MODULES} value={modules()} onChange={(v) => setModules(Array.isArray(v) ? v : [])} />
        <Text size="sm" color="muted">{modules().length} of {MODULES.length} modules on.</Text>
      </Card>

      <Stack gap={5} style={{ "min-width": 0 }}>
        <Card title="Layout" padding="sm">
          <Text size="sm">One layout at a time, as an outlined large vertical column.</Text>
          <ToggleGroup type="single" variant="outline" size="lg" orientation="vertical" aria-label="Layout"
            items={LAYOUTS} value={layout()} onChange={(v) => setLayout(typeof v === "string" ? v : "focused")} />
        </Card>
        <Card title="Density" padding="sm">
          <Text size="sm">One density at a time, as an outlined small row.</Text>
          <ToggleGroup type="single" variant="outline" size="sm" orientation="horizontal" aria-label="Density"
            items={DENSITIES} value={density()} onChange={(v) => setDensity(typeof v === "string" ? v : "comfortable")} />
        </Card>
      </Stack>

      <Card title="Panels" padding="sm">
        <Text size="sm">Any number of panels, as a plain large vertical column.</Text>
        <ToggleGroup type="multiple" variant="default" size="lg" orientation="vertical" aria-label="Panels"
          items={PANELS} value={panels()} onChange={(v) => setPanels(Array.isArray(v) ? v : [])} />
      </Card>

      <Card title="Default actions" padding="sm">
        <Text size="sm">Every row is a button with its variant, size, element and type written out — including the plain <code>type="button"</code> rows that never submit anything.</Text>
        <form onSubmit={(e) => { e.preventDefault(); setNotice(`Default action applied: ${choice() || "the first free choice"}.`); }}
          onReset={(e) => { e.preventDefault(); setChoice(""); setNotice("Default actions cleared."); }}>
          <Stack gap={3}>
            <Item variant="outline" size="sm" as="button" type="button" onClick={() => setChoice("Keep the current defaults")}>
              <ItemMedia variant="icon"><Icon name="check" size="sm" /></ItemMedia>
              <ItemContent>
                <ItemTitle>Keep the current defaults</ItemTitle>
                <ItemDescription>An outlined small button that only reports the choice.</ItemDescription>
              </ItemContent>
            </Item>
            <Item variant="muted" size="default" as="button" type="submit" onClick={() => setChoice("Apply the team defaults")}>
              <ItemMedia variant="icon"><Icon name="settings" size="sm" /></ItemMedia>
              <ItemContent>
                <ItemTitle>Apply the team defaults</ItemTitle>
                <ItemDescription>A muted default-sized button that submits the form.</ItemDescription>
              </ItemContent>
            </Item>
            <Item variant="default" size="sm" as="button" type="reset" onClick={() => setChoice("")}>
              <ItemMedia variant="icon"><Icon name="x" size="sm" /></ItemMedia>
              <ItemContent>
                <ItemTitle>Clear the choices</ItemTitle>
                <ItemDescription>A plain small button that resets the form.</ItemDescription>
              </ItemContent>
            </Item>
            <Item variant="default" size="default" as="button" type="button" onClick={() => setNotice("The all-defaults row only reports, it never submits.")}>
              <ItemMedia variant="icon"><Icon name="bell" size="sm" /></ItemMedia>
              <ItemContent>
                <ItemTitle>All defaults, written out</ItemTitle>
                <ItemDescription>Default variant, default size, button element, button type.</ItemDescription>
              </ItemContent>
            </Item>
          </Stack>
        </form>
      </Card>

      <Card title="Saving" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Stack gap={2}>
            <Text as="h5" size="sm" weight="semibold" color="danger">Danger zone</Text>
            <Text size="sm"><Text as="em" size="sm" weight="semibold" color="primary">Saved locally</Text> until the save below lands, and <Text as="span" size="xs" weight="medium" color="warning">review needed</Text> when a module changes.</Text>
          </Stack>
          <Stack gap={3}>
            <Button variant="secondary" size="lg" shape="pill" loading={saving()} onClick={save}>Save preferences</Button>
            <Button variant="ghost" size="sm" shape="pill" fullWidth onClick={() => { setModules(["calendar"]); setLayout("focused"); setDensity("comfortable"); setPanels(["activity"]); setNotice("Reset to the starting preferences."); }}>Reset to starting preferences</Button>
            <Button variant="danger" size="sm" shape="circle" aria-label="Delete workspace" prefix={<Icon name="x" size="sm" />} onClick={() => setNotice("Deletion needs a second confirmation, so nothing was deleted.")} />
          </Stack>
          <Stack gap={2}>
            <Text size="sm">Locked sections — an underline small vertical tab list, disabled as a whole:</Text>
            <Tabs variant="underline" size="sm" orientation="vertical" disabled defaultValue="today" aria-label="Locked sections" items={[
              { value: "today", label: "Today" },
              { value: "week", label: "This week" },
              { value: "month", label: "This month" },
            ]} />
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
}
