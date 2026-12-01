import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { DatePicker } from "../../../components/DatePicker";

const props: PropRow[] = [
  ["value", "Date | null", "-", "Selected date (controlled). null means no date."],
  ["defaultValue", "Date | null", "null", "Initial date (uncontrolled)."],
  ["onChange", "(date: Date | null) => void", "-", "Called when a date is picked or cleared."],
  ["placeholder", "string", '"Pick a date"', "Trigger text when no date is selected."],
  ["disabled", "boolean", "false", "Disables the trigger."],
  ["min / max", "Date", "-", "Earliest / latest selectable date."],
  ["locale", "string", "-", "BCP 47 locale for formatting and the calendar."],
  ["weekStart", "0 | 1", "0", "First day of the week (0 Sunday, 1 Monday)."],
  ["formatOptions", "Intl.DateTimeFormatOptions", '{ dateStyle: "long" }', "How the date is shown in the trigger."],
  ["clearable", "boolean", "false", "Show a button that clears the date."],
  ["class", "string", "-", "Extra class names for the root element."],
];

export default function DatePickerPage() {
  const [date, setDate] = createSignal<Date | null>(null);
  return (
    <PageShell title="Date Picker" section="Components" description="A button trigger, a popover and a Calendar in one; picking a day updates the trigger and closes the popover.">
      <Example minHeight={380} code={`<DatePicker aria-label="Date" />`}>
        <DatePicker aria-label="Date" />
      </Example>

      <Section title="Usage">
        <Code code={`import { DatePicker } from "design-system";

<DatePicker aria-label="Date" onChange={(date) => …} />`} />
      </Section>

      <Section title="Controlled" description={<>Pass <code>value</code> and <code>onChange</code>; add <code>clearable</code> to let people reset it.</>}>
        <Example minHeight={380} code={`const [date, setDate] = createSignal<Date | null>(null);

<DatePicker
  value={date()}
  onChange={setDate}
  clearable
  placeholder="Select a date"
  aria-label="Appointment date"
/>`}>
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

      <Section title="Disabled">
        <Example minHeight={120} code={`<DatePicker disabled defaultValue={new Date()} aria-label="Locked date" />`}>
          <DatePicker disabled defaultValue={new Date()} aria-label="Locked date" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for a single date in forms where space is limited.", <>Label it with a visible label or <code>aria-label</code>.</>]}
          dont={["Use it for dates far in the past, such as birthdays, where typing is faster.", "Use it for ranges; show a Calendar inline instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The trigger is a button with <code>aria-haspopup="dialog"</code> and <code>aria-expanded</code>.</li>
          <li>Enter or Space opens the popover; Escape closes it and returns focus to the trigger.</li>
          <li>The calendar grid supports arrow keys, Home/End and PageUp/PageDown; days have full-date labels.</li>
          <li>The clear button has <code>aria-label="Clear date"</code>.</li>
        </ul>
      </Section>

      <Section title="API reference" description={<>Other button attributes (such as <code>id</code> and <code>aria-label</code>) are passed to the trigger.</>}>
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
