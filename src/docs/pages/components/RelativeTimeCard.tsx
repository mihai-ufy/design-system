import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { RelativeTimeCard } from "../../../../packages/core/src/components/RelativeTimeCard";

const props: PropRow[] = [
  ["date", "Date | string | number", "-", "Required. The moment to show: a Date, an ISO string or a timestamp in ms. Also the <time>'s datetime, in ISO form (UTC). An unparseable date, or one that is not a Date, string or number (e.g. null), renders nothing."],
  ["locale", "string", "browser", "BCP 47 locale for the relative text and the tooltip's date; an unusable one falls back to the runtime default."],
  ["now", "Date | number", "Date.now()", "Reference time for the relative text. The default is read whenever the text is computed (at render and when date or locale change), so the text doesn't tick; pass a now you update to keep it current. A non-finite now reads as Date.now()."],
  ["class", "string", "-", "Extra class names on the <time>."],
  ["...rest", "time attributes", "-", "Forwarded to the <time>: id, title, aria-*, dir (default auto) and so on. tabindex (0) and datetime can't be overridden, and children are ignored."],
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

      <Section title="Usage" description="The text is computed at render, and again when date, now or locale change; it doesn't tick on its own. The tooltip shows the full date and time (dateStyle full, timeStyle short) in the reader's time zone.">
        <Code code={`import { RelativeTimeCard } from "@neaguio/design-system";

<RelativeTimeCard date={comment.createdAt} />`} />
      </Section>

      <Section title="Locale" description={<>Pass a BCP 47 <code>locale</code> to format the text and the exact date in another language.</>}>
        <Example minHeight={160} code={`const date = new Date(Date.now() - 3 * 86400e3);

<RelativeTimeCard date={date} locale="fr" />
<RelativeTimeCard date={date} locale="de" />
<RelativeTimeCard date={date} locale="ja" />`}>
          <RelativeTimeCard date={ago(3 * 86400e3)} locale="fr" />
          <RelativeTimeCard date={ago(3 * 86400e3)} locale="de" />
          <RelativeTimeCard date={ago(3 * 86400e3)} locale="ja" />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="The text wraps inside a 96px host instead of pushing past it, and the tooltip still lands inside the window. In a flex row it wraps by word, never collapsing to a narrow tower beside the other content.">
        <Example code={`<div style={{ width: "96px", "max-width": "100%" }}>
  <div><RelativeTimeCard date={date} /></div>
  <div><RelativeTimeCard date={date} locale="ja" /></div>
  <div><RelativeTimeCard date={date} locale="de" /></div>
</div>`}>
          <div style={{ width: "96px", "max-width": "100%" }}>
            <div><RelativeTimeCard date={ago(5 * 60e3)} /></div>
            <div><RelativeTimeCard date={ago(3 * 86400e3)} locale="ja" /></div>
            <div><RelativeTimeCard date={ago(3 * 86400e3)} locale="de" /></div>
          </div>
        </Example>
        <Example code={`<div style={{ display: "flex", width: "200px", "max-width": "100%", "gap": "8px" }}>
  <span>Alice commented</span>
  <RelativeTimeCard date={date} />
</div>`}>
          <div style={{ display: "flex", width: "200px", "max-width": "100%", gap: "8px" }}>
            <span>Alice commented</span>
            <RelativeTimeCard date={ago(5 * 60e3)} />
          </div>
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
          <li>Renders a <code>time</code> element with a machine-readable <code>datetime</code> (ISO 8601, UTC).</li>
          <li>It is a Tab stop (<code>tabindex="0"</code>), so keyboard users can open the exact date tooltip: focus opens it at once, hover after 300 ms, and Escape closes it. A click or tap pins it open until Escape or a press outside, so touch users (who have no hover) can read the exact date too.</li>
          <li>While the tooltip is open, the <code>time</code> element points to it with <code>aria-describedby</code>, so screen readers read the exact date after the relative text.</li>
          <li>The relative text and the date are both <code>dir="auto"</code>, so localized text keeps its own direction inside an RTL page.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
