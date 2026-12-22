import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { ThemeSwitcher, ThemeToggle } from "../../../../packages/core/src/components/ThemeSwitcher";

const props: PropRow[] = [
  ["defaultValue", '"light" | "system" | "dark"', "-", "Option checked at mount. Defaults to the current data-theme on <html> when it is \"light\" or \"dark\", else \"system\"; an unknown value reads as unset. Mounting doesn't change data-theme: set a stored theme on <html> yourself before first paint."],
  ["onChange", "(theme: Theme) => void", "-", "Called with the theme on each pick (also of the option already checked) and when another mounted switcher or toggle changes it."],
  ["aria-label", "string", '"Theme"', "Accessible name of the group. A blank one reads as \"Theme\"."],
  ["class", "string", "-", "Added to the group's classes."],
  ["...rest", "div attributes", "-", "Forwarded to the radiogroup div (id, style, data-* and so on), except onKeyDown, which is dropped."],
];

const toggleProps: PropRow[] = [
  ["onChange", "(theme: Theme) => void", "-", "Called with \"light\" or \"dark\" after each tap, and with another mounted switcher's pick (which can be \"system\") when it changes the theme."],
  ["aria-label", "string", '"Switch to dark theme" or "Switch to light theme"', "Accessible name. By default it names the theme a tap switches to and follows the theme on screen; a value you pass replaces it."],
  ["title", "string", "Same as aria-label", "Tooltip text."],
  ["class", "string", "-", "Added to the button's classes."],
  ["...rest", "button attributes", "-", "Forwarded to the <button> (id, data-* and so on). It takes no onClick."],
];

export default function ThemeSwitcherPage() {
  return (
    <PageShell title="Theme switcher" section="Components" description={<>Lets users choose light, dark or system appearance by setting <code>data-theme</code> on the document element.</>}>
      <Example code={`<ThemeSwitcher />`}>
        <ThemeSwitcher />
      </Example>

      <Section title="Usage">
        <Code code={`import { ThemeSwitcher, ThemeToggle } from "@neaguio/design-system";

<ThemeSwitcher defaultValue="system" onChange={(theme) => localStorage.setItem("theme", theme)} />
<ThemeToggle onChange={(theme) => localStorage.setItem("theme", theme)} />`} />
      </Section>

      <Section title="Toggle" description="One icon button that flips between light and dark, for headers with no room for three options. The docs header uses it on phones.">
        <Example code={`<ThemeToggle />`}>
          <ThemeToggle />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="A switcher in a 48px host shrinks its options to the host and scales the icons down instead of spilling them past the buttons; a toggle gives up width to its host the same way.">
        <Example code={`<div style={{ width: "48px" }}>
  <ThemeSwitcher />
</div>`}>
          <div style={{ width: "48px" }}>
            <ThemeSwitcher />
          </div>
        </Example>
      </Section>

      <Section title="Browser bar colour" description="Add a theme-color meta tag and both components set it to the surface colour on each pick, so the phone's status and address bar switch with the page. They don't touch it at mount: give it the colour of the theme the page loads with.">
        <Code lang="text" code={`<meta name="theme-color" content="#ffffff" />`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Offer System so users keep their OS preference.", <>Persist the choice yourself in <code>onChange</code> if needed, and set the stored theme on <code>&lt;html&gt;</code> before first paint; <code>defaultValue</code> only checks the option.</>]}
          dont={["Place several in the same view; one in the header or settings is enough (swap the switcher for the toggle on small screens)."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>A <code>radiogroup</code> with roving tabindex: only the checked option is in the Tab order; arrow keys move and select, wrapping at the ends, with Left and Right swapped in right-to-left layouts.</li>
          <li>Each option is named by <code>aria-label</code> (also its <code>title</code> tooltip); icons are hidden.</li>
          <li>"System" reads <code>prefers-color-scheme</code> when picked; it doesn't follow later OS changes until picked again.</li>
          <li>The toggle's label names the theme it switches to ("Switch to dark theme"); its icon is hidden.</li>
          <li>A pick in one mounted switcher or toggle updates all the others, so picking in this demo also updates the header.</li>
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
