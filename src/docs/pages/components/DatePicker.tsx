import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { DatePicker } from "../../../components/DatePicker";
import "./DatePicker.css";

const props = [
  ["value", "Date | null", "-", "Selected date (controlled). null means no date."],
  ["defaultValue", "Date | null", "null", "Initial date (uncontrolled)."],
  ["onChange", "(date: Date | null) => void", "-", "Called when a date is picked or cleared."],
  ["placeholder", "string", '"Pick a date"', "Trigger text when no date is selected."],
  ["disabled", "boolean", "false", "Disables the trigger."],
  ["min / max", "Date", "-", "Earliest / latest selectable date."],
  ["locale", "string", "-", "BCP 47 locale for formatting and the calendar."],
  ["weekStart", "0 | 1", "0", "First day of the week (0 Sunday, 1 Monday)."],
  ["formatOptions", "Intl.DateTimeFormatOptions", "{ dateStyle: \"long\" }", "How the date is shown in the trigger."],
  ["clearable", "boolean", "false", "Show a button that clears the date."],
  ["class", "string", "-", "Extra class names for the root element."],
];

export default function DatePickerPage() {
  const [date, setDate] = createSignal<Date | null>(null);
  return (
    <PageShell title="Date Picker" section="Components">
      <div class="datepicker">
        <p>A date picker combines a button trigger, a popover and a Calendar. Picking a day updates the trigger and closes the popover.</p>

        <h2>Basic</h2>
        <div class="datepicker__box"><DatePicker aria-label="Date" /></div>

        <h2>Controlled</h2>
        <div class="datepicker__box">
          <div class="datepicker__row">
            <DatePicker value={date()} onChange={setDate} clearable placeholder="Select a date" aria-label="Appointment date" />
            <span>{date() ? date()!.toDateString() : "No date selected"}</span>
          </div>
        </div>

        <h2>Formatted, with range limits</h2>
        <div class="datepicker__box">
          <DatePicker
            aria-label="Departure"
            weekStart={1}
            min={new Date()}
            formatOptions={{ weekday: "short", year: "numeric", month: "short", day: "numeric" }}
          />
        </div>

        <h2>Disabled</h2>
        <div class="datepicker__box"><DatePicker disabled defaultValue={new Date()} aria-label="Locked date" /></div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>
        <p>Other button attributes (such as <code>id</code> and <code>aria-label</code>) are passed to the trigger.</p>

        <h2>Usage</h2>
        <ul>
          <li>Do use it for a single date in forms where space is limited.</li>
          <li>Do label it with a visible label or <code>aria-label</code>.</li>
          <li>Don't use it for dates far in the past, such as birthdays, where typing is faster.</li>
          <li>Don't use it for ranges; show a Calendar inline instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The trigger is a button with <code>aria-haspopup="dialog"</code> and <code>aria-expanded</code>.</li>
          <li>Enter or Space opens the popover; Escape closes it and returns focus to the trigger.</li>
          <li>The calendar grid supports arrow keys, Home/End and PageUp/PageDown; days have full-date labels.</li>
          <li>The clear button has <code>aria-label="Clear date"</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
