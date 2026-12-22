import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { BottomNavigation } from "../../../../packages/core/src/components/BottomNavigation";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { house, search, heart, user } from "@neaguio/design-system-icons/glyphs";

const props: PropRow[] = [
  ["items", "BottomNavigationItem[]", "-", "Destinations to draw: each needs a usable `value` and a non-blank `label`, with an optional `icon` and `disabled`. Duplicates keep the first; a bar with no usable items draws nothing."],
  ["value", "string", "-", "Selected destination (controlled). Unknown, blank or non-string values fall back to the first enabled item."],
  ["defaultValue", "string", "-", "Initially selected destination when uncontrolled. Default: the first enabled item."],
  ["onChange", "(value: string) => void", "-", "Called with the new value when a destination is pressed, also when controlled. Only a function counts."],
  ["showLabels", "boolean", "false", "Only `true` counts: show every label. By default only the selected destination shows its label (as in MUI)."],
  ["position", '"static" | "fixed"', '"static"', "In flow, or pinned to the bottom edge of the viewport. Any other value reads as `\"static\"`."],
  ["aria-label", "string", "-", "Accessible name of the `<nav>`. A blank or non-string name draws no attribute."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "nav attributes", "-", "Forwarded to the `<nav>`; `id`, `data-*` and event handlers included."],
];

const items = [
  { value: "home", label: "Home", icon: <Icon name="house" fallback={house} /> },
  { value: "search", label: "Search", icon: <Icon name="search" fallback={search} /> },
  { value: "favorites", label: "Favorites", icon: <Icon name="heart" fallback={heart} /> },
  { value: "profile", label: "Profile", icon: <Icon name="user" fallback={user} /> },
];

function Controlled() {
  const [value, setValue] = createSignal("home");
  return (
    <div>
      <BottomNavigation items={items} aria-label="Primary" value={value()} onChange={setValue} />
      <p style={{ margin: "var(--ds-space-2) 0 0" }}>Selected: <strong>{value()}</strong></p>
    </div>
  );
}

export default function BottomNavigationPage() {
  return (
    <PageShell title="Bottom navigation" section="Components" description="The bottom tab bar: equal-width destinations with icons and labels, the selected one marked with a top indicator — MUI's BottomNavigation, in this system.">
      <Example code={`<BottomNavigation items={[
  { value: "home", label: "Home", icon: <Icon name="house" fallback={house} /> },
  { value: "search", label: "Search", icon: <Icon name="search" fallback={search} /> },
  { value: "favorites", label: "Favorites", icon: <Icon name="heart" fallback={heart} /> },
  { value: "profile", label: "Profile", icon: <Icon name="user" fallback={user} /> },
]} aria-label="Primary" />`}>
        <BottomNavigation items={items} aria-label="Primary" />
      </Example>

      <Section title="Usage">
        <Example code={`import { BottomNavigation } from "@neaguio/design-system";

<BottomNavigation items={items} defaultValue="home" onChange={(value) => navigate(value)} />`}>
          <BottomNavigation items={items} defaultValue="home" />
        </Example>
      </Section>

      <Section title="Show all labels">
        <Example code={`<BottomNavigation items={items} showLabels aria-label="Primary" />`}>
          <BottomNavigation items={items} showLabels aria-label="Primary" />
        </Example>
        <p>By default only the selected destination shows its label — the icons carry the rest. Set <code>showLabels</code> when the icons alone would be ambiguous.</p>
      </Section>

      <Section title="Controlled">
        <Example code={`const [value, setValue] = createSignal("home");

<BottomNavigation items={items} aria-label="Primary" value={value()} onChange={setValue} />`}>
          <Controlled />
        </Example>
      </Section>

      <Section title="Fixed to the bottom">
        <Example code={`<BottomNavigation items={items} position="fixed" aria-label="Primary" />`}>
          <BottomNavigation items={items} position="fixed" aria-label="Primary" />
        </Example>
        <p><code>position="fixed"</code> pins the bar to the bottom edge of the viewport, out of flow — reserve its height (48px) yourself, or the page content under it will be hidden. The default <code>"static"</code> keeps it in flow, which is what the examples above use.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use at most five destinations — past that, switch to a drawer or a top bar.", "Give every destination an icon and a short label; the label is the accessible name.", "Keep one destination selected at a time, and keep it in sync with the route."]}
          dont={["Use it for in-page sections (use Tabs) or for the top of the app (use AppBar).", "Disable every destination — the bar then has no tab stop and nothing to select.", "Put destructive actions in the bar; it is navigation, not a toolbar."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The bar is a native <code>&lt;nav&gt;</code>; name it with <code>aria-label</code> when the page has more than one landmark.</li>
          <li>The selected destination carries <code>aria-current="page"</code>. Every destination is a named button, even when its label is visually hidden.</li>
          <li>Arrow keys (mirrored in RTL), Home and End move focus only; Enter or Space activates. The selected destination is the single tab stop.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
