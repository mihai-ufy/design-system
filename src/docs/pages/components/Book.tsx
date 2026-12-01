import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Book } from "../../../components/Book";
import "./Book.css";

const props = [
  ["title", "string", "-", "Cover title (required)."],
  ["subtitle", "string", "-", "Secondary line under the title."],
  ["color", "string", "var(--ds-primary)", "Any CSS color for the cover."],
  ["width", "number", "180", "Cover width in px; height follows a 3:4 ratio."],
  ["children", "JSX.Element", "-", "Extra cover content such as an illustration."],
  ["class", "string", "-", "Extra class names."],
];

export default function BookPage() {
  return (
    <PageShell title="Book" section="Components">
      <div class="bk">
        <p>Book displays a titled cover for guides, docs or publications.</p>
        <h2>Examples</h2>
        <div class="bk__row">
          <Book title="Design Systems" subtitle="A practical guide" />
          <Book title="Tokens" subtitle="Color and space" color="#0a7a5a" width={140} />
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
          <li>Do use it to represent a guide or publication visually.</li>
          <li>Do keep titles short so they fit the cover.</li>
          <li>Don't use it as a button; wrap it in a link if it navigates.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders with <code>role="img"</code> and an <code>aria-label</code> combining title and subtitle.</li>
          <li>Cover text is hidden from assistive tech to avoid double announcement; ensure white text contrasts with the chosen color.</li>
        </ul>
      </div>
    </PageShell>
  );
}
