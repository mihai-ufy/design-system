import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Calendar } from "../../../../packages/core/src/components/Calendar";

const props: PropRow[] = [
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
    <PageShell title="Calendar" section="Components" description="A month grid for picking a single date.">
      <Example code={`const [date, setDate] = createSignal<Date | null>(null);

<Calendar value={date()} onChange={setDate} />`}>
        <Calendar value={date()} onChange={setDate} />
        <span>{date() ? date()!.toDateString() : "No date selected"}</span>
      </Example>

      <Section title="Usage">
        <Code code={`import { Calendar } from "@neaguio/design-system";

<Calendar defaultValue={new Date()} onChange={(d) => console.log(d)} />`} />
      </Section>

      <Section title="Range limits and Monday start" description={<>Dates outside <code>min</code> and <code>max</code> are disabled; <code>weekStart={"{1}"}</code> starts on Monday.</>}>
        <Example code={`<Calendar
  weekStart={1}
  min={new Date(2026, 0, 5)}
  max={new Date(2026, 0, 25)}
/>`}>
          <Calendar weekStart={1} min={new Date(today.getFullYear(), today.getMonth(), 5)} max={new Date(today.getFullYear(), today.getMonth(), 25)} />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="The grid is fluid: in a 160px host the columns shrink and the month title ellipsizes instead of pushing past the host; below 140px the day digits shrink too, so two-digit days stay whole down to a 100px host.">
        <Example code={`<div style={{ width: "160px" }}>
  <Calendar defaultValue={new Date()} />
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Calendar defaultValue={new Date()} />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for dates near today where seeing the weekday helps.", <>Set <code>min</code> and <code>max</code> to prevent invalid choices.</>]}
          dont={["Use it for birthdates far in the past; a text input is faster."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Uses <code>role="grid"</code> with a single tab stop; days have full-date labels.</li>
          <li>Arrow keys move by day or week, Home/End by week edge, PageUp/PageDown by month; Enter or Space selects.</li>
          <li>Today is marked with <code>aria-current="date"</code>; the month title is a live region.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
