import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { SpeedDial } from "../../../../packages/core/src/components/SpeedDial";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { pencil, trash2, upload, settings } from "@neaguio/design-system-icons/glyphs";

const props: PropRow[] = [
  ["actions", "SpeedDialAction[]", "-", "Actions revealed by the main button: each needs a non-blank `label`, with an optional `icon`, `onClick` and `disabled`. Non-arrays read as no actions, and a dial with no usable actions draws nothing."],
  ["label", "string", '"Actions"', "Accessible name of the main button. A blank or non-string name reads as `\"Actions\"`."],
  ["icon", "JSX.Element", "-", "Icon of the main button when closed. Defaults to a plus; blank or empty values draw the default."],
  ["openIcon", "JSX.Element", "-", "Icon of the main button when open. Defaults to a cross; blank or empty values draw the default."],
  ["open", "boolean", "-", "Open state (controlled). Only boolean `true` counts as open; leave undefined for uncontrolled."],
  ["defaultOpen", "boolean", "false", "Initially open when uncontrolled. Only boolean `true` counts."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called with the new open state on toggle, Escape or an action press, also when controlled. Only a function counts."],
  ["direction", '"up" | "down" | "left" | "right"', '"up"', "Side the actions expand towards. Any other value reads as `\"up\"`."],
  ["disabled", "boolean", "false", "Only boolean `true` counts: the main button and every action are disabled."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "div attributes", "-", "Forwarded to the root `<div>`; `id`, `data-*` and event handlers included."],
];

const actions = [
  { label: "Edit", icon: <Icon name="pencil" fallback={pencil} />, onClick: () => {} },
  { label: "Upload", icon: <Icon name="upload" fallback={upload} />, onClick: () => {} },
  { label: "Delete", icon: <Icon name="trash-2" fallback={trash2} />, onClick: () => {} },
];

function Controlled() {
  const [open, setOpen] = createSignal(false);
  return <SpeedDial actions={actions} label="Actions" open={open()} onOpenChange={setOpen} />;
}

export default function SpeedDialPage() {
  return (
    <PageShell title="Speed dial" section="Components" description="A floating action button that expands into a row or column of labelled actions — MUI's SpeedDial, in this system.">
      <Example code={`<SpeedDial actions={[
  { label: "Edit", icon: <Icon name="pencil" fallback={pencil} /> },
  { label: "Upload", icon: <Icon name="upload" fallback={upload} /> },
  { label: "Delete", icon: <Icon name="trash-2" fallback={trash2} /> },
]} label="Actions" />`}>
        <SpeedDial actions={actions} label="Actions" />
      </Example>

      <Section title="Usage">
        <Example code={`import { SpeedDial } from "@neaguio/design-system";

<SpeedDial label="Actions" actions={actions} onOpenChange={(open) => console.log(open)} />`}>
          <SpeedDial label="Actions" actions={actions} />
        </Example>
        <p>The actions stay in flow beside the button — there is no portal or viewport flipping — so a dial composes inside a card or a page corner. The first action sits nearest the button.</p>
      </Section>

      <Section title="Directions">
        <Example code={`<SpeedDial actions={actions} label="Actions" direction="down" />`}>
          <SpeedDial actions={actions} label="Actions" direction="down" />
        </Example>
        <Example code={`<SpeedDial actions={actions} label="Actions" direction="left" />`}>
          <SpeedDial actions={actions} label="Actions" direction="left" />
        </Example>
        <Example code={`<SpeedDial actions={actions} label="Actions" direction="right" />`}>
          <SpeedDial actions={actions} label="Actions" direction="right" />
        </Example>
      </Section>

      <Section title="Controlled">
        <Example code={`const [open, setOpen] = createSignal(false);

<SpeedDial actions={actions} label="Actions" open={open()} onOpenChange={setOpen} />`}>
          <Controlled />
        </Example>
      </Section>

      <Section title="Custom icons">
        <Example code={`<SpeedDial actions={actions} label="Settings" icon={<Icon name="settings" fallback={settings} />} />`}>
          <SpeedDial actions={actions} label="Settings" icon={<Icon name="settings" fallback={settings} />} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Keep to a handful of related actions behind one button; give each a visible label and an icon.", "Use the direction that keeps the actions inside the page (down near the top, up near the bottom).", "Pressing an action runs it, closes the dial and returns focus to the main button."]}
          dont={["Use it for actions that must stay visible (use ButtonGroup) or for navigation (use BottomNavigation).", "Put rich content behind the button (use Popover or Menu).", "Open it by default on touch screens — let the first press be a choice."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The main button is a disclosure trigger: <code>aria-expanded</code> and <code>aria-controls</code> track the action group, which is labelled with the same name.</li>
          <li>Escape closes the dial and returns focus to the main button; Tab moves through the revealed actions in order.</li>
          <li>Every action is a named button. The main button's name comes from <code>label</code>; the default icons are decorative.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
