import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Pagination } from "../../../components/Pagination";
import "./Pagination.css";

const props = [
  ["total", "number", "-", "Total number of pages."],
  ["page", "number", "-", "Current page, 1-based (controlled)."],
  ["defaultPage", "number", "1", "Initial page (uncontrolled)."],
  ["onChange", "(page: number) => void", "-", "Called when the page changes."],
  ["siblings", "number", "1", "Pages shown on each side of the current page."],
  ["showLabels", "boolean", "false", "Show \"Previous\"/\"Next\" text beside the arrow icons."],
  ["class", "string", "-", "Extra class names."],
];

export default function PaginationPage() {
  const [page, setPage] = createSignal(5);
  return (
    <PageShell title="Pagination" section="Components">
      <div class="pgn">
        <p>Pagination lets people move between pages of a long list, collapsing distant pages into ellipses.</p>

        <h2>Controlled</h2>
        <div class="pgn__row">
          <Pagination total={20} page={page()} onChange={setPage} />
          <span>Page {page()}</span>
        </div>

        <h2>Few pages</h2>
        <div class="pgn__row"><Pagination total={4} /></div>

        <h2>More siblings</h2>
        <div class="pgn__row"><Pagination total={30} defaultPage={15} siblings={2} /></div>

        <h2>With labels</h2>
        <div class="pgn__row"><Pagination total={10} defaultPage={3} showLabels /></div>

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
          <li>Do keep the first and last page reachable.</li>
          <li>Do reset to page 1 when filters change.</li>
          <li>Don't use it for a handful of items; show them all.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Rendered as a <code>nav</code> landmark labelled "Pagination".</li>
          <li>The current page has <code>aria-current="page"</code>; every button has an explicit label.</li>
          <li>Previous and next are disabled at the bounds; all controls are native buttons.</li>
        </ul>
      </div>
    </PageShell>
  );
}
