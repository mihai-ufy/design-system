import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { ThemeSwitcher } from "../../../components/ThemeSwitcher";

const props: PropRow[] = [
  ["defaultValue", "'light' | 'system' | 'dark'", "'system'", "Initially selected option."],
  ["onChange", "(theme: Theme) => void", "-", "Called with the chosen theme."],
  ["aria-label", "string", "'Theme'", "Accessible name of the group."],
];

export default function ThemeSwitcherPage() {
  return (
    <PageShell title="Theme switcher" section="Components" description={<>Lets users choose light, dark or system appearance by setting <code>data-theme</code> on the document element.</>}>
      <Example code={`<ThemeSwitcher />`}>
        <ThemeSwitcher />
      </Example>

      <Section title="Usage">
        <Code code={`import { ThemeSwitcher } from "design-system";

<ThemeSwitcher defaultValue="system" onChange={(theme) => localStorage.setItem("theme", theme)} />`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Offer System so users keep their OS preference.", <>Persist the choice yourself in <code>onChange</code> if needed.</>]}
          dont={["Render more than one on a page; they do not sync."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>A <code>radiogroup</code> with roving tabindex; arrow keys move and select.</li>
          <li>Each option has a text label via <code>aria-label</code>; icons are hidden.</li>
          <li>"System" follows <code>prefers-color-scheme</code> at selection time.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
