import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Fab } from "../../../../packages/core/src/components/Fab";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { pencil, plus, star } from "@neaguio/design-system-icons/glyphs";

const props: PropRow[] = [
  ["variant", '"circular" | "rounded" | "extended"', '"circular"', "Circular is a round icon button, rounded the same with soft corners, extended a pill that also carries a label. Any other value reads as \"circular\"."],
  ["color", '"primary" | "secondary" | "default"', '"primary"', "Colour treatment. Any other value reads as \"primary\"."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Square hit area for circular/rounded (40, 56 or 64px), and the height for \"extended\". Any other value reads as \"md\"."],
  ["disableElevation", "boolean", "false", "Only `true` counts. Drops the elevation shadow."],
  ["disabled", "boolean", "false", "Only `true` counts."],
  ["onClick", "JSX.EventHandler<HTMLButtonElement, MouseEvent>", "-", "Pressing the button."],
  ["children", "JSX.Element", "-", "The icon, usually an `<Icon>`, plus a label span for `variant=\"extended\"`. Blank or empty children draw nothing."],
  ["class", "string", "-", "Extra class names. Placement (for example `position: fixed` in a corner) is done with `class` or `style`."],
  ["...rest", "button attributes", "-", "Forwarded to the `<button>`; `type` is always `\"button\"`. Give an icon-only Fab a name with `aria-label`."],
];

export default function FabPage() {
  return (
    <PageShell title="Fab" section="Components" description="A floating action button: a prominent, elevated action that sits above the content it acts on — MUI's Fab, in this system.">
      <Example code={`<Fab aria-label="Compose" onClick={compose}>
  <Icon name="pencil" fallback={pencil} />
</Fab>`}>
        <Fab aria-label="Compose">
          <Icon name="pencil" fallback={pencil} />
        </Fab>
      </Example>

      <Section title="Usage">
        <Example code={`import { Fab } from "@neaguio/design-system";
import { Icon } from "@neaguio/design-system-icons";
import { pencil } from "@neaguio/design-system-icons/glyphs";

<Fab aria-label="Compose" onClick={compose}>
  <Icon name="pencil" fallback={pencil} />
</Fab>`}>
          <div style={{ display: "flex", gap: "var(--ds-space-4)", "align-items": "center", "flex-wrap": "wrap" }}>
            <Fab aria-label="Compose">
              <Icon name="pencil" fallback={pencil} />
            </Fab>
            <Fab variant="extended" onClick={() => {}}>
              <Icon name="plus" fallback={plus} />
              <span>New message</span>
            </Fab>
          </div>
        </Example>
        <p>A Fab is one action: pressing it runs <code>onClick</code> and nothing else. It stays in flow where you place it; pin it to a corner with a <code>class</code> or <code>style</code> (for example <code>position: fixed</code>), as MUI places it with layout rather than with a prop.</p>
      </Section>

      <Section title="Variants, colours and sizes">
        <Example code={`<Fab aria-label="Compose"><Icon name="pencil" fallback={pencil} /></Fab>
<Fab variant="rounded" aria-label="Compose"><Icon name="pencil" fallback={pencil} /></Fab>
<Fab variant="extended"><Icon name="plus" fallback={plus} /><span>New message</span></Fab>

<Fab color="secondary" aria-label="Favourite"><Icon name="star" fallback={star} /></Fab>
<Fab color="default" aria-label="Favourite"><Icon name="star" fallback={star} /></Fab>

<Fab size="sm" aria-label="Compose"><Icon name="pencil" fallback={pencil} /></Fab>
<Fab size="md" aria-label="Compose"><Icon name="pencil" fallback={pencil} /></Fab>
<Fab size="lg" aria-label="Compose"><Icon name="pencil" fallback={pencil} /></Fab>`}>
          <div style={{ display: "flex", gap: "var(--ds-space-4)", "align-items": "center", "flex-wrap": "wrap" }}>
            <Fab aria-label="Compose"><Icon name="pencil" fallback={pencil} /></Fab>
            <Fab variant="rounded" aria-label="Compose"><Icon name="pencil" fallback={pencil} /></Fab>
            <Fab variant="extended"><Icon name="plus" fallback={plus} /><span>New message</span></Fab>
            <span style={{ width: "1px", height: "56px", background: "var(--ds-border)" }} aria-hidden="true" />
            <Fab color="secondary" aria-label="Favourite"><Icon name="star" fallback={star} /></Fab>
            <Fab color="default" aria-label="Favourite"><Icon name="star" fallback={star} /></Fab>
            <span style={{ width: "1px", height: "56px", background: "var(--ds-border)" }} aria-hidden="true" />
            <Fab size="sm" aria-label="Compose small"><Icon name="pencil" fallback={pencil} /></Fab>
            <Fab size="md" aria-label="Compose"><Icon name="pencil" fallback={pencil} /></Fab>
            <Fab size="lg" aria-label="Compose large"><Icon name="pencil" fallback={pencil} /></Fab>
          </div>
        </Example>
        <p>Colour is emphasis, not meaning: keep one primary Fab per screen, reach for <code>secondary</code> or <code>default</code> only when the action is supporting. <code>disableElevation</code> removes the shadow when the Fab sits on a surface that already lifts.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use one Fab per screen, for the single action the content is about.", "Name an icon-only Fab with `aria-label`; give an extended Fab a visible label.", "Place it with layout CSS, so it clears the content it floats over."]}
          dont={["Use a Fab for a labelled form or toolbar action — use `Button`.", "Use a Fab that expands into several actions — use `SpeedDial`.", "Put several primary Fabs on one screen; pick the one action that matters."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>It is a native button (<code>type</code> is always <code>"button"</code>), so Tab, Enter and Space work as usual and it never submits a form.</li>
          <li>An icon alone names nothing: an icon-only Fab needs an <code>aria-label</code> (or <code>aria-labelledby</code> / <code>title</code>); an extended Fab's label names it.</li>
          <li>Disabled Fabs leave the tab order, and the focus ring stays visible on keyboard focus.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
