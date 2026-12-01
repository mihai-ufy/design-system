import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { NavigationMenu } from "../../../components/NavigationMenu";
import "./NavigationMenu.css";

const props = [
  ["items", "NavigationMenuItem[]", "-", "Top-level entries: { value, label, href?, content?, disabled?, active? }. Items with content become disclosure triggers; others are links."],
  ["aria-label", "string", '"Main"', "Accessible name of the nav landmark."],
  ["class", "string", "-", "Extra class names on the nav element."],
];

const links = (names: string[]) => (
  <ul class="navm__links">{names.map((n) => <li><a href="#">{n}</a></li>)}</ul>
);

export default function NavigationMenuPage() {
  return (
    <PageShell title="Navigation Menu" section="Components">
      <div class="navm">
        <p>A collection of links and disclosure panels for site navigation.</p>

        <h2>Basic</h2>
        <div class="navm__box">
          <NavigationMenu aria-label="Example" items={[
            { value: "home", label: "Home", href: "#", active: true },
            { value: "components", label: "Components", content: links(["Button", "Card", "Dialog"]) },
            { value: "guides", label: "Guides", content: links(["Getting started", "Theming"]) },
            { value: "docs", label: "Docs", href: "#" },
          ]} />
        </div>

        <h2>Disabled item</h2>
        <div class="navm__box">
          <NavigationMenu aria-label="With disabled" items={[
            { value: "a", label: "Available", href: "#" },
            { value: "b", label: "Unavailable", content: "Hidden", disabled: true },
          ]} />
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use it for a few top-level site sections, with links grouped inside panels.</li>
          <li>Do mark the current page with <code>active</code>.</li>
          <li>Don't use it for application actions (use Dropdown Menu) or for in-page switching (use Tabs).</li>
          <li>Don't nest panels deeply; keep to one level.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders a <code>nav</code> landmark containing a list; set a unique <code>aria-label</code> if there are several.</li>
          <li>Triggers are buttons with <code>aria-expanded</code> and <code>aria-controls</code> (disclosure pattern).</li>
          <li>Left/Right arrows, Home and End move between top-level items; Tab enters an open panel.</li>
          <li>Escape closes the panel and returns focus to its trigger; clicking outside also closes it.</li>
          <li>The current link has <code>aria-current="page"</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
