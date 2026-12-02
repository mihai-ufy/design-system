import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { RelativeTimeCard } from "../../../components/RelativeTimeCard";

const props: PropRow[] = [
  ["date", "Date | string | number", "-", "The moment to display."],
  ["locale", "string", "browser", "BCP 47 locale for formatting."],
  ["now", "Date | number", "Date.now()", "Reference time for the relative text."],
  ["class", "string", "-", "Extra class names."],
];

export default function RelativeTimeCardPage() {
  const ago = (ms: number) => new Date(Date.now() - ms);
  return (
    <PageShell title="Relative time card" section="Components" description="Shows a friendly relative time and reveals the exact date on hover or focus.">
      <Example minHeight={160} code={`<RelativeTimeCard date={new Date(Date.now() - 5 * 60e3)} />
<RelativeTimeCard date={new Date(Date.now() - 3 * 3600e3)} />
<RelativeTimeCard date={new Date(Date.now() - 40 * 86400e3)} />
<RelativeTimeCard date={new Date(Date.now() + 2 * 86400e3)} />`}>
        <RelativeTimeCard date={ago(5 * 60e3)} />
        <RelativeTimeCard date={ago(3 * 3600e3)} />
        <RelativeTimeCard date={ago(40 * 86400e3)} />
        <RelativeTimeCard date={new Date(Date.now() + 2 * 86400e3)} />
      </Example>

      <Section title="Usage" description="The text is computed once at render and does not tick.">
        <Code code={`import { RelativeTimeCard } from "@mihai-ufy/design-system";

<RelativeTimeCard date={comment.createdAt} />`} />
      </Section>

      <Section title="Locale" description={<>Pass a BCP 47 <code>locale</code> to format the text and the exact date in another language.</>}>
        <Example minHeight={160} code={`<RelativeTimeCard date={date} locale="fr" />
<RelativeTimeCard date={date} locale="de" />
<RelativeTimeCard date={date} locale="ja" />`}>
          <RelativeTimeCard date={ago(3 * 86400e3)} locale="fr" />
          <RelativeTimeCard date={ago(3 * 86400e3)} locale="de" />
          <RelativeTimeCard date={ago(3 * 86400e3)} locale="ja" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for activity feeds and recent changes."]}
          dont={["Use it where the exact time is required at a glance."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Renders a <code>time</code> element with a machine-readable <code>datetime</code>.</li>
          <li>It is focusable, so keyboard users can open the exact date tooltip.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
