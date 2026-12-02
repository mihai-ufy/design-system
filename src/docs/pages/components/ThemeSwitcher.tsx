import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { ThemeSwitcher } from "../../../components/ThemeSwitcher";
import { ThemeToggle } from "../../../components/ThemeToggle";

const props: PropRow[] = [
  ["defaultValue", '"light" | "system" | "dark"', "-", "Initially selected option. Defaults to the current data-theme on <html>, else \"system\"."],
  ["onChange", "(theme: Theme) => void", "-", "Called with the chosen theme, also when another mounted switcher changes it."],
  ["aria-label", "string", '"Theme"', "Accessible name of the group."],
];

const toggleProps: PropRow[] = [
  ["onChange", "(theme: Theme) => void", "-", "Called with \"light\" or \"dark\" after each tap, also when another mounted switcher changes it."],
  ["aria-label", "string", '"Switch to dark theme"', "Defaults to the theme it switches to."],
];

export default function ThemeSwitcherPage() {
  return (
    <PageShell title="Theme switcher" section="Components" description={<>Lets users choose light, dark or system appearance by setting <code>data-theme</code> on the document element.</>}>
      <Example code={`<ThemeSwitcher />`}>
        <ThemeSwitcher />
      </Example>

      <Section title="Usage">
        <Code code={`import { ThemeSwitcher, ThemeToggle } from "design-system";

<ThemeSwitcher defaultValue="system" onChange={(theme) => localStorage.setItem("theme", theme)} />
<ThemeToggle onChange={(theme) => localStorage.setItem("theme", theme)} />`} />
      </Section>

      <Section title="Toggle" description="One icon button that flips between light and dark, for headers with no room for three options. The docs header uses it on phones.">
        <Example code={`<ThemeToggle />`}>
          <ThemeToggle />
        </Example>
      </Section>

      <Section title="Browser bar colour" description="Add a theme-color meta tag and both components keep it on the surface colour, so the phone's status and address bar switch with the page.">
        <Code lang="text" code={`<meta name="theme-color" content="#ffffff" />`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Offer System so users keep their OS preference.", <>Persist the choice yourself in <code>onChange</code> if needed.</>]}
          dont={["Place several in the same view; one in the header or settings is enough (swap the switcher for the toggle on small screens)."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>A <code>radiogroup</code> with roving tabindex; arrow keys move and select.</li>
          <li>Each option has a text label via <code>aria-label</code>; icons are hidden.</li>
          <li>"System" follows <code>prefers-color-scheme</code> at selection time.</li>
          <li>The toggle's label names the theme it switches to ("Switch to dark theme"); its icon is hidden.</li>
          <li>Every mounted switcher and toggle stays in sync, so this demo and the header always agree.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="ThemeSwitcher">
          <PropsTable rows={props} />
        </SubSection>
        <SubSection title="ThemeToggle">
          <PropsTable rows={toggleProps} />
        </SubSection>
      </Section>
    </PageShell>
  );
}
