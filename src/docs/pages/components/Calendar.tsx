import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Calendar } from "../../../components/Calendar";
import "./Calendar.css";

const props = [
  ["value", "Date | null", "-", "Selected date (controlled)."],
  ["defaultValue", "Date | null", "null", "Initial selected date (uncontrolled)."],
  ["onChange", "(date: Date) => void", "-", "Called when a date is picked."],
  ["min / max", "Date", "-", "Dates outside the range are disabled."],
  ["weekStart", "0 | 1", "0", "0 starts on Sunday, 1 on Monday."],
  ["locale", "string", "browser", "BCP 47 locale for month and weekday names."],
  ["class", "string", "-", "Extra class names."],
];

export default function CalendarPage() {
  const [date, setDate] = createSignal<Date | null>(null);
  const today = new Date();
  return (
    <PageShell title="Calendar" section="Components">
      <div class="cal">
        <p>Calendar displays a month grid so people can pick a single date.</p>

        <h2>Default</h2>
        <div class="cal__row">
          <Calendar value={date()} onChange={setDate} />
          <span>{date() ? date()!.toDateString() : "No date selected"}</span>
        </div>

        <h2>Range limits and Monday start</h2>
        <div class="cal__row">
          <Calendar weekStart={1} min={new Date(today.getFullYear(), today.getMonth(), 5)} max={new Date(today.getFullYear(), today.getMonth(), 25)} />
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
          <li>Do use it for dates near today where seeing the weekday helps.</li>
          <li>Do set <code>min</code> and <code>max</code> to prevent invalid choices.</li>
          <li>Don't use it for birthdates far in the past; a text input is faster.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Uses <code>role="grid"</code> with a single tab stop; days have full-date labels.</li>
          <li>Arrow keys move by day or week, Home/End by week edge, PageUp/PageDown by month; Enter or Space selects.</li>
          <li>Today is marked with <code>aria-current="date"</code>; the month title is a live region.</li>
        </ul>
      </div>
    </PageShell>
  );
}
