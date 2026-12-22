import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { IconButton } from "../../../../packages/core/src/components/IconButton";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { bell, heart, search, settings, star, x } from "@neaguio/design-system-icons/glyphs";

const props: PropRow[] = [
  ["variant", '"default" | "primary" | "danger"', '"default"', "Colour treatment. Tonal only — a filled icon button is `Button` with `shape=\"circle\"`."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Square hit area: 32px, 40px or 48px."],
  ["shape", '"circle" | "square"', '"circle"', "Corner shape."],
  ["disabled", "boolean", "false", "Only `true` counts."],
  ["onClick", "JSX.EventHandler<HTMLButtonElement, MouseEvent>", "-", "Pressing the button."],
  ["children", "JSX.Element", "-", "The icon, usually an `<Icon>`. Blank or empty children draw nothing."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "button attributes", "-", "Forwarded to the `<button>`; `type` is always `\"button\"`. Give it a name with `aria-label` (or `aria-labelledby` / `title`)."],
];

export default function IconButtonPage() {
  return (
    <PageShell title="Icon button" section="Components" description="An icon-only button with a guaranteed square hit area — the icon never decides how big the target is.">
      <Example code={`<IconButton aria-label="Search">
  <Icon name="search" fallback={search} />
</IconButton>`}>
        <IconButton aria-label="Search">
          <Icon name="search" fallback={search} />
        </IconButton>
      </Example>

      <Section title="Usage">
        <Example code={`import { IconButton } from "@neaguio/design-system";
import { Icon } from "@neaguio/design-system-icons";
import { search } from "@neaguio/design-system-icons/glyphs";

<IconButton aria-label="Search" onClick={openSearch}>
  <Icon name="search" fallback={search} />
</IconButton>`}>
          <IconButton aria-label="Search">
            <Icon name="search" fallback={search} />
          </IconButton>
        </Example>
      </Section>

      <Section title="Variants and sizes">
        <Example code={`<IconButton aria-label="Notifications"><Icon name="bell" fallback={bell} /></IconButton>
<IconButton variant="primary" aria-label="Favourite"><Icon name="heart" fallback={heart} /></IconButton>
<IconButton variant="danger" aria-label="Remove"><Icon name="x" fallback={x} /></IconButton>

<IconButton size="sm" aria-label="Settings"><Icon name="settings" fallback={settings} /></IconButton>
<IconButton size="md" aria-label="Settings"><Icon name="settings" fallback={settings} /></IconButton>
<IconButton size="lg" aria-label="Settings"><Icon name="settings" fallback={settings} /></IconButton>`}>
          <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-2)", "flex-wrap": "wrap" }}>
            <IconButton aria-label="Notifications"><Icon name="bell" fallback={bell} /></IconButton>
            <IconButton variant="primary" aria-label="Favourite"><Icon name="heart" fallback={heart} /></IconButton>
            <IconButton variant="danger" aria-label="Remove"><Icon name="x" fallback={x} /></IconButton>
            <span style={{ width: "1px", height: "32px", background: "var(--ds-border)" }} aria-hidden="true" />
            <IconButton size="sm" aria-label="Settings small"><Icon name="settings" fallback={settings} /></IconButton>
            <IconButton size="md" aria-label="Settings"><Icon name="settings" fallback={settings} /></IconButton>
            <IconButton size="lg" aria-label="Settings large"><Icon name="settings" fallback={settings} /></IconButton>
          </div>
        </Example>
      </Section>

      <Section title="Square shape and disabled">
        <Example code={`<IconButton shape="square" aria-label="Rate"><Icon name="star" fallback={star} /></IconButton>
<IconButton disabled aria-label="Search"><Icon name="search" fallback={search} /></IconButton>`}>
          <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-2)" }}>
            <IconButton shape="square" aria-label="Rate"><Icon name="star" fallback={star} /></IconButton>
            <IconButton disabled aria-label="Search"><Icon name="search" fallback={search} /></IconButton>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Give every icon button an accessible name with `aria-label` — the icon alone names nothing.", "Pick the size for the hit area you need; the icon inside can stay the same.", "Use `primary` and `danger` only when the action really is emphasised or destructive."]}
          dont={["Wrap an `<Icon>` in `Button` for an icon-only action — use this instead.", "Use an icon button for a labelled action — use `Button`.", "Shrink it below `sm` to fit a toolbar; keep the 32px minimum."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>It is a native button (`type` is always `"button"`), so Tab, Enter and Space work as usual and it never submits a form.</li>
          <li>The name comes from `aria-label`, `aria-labelledby` or `title`; without one, screen readers announce only “button”.</li>
          <li>Disabled buttons leave the tab order (`disabled`), and the focus ring stays visible on keyboard focus.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
