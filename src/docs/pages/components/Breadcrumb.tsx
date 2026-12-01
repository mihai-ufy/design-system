import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "../../../components/Breadcrumb";
import "./Breadcrumb.css";

const props = [
  ["Breadcrumb  label", "string", '"Breadcrumb"', "Accessible name of the nav landmark."],
  ["BreadcrumbList", "ol attributes", "-", "Ordered list of items."],
  ["BreadcrumbItem", "li attributes", "-", "Wraps a link, page or ellipsis."],
  ["BreadcrumbLink", "a attributes", "-", "Navigates to an ancestor page (href, onClick, ...)."],
  ["BreadcrumbPage", "span attributes", "-", "The current page; sets aria-current=\"page\"."],
  ["BreadcrumbSeparator", "li attributes", "chevron", "Children replace the default chevron icon."],
  ["BreadcrumbEllipsis", "span attributes", "-", "Marks collapsed items; adds a screen-reader label \"More\"."],
  ["class", "string", "-", "Extra class names on every part."],
];

export default function BreadcrumbPage_() {
  return (
    <PageShell title="Breadcrumb" section="Components">
      <div class="bcr">
        <p>Breadcrumb shows the path to the current page and lets people jump back to any ancestor. It is composed of small parts so you control links and separators.</p>

        <h2>Basic</h2>
        <div class="bcr__row">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="#/">Home</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbLink href="#/components">Components</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <h2>Custom separator</h2>
        <div class="bcr__row">
          <Breadcrumb label="Path">
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="#/">Home</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator>/</BreadcrumbSeparator>
              <BreadcrumbItem><BreadcrumbLink href="#/components">Components</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator>/</BreadcrumbSeparator>
              <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <h2>Collapsed with ellipsis</h2>
        <div class="bcr__row">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="#/">Home</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbLink href="#/components">Components</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Part / prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do end the trail with BreadcrumbPage for the current location.</li>
          <li>Do collapse middle levels with BreadcrumbEllipsis on deep hierarchies.</li>
          <li>Don't use breadcrumbs as the primary navigation or for flat sites.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders a <code>nav</code> landmark labelled "Breadcrumb" (override with <code>label</code>) containing an ordered list.</li>
          <li>The current page has <code>aria-current="page"</code> and is not a link.</li>
          <li>Separators and the ellipsis icon are hidden from assistive tech; the ellipsis adds a visually hidden "More".</li>
        </ul>
      </div>
    </PageShell>
  );
}
