import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { NavigationMenu } from "../../../../packages/core/src/components/NavigationMenu";
import "./NavigationMenu.css";

const props: PropRow[] = [
  ["items", "NavigationMenuItem[]", "-", "Top-level entries: { value, label, href?, content?, disabled?, active? }. Items with usable content become disclosure triggers; others are links. An item with a blank or dangerous (`javascript:`/`data:`/`vbscript:`) href, a blank label, or a duplicate value draws nothing."],
  ["aria-label", "string", '"Main"', "Accessible name of the nav landmark. A blank one reads as \"Main\"."],
  ["class", "string", "-", "Extra class names on the nav element."],
];

const links = (names: string[]) => (
  <ul class="navm__links">{names.map((n) => <li><a href="#/components/navigation-menu">{n}</a></li>)}</ul>
);

export default function NavigationMenuPage() {
  return (
    <PageShell title="Navigation menu" section="Components" description="A collection of links and disclosure panels for site navigation.">
      <Example align="stretch" minHeight={260} class="navm" code={`<NavigationMenu aria-label="Example" items={[
  { value: "home", label: "Home", href: "/", active: true },
  { value: "components", label: "Components", content: <Links /> },
  { value: "guides", label: "Guides", content: <Links /> },
  { value: "docs", label: "Docs", href: "/docs" },
]} />`}>
        <NavigationMenu aria-label="Example" items={[
          { value: "home", label: "Home", href: "#/components/navigation-menu", active: true },
          { value: "components", label: "Components", content: links(["Button", "Card", "Dialog"]) },
          { value: "guides", label: "Guides", content: links(["Getting started", "Theming"]) },
          { value: "docs", label: "Docs", href: "#/getting-started/introduction" },
        ]} />
      </Example>

      <Section title="Usage">
        <Code code={`import { NavigationMenu } from "@neaguio/design-system";

<NavigationMenu
  aria-label="Main"
  items={[
    { value: "home", label: "Home", href: "/", active: true },
    { value: "guides", label: "Guides", content: <GuideLinks /> },
  ]}
/>`} />
      </Section>

      <Section title="Disabled item" description="Disabled items cannot open their panel.">
        <Example align="stretch" minHeight={120} code={`<NavigationMenu aria-label="With disabled" items={[
  { value: "a", label: "Available", href: "#" },
  { value: "b", label: "Unavailable", content: "Hidden", disabled: true },
]} />`}>
          <NavigationMenu aria-label="With disabled" items={[
            { value: "a", label: "Available", href: "#/components/navigation-menu" },
            { value: "b", label: "Unavailable", content: "Hidden", disabled: true },
          ]} />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a 160px host the list wraps and long labels break inside their control; an open panel anchors to the inline-end when a start anchor would run past the viewport.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <NavigationMenu aria-label="Narrow" items={[
    { value: "home", label: "Home", href: "#/components/navigation-menu", active: true },
    { value: "very-long-unbreakable-section-name", label: "very-long-unbreakable-section-name", content: <span>Panel body</span> },
    { value: "docs", label: "Docs", href: "#/getting-started/introduction" },
  ]} />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <NavigationMenu aria-label="Narrow" items={[
              { value: "home", label: "Home", href: "#/components/navigation-menu", active: true },
              { value: "very-long-unbreakable-section-name", label: "very-long-unbreakable-section-name", content: <span>Panel body</span> },
              { value: "docs", label: "Docs", href: "#/getting-started/introduction" },
            ]} />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for a few top-level site sections, with links grouped inside panels.", <>Mark the current page with <code>active</code>.</>]}
          dont={["Use it for application actions (use Dropdown Menu) or in-page switching (use Tabs).", "Nest panels deeply; keep to one level."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders a <code>nav</code> landmark containing a list; set a unique <code>aria-label</code> if there are several.</li>
          <li>Triggers are buttons with <code>aria-expanded</code> and <code>aria-controls</code> (disclosure pattern).</li>
          <li>Left/Right arrows, Home and End move between top-level items; Tab enters an open panel.</li>
          <li>Escape closes the panel and returns focus to its trigger; clicking outside also closes it.</li>
          <li>The current link has <code>aria-current="page"</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
