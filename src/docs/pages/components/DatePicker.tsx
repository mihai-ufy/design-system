import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { DatePicker } from "../../../../packages/core/src/components/DatePicker";

const props: PropRow[] = [
  ["value", "Date | null", "-", "Selected date (controlled). null means no date. Picking or clearing only calls onChange; the field keeps this value until you update it."],
  ["defaultValue", "Date | null", "null", "Initial date (uncontrolled)."],
  ["onChange", "(date: Date | null) => void", "-", "Called with the picked date (at local midnight), or null when cleared; also when controlled."],
  ["placeholder", "string", '"Pick a date"', "Field text when no date is selected."],
  ["disabled", "boolean", "false", "Disables the trigger (or the native input) and hides the clear button."],
  ["min / max", "Date", "-", "Earliest / latest selectable day, inclusive (the time is ignored). Days outside are disabled in the calendar and rejected by the native input."],
  ["locale", "string", "browser's", "BCP 47 locale for the field text and the calendar. The native picker uses the device's language."],
  ["weekStart", "0 | 1", "0", "First day of the calendar week (0 Sunday, 1 Monday). The native picker ignores it."],
  ["formatOptions", "Intl.DateTimeFormatOptions", '{ dateStyle: "long" }', "How the date is shown in the trigger."],
  ["clearable", "boolean", "false", "Show a \"Clear date\" button while a date is set and the field isn't disabled. Clearing moves focus back to the field."],
  ["native", 'boolean | "auto"', '"auto"', "Use the platform date picker (<input type=\"date\">). \"auto\" does so on touch devices only."],
  ["name", "string", "-", "Form field name; submits the date as YYYY-MM-DD (empty when no date)."],
  ["id", "string", "generated", "id of the trigger (or the native input), for a <label for>."],
  ["class", "string", "-", "Extra class names for the root span, which holds the field and the clear button."],
  ["...rest", "button attributes", "-", "Forwarded to the trigger, or to the input in native mode: aria-label, aria-labelledby, aria-describedby, style, data-*, handlers. In native mode an onClick is not called."],
];

export default function DatePickerPage() {
  const [date, setDate] = createSignal<Date | null>(null);
  return (
    <PageShell title="Date Picker" section="Components" description="A button trigger, a popover and a Calendar in one; picking a day updates the trigger and closes the popover. On touch devices it opens the platform's own date picker instead.">
      <Example minHeight={380} code={`<DatePicker aria-label="Date" />`}>
        <DatePicker aria-label="Date" />
      </Example>

      <Section title="Usage">
        <Code code={`import { DatePicker } from "@neaguio/design-system";

<DatePicker aria-label="Date" onChange={(date) => console.log(date)} />`} />
      </Section>

      <Section title="Controlled" description={<>Pass <code>value</code> and <code>onChange</code>; add <code>clearable</code> to let people reset it.</>}>
        <Example minHeight={380} code={`const [date, setDate] = createSignal<Date | null>(null);

<>
  <DatePicker
    value={date()}
    onChange={setDate}
    clearable
    placeholder="Select a date"
    aria-label="Appointment date"
  />
  <span>{date() ? date()!.toDateString() : "No date selected"}</span>
</>`}>
          <DatePicker value={date()} onChange={setDate} clearable placeholder="Select a date" aria-label="Appointment date" />
          <span>{date() ? date()!.toDateString() : "No date selected"}</span>
        </Example>
      </Section>

      <Section title="Formatted, with range limits" description={<>Use <code>min</code>, <code>max</code>, <code>weekStart</code> and <code>formatOptions</code>.</>}>
        <Example minHeight={380} code={`<DatePicker
  aria-label="Departure"
  weekStart={1}
  min={new Date()}
  formatOptions={{ weekday: "short", year: "numeric", month: "short", day: "numeric" }}
/>`}>
          <DatePicker
            aria-label="Departure"
            weekStart={1}
            min={new Date()}
            formatOptions={{ weekday: "short", year: "numeric", month: "short", day: "numeric" }}
          />
        </Example>
      </Section>

      <Section title="Native picker on touch devices" description={<>By default (<code>native="auto"</code>) phones and tablets get the operating system's date picker: an invisible <code>{'<input type="date">'}</code> sits over the same styled field, so the look and <code>formatOptions</code> stay the same while iOS and Android show their own wheel or calendar sheet. Set <code>native</code> to always use it, or <code>{"native={false}"}</code> to always use the popover.</>}>
        <Example minHeight={120} code={`<DatePicker native aria-label="Check-in" min={new Date()} name="checkin" />`}>
          <DatePicker native aria-label="Check-in" min={new Date()} name="checkin" />
        </Example>
        <ul>
          <li>The OS pickers are large, thumb-friendly, and well supported by VoiceOver and TalkBack. A popover calendar of 36px cells is harder to use on a phone.</li>
          <li>The native picker ignores <code>weekStart</code> and uses the device's language rather than <code>locale</code>. <code>min</code> and <code>max</code> still apply, and out-of-range dates are rejected.</li>
          <li>Desktop browsers have native pickers too, but they look different in each browser and can't be themed, so <code>"auto"</code> keeps the popover there.</li>
        </ul>
      </Section>

      <Section title="Disabled">
        <Example minHeight={120} code={`<DatePicker disabled defaultValue={new Date()} aria-label="Locked date" />`}>
          <DatePicker disabled defaultValue={new Date()} aria-label="Locked date" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for a single date in forms where space is limited.", <>Label it with a visible label (Field) or <code>aria-label</code>.</>, <>Keep the default <code>native="auto"</code> so phones get the platform picker.</>]}
          dont={["Use it for dates far in the past, such as birthdays, where typing is faster.", "Use it for ranges; show a Calendar inline instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The trigger is a button with <code>aria-haspopup="dialog"</code> and <code>aria-expanded</code>. When it is labelled (<code>aria-label</code>, <code>aria-labelledby</code> or a <code>{"<label for>"}</code>), the selected date is added to its name, so screen readers say "Appointment date, May 15, 2024" rather than just the label.</li>
          <li>Enter or Space opens a modal dialog labelled "Choose date" and focuses the selected day (else today, moved into <code>min</code>/<code>max</code>). The rest of the page is hidden from screen readers but still scrolls. Tab cycles through the month buttons and the grid without leaving the dialog; Escape closes it and returns focus to the trigger, and so does picking a day. A press outside also closes it.</li>
          <li>The calendar grid supports arrow keys, Home/End and PageUp/PageDown; days have full-date labels.</li>
          <li>The clear button has <code>aria-label="Clear date"</code>, and clearing moves focus back to the field.</li>
          <li>In native mode the control is a real <code>{'<input type="date">'}</code>, so assistive technology announces it with the platform's date semantics. The styled text over it is <code>aria-hidden</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
