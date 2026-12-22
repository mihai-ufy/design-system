import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Drawer } from "../../../../packages/core/src/components/Drawer";
import { Button } from "../../../../packages/core/src/components/Button";

const props: PropRow[] = [
  ["open / defaultOpen", "boolean", "-", "Controlled / initial open state."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called when the drawer opens or closes."],
  ["class", "string", "-", "Class for the drawer panel."],
  ["trigger", "JSX.Element", "-", "Element that opens the drawer."],
  ["title", "JSX.Element", "required", "Heading; also the accessible name."],
  ["description", "JSX.Element", "-", "Supporting text under the title."],
  ["actions", "JSX.Element", "-", "Footer buttons."],
  ["side", '"start" | "end" | "left" | "right" | "bottom"', '"end"', "Edge the drawer attaches to; start/end follow the text direction, left/right are physical."],
  ["onOpenAutoFocus", "(event: Event) => void", "-", "Runs before focus moves into the drawer on open; call event.preventDefault() to place focus yourself."],
  ["children", "JSX.Element", "-", "Body content."],
];

export default function DrawerPage() {
  return (
    <PageShell title="Drawer" section="Components" description="A modal panel that slides in from the edge of the screen for secondary tasks such as filters, details or settings.">
      <Example code={`<Drawer
  trigger={<Button variant="secondary">Open drawer</Button>}
  title="Filters"
  description="Narrow the list of results."
  actions={<Button>Apply</Button>}
>
  Drawer content goes here.
</Drawer>`}>
        <Drawer trigger={<Button variant="secondary">Open drawer</Button>} title="Filters" description="Narrow the list of results." actions={<Button>Apply</Button>}>
          Drawer content goes here.
        </Drawer>
      </Example>

      <Section title="Usage">
        <Code code={`import { Button, Drawer } from "@neaguio/design-system";

<Drawer trigger={<Button>Open</Button>} title="Filters">…</Drawer>`} />
      </Section>

      <Section title="Sides" description="The drawer attaches to the right edge by default; use left or bottom when it suits the layout.">
        <Example code={`<Drawer side="left" trigger={<Button variant="secondary">Open left</Button>} title="Filters" actions={<Button>Apply</Button>}>
  Drawer content goes here.
</Drawer>`}>
          <For each={["right", "left", "bottom"] as const}>{(s) => (
            <Drawer side={s} trigger={<Button variant="secondary">Open {s}</Button>} title="Filters" description="Narrow the list of results."
              actions={<Button>Apply</Button>}>
              Drawer content goes here.
            </Drawer>
          )}</For>
        </Example>
      </Section>

      <Section title="Long content" description="A long unbreakable title, description, body word or action label breaks or wraps inside the panel instead of pushing past it.">
        <Example code={`<Drawer
  trigger={<Button variant="secondary">Open long drawer</Button>}
  title="averylongunbreakabletitlewordthatexceedsthepanelwidth"
  description="averylongunbreakabledescriptionwordthatexceedsthepanelwidth"
  actions={<><Button variant="secondary">A long action label</Button><Button>Another long action label</Button></>}
>
  averylongunbreakablebodywordthatexceedsthepanelwidthandthenalotmore
</Drawer>`}>
          <Drawer trigger={<Button variant="secondary">Open long drawer</Button>} title="averylongunbreakabletitlewordthatexceedsthepanelwidth"
            description="averylongunbreakabledescriptionwordthatexceedsthepanelwidth"
            actions={<><Button variant="secondary">A long action label</Button><Button>Another long action label</Button></>}>
            averylongunbreakablebodywordthatexceedsthepanelwidthandthenalotmore
          </Drawer>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for contextual tasks that should keep the page visible behind.", <>Put the primary action in <code>actions</code>.</>]}
          dont={["Use it for short confirmations; use Modal.", "Nest drawers."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Built on a dialog: <code>role="dialog"</code>, focus trap, Escape and overlay click close it, and focus returns to the trigger.</li>
          <li>The title and description are linked via <code>aria-labelledby</code> and <code>aria-describedby</code>.</li>
          <li>The close button has an accessible name.</li>
          <li>Slide animation is disabled with <code>prefers-reduced-motion</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
