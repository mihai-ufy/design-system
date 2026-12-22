import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { AppBar } from "../../../../packages/core/src/components/AppBar";
import { Button } from "../../../../packages/core/src/components/Button";
import { IconButton } from "../../../../packages/core/src/components/IconButton";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { menu, search } from "@neaguio/design-system-icons/glyphs";

const props: PropRow[] = [
  ["position", '"static" | "sticky" | "fixed" | "absolute"', '"static"', "Where the bar sits. `\"sticky\"`/`\"fixed\"`/`\"absolute\"` pin it to the top edge; any other value reads as `\"static\"`."],
  ["color", '"default" | "primary" | "secondary" | "inherit"', '"default"', "Surface colour: `\"primary\"` fills the bar with on-primary text, `\"secondary\"` uses a muted surface, `\"inherit\"` is transparent. Any other value reads as `\"default\"`."],
  ["variant", '"elevation" | "outlined"', '"elevation"', "`\"outlined\"` draws only a bottom border and ignores `elevation`. Any other value reads as `\"elevation\"`."],
  ["elevation", "number", "4", "Shadow strength, 0–24. Non-numbers read as 4, non-integers floor, out-of-range values clamp. Ignored by `variant=\"outlined\"`."],
  ["title", "string", "-", "Bar title, drawn as a plain span (not a heading). A blank or non-string title draws nothing."],
  ["actions", "JSX.Element", "-", "Right-hand actions, pushed to the right edge. Blank or empty actions draw no actions slot."],
  ["children", "JSX.Element", "-", "Leading content in the start slot (menu button, logo, back link). Blank or empty children draw no start slot."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "header attributes", "-", "Forwarded to the `<header>`; `id`, `aria-*`, `data-*` and event handlers included."],
];

export default function AppBarPage() {
  return (
    <PageShell title="App bar" section="Components" description="The top of an app: a header with leading content, a title and right-hand actions — MUI's AppBar, in this system.">
      <Example code={`<AppBar title="Dashboard">
  <IconButton aria-label="Open menu">
    <Icon name="menu" fallback={menu} />
  </IconButton>
</AppBar>`}>
        <AppBar title="Dashboard">
          <IconButton aria-label="Open menu">
            <Icon name="menu" fallback={menu} />
          </IconButton>
        </AppBar>
      </Example>

      <Section title="Usage">
        <Example code={`import { AppBar } from "@neaguio/design-system";

<AppBar title="Settings" actions={<Button variant="primary">Save</Button>} />`}>
          <AppBar title="Settings" actions={<Button variant="primary">Save</Button>} />
        </Example>
      </Section>

      <Section title="Colours and variants">
        <Example code={`<AppBar color="primary" title="Primary" />
<AppBar color="secondary" title="Secondary" />
<AppBar variant="outlined" title="Outlined" />
<AppBar variant="outlined" elevation={24} title="Outlined ignores elevation" />`}>
          <div style={{ display: "flex", "flex-direction": "column", gap: "var(--ds-space-3)" }}>
            <AppBar color="primary" title="Primary" />
            <AppBar color="secondary" title="Secondary" />
            <AppBar variant="outlined" title="Outlined" />
            <AppBar variant="outlined" elevation={24} title="Outlined ignores elevation" />
          </div>
        </Example>
      </Section>

      <Section title="Elevation">
        <Example code={`<AppBar elevation={0} title="Elevation 0" />
<AppBar elevation={2} title="Elevation 2" />
<AppBar elevation={12} title="Elevation 12" />`}>
          <div style={{ display: "flex", "flex-direction": "column", gap: "var(--ds-space-3)" }}>
            <AppBar elevation={0} title="Elevation 0" />
            <AppBar elevation={2} title="Elevation 2" />
            <AppBar elevation={12} title="Elevation 12" />
          </div>
        </Example>
      </Section>

      <Section title="Position">
        <Example code={`<AppBar position="sticky" title="Sticky — stays at the top while this page scrolls" actions={
  <IconButton aria-label="Search"><Icon name="search" fallback={search} /></IconButton>
} />`}>
          <AppBar position="sticky" title="Sticky — stays at the top while this page scrolls"
            actions={<IconButton aria-label="Search"><Icon name="search" fallback={search} /></IconButton>} />
        </Example>
        <p>Use <code>position="sticky"</code> for a bar that stays visible while scrolling — it stays in flow, so nothing else needs adjusting. <code>position="fixed"</code> and <code>"absolute"</code> take the bar out of flow: reserve its height yourself, or the content under it will slide beneath.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Put the primary navigation and the page title in the start slot, and actions the user takes next in `actions`.", "Use `color=\"primary\"` for the main app bar and `color=\"default\"` for secondary bars.", "Use `position=\"sticky\"` when the bar must stay reachable on long pages."]}
          dont={["Render more than one primary app bar on a page.", "Put a second heading in `title` — it is a plain span; the page's own `<h1>` stays the heading.", "Use `position=\"fixed\"` without reserving space for the bar."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The bar is a native <code>&lt;header&gt;</code>, so landmarks and reading order work without extra roles.</li>
          <li>The title is a plain span, not a heading: it never competes with the page's heading hierarchy.</li>
          <li>Icon-only actions need an accessible name — give <code>IconButton</code> an <code>aria-label</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
