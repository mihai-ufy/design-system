import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { RelativeTimeCard } from "../../../components/RelativeTimeCard";
import "./RelativeTimeCard.css";

const props = [
  ["date", "Date | string | number", "-", "The moment to display."],
  ["locale", "string", "browser", "BCP 47 locale for formatting."],
  ["now", "Date | number", "Date.now()", "Reference time for the relative text."],
  ["class", "string", "-", "Extra class names."],
];

export default function RelativeTimeCardPage() {
  const ago = (ms: number) => new Date(Date.now() - ms);
  return (
    <PageShell title="RelativeTimeCard" section="Components">
      <div class="rtc">
        <p>RelativeTimeCard shows a friendly relative time and reveals the exact date on hover or focus.</p>

        <h2>Examples</h2>
        <div class="rtc__row">
          <RelativeTimeCard date={ago(5 * 60e3)} />
          <RelativeTimeCard date={ago(3 * 3600e3)} />
          <RelativeTimeCard date={ago(40 * 86400e3)} />
          <RelativeTimeCard date={new Date(Date.now() + 2 * 86400e3)} />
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
          <li>Do use it for activity feeds and recent changes.</li>
          <li>Don't use it where the exact time is required at a glance.</li>
          <li>Note the text is computed once at render and does not tick.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Renders a <code>time</code> element with a machine-readable <code>datetime</code>.</li>
          <li>It is focusable, so keyboard users can open the exact date tooltip.</li>
        </ul>
      </div>
    </PageShell>
  );
}
