import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { SwipeableDrawer } from "../../../../packages/core/src/components/SwipeableDrawer";
import { Button } from "../../../../packages/core/src/components/Button";

const props: PropRow[] = [
  ["open / defaultOpen", "boolean", "-", "Controlled / initial open state."],
  ["onOpenChange", "(open: boolean) => void", "-", "Called when the drawer opens or closes, including by a swipe."],
  ["class", "string", "-", "Class for the drawer panel."],
  ["trigger", "JSX.Element", "-", "Element that opens the drawer."],
  ["title", "JSX.Element", "required", "Heading; also the accessible name."],
  ["description", "JSX.Element", "-", "Supporting text under the title."],
  ["actions", "JSX.Element", "-", "Footer buttons."],
  ["side", '"start" | "end" | "left" | "right" | "bottom"', '"end"', "Edge the drawer attaches to; start/end follow the text direction, left/right are physical. Any other value reads as `\"end\"`."],
  ["disableSwipeToOpen", "boolean", "false", "Only `true` counts. The closed drawer cannot be dragged open from its edge strip."],
  ["disableSwipeToClose", "boolean", "false", "Only `true` counts. An open panel does not follow a drag towards its edge."],
  ["swipeAreaWidth", "number", "20", "Width (or, for a bottom drawer, height) of the invisible strip along the edge that drags the drawer open. A non-finite or negative value reads as 20."],
  ["onOpenAutoFocus", "(event: Event) => void", "-", "Runs before focus moves into the drawer on open; call event.preventDefault() to place focus yourself."],
  ["children", "JSX.Element", "-", "Body content."],
];

export default function SwipeableDrawerPage() {
  return (
    <PageShell title="Swipeable drawer" section="Components" description="A Drawer a touch or pen drag can close — and, from a strip along its edge, open — for touch-first interfaces such as phone navigation.">
      <Example code={`<SwipeableDrawer
  trigger={<Button variant="secondary">Open drawer</Button>}
  title="Filters"
  description="Narrow the list of results."
  actions={<Button>Apply</Button>}
>
  Drag the panel towards the edge to close it.
</SwipeableDrawer>`}>
        <SwipeableDrawer trigger={<Button variant="secondary">Open drawer</Button>} title="Filters" description="Narrow the list of results." actions={<Button>Apply</Button>}>
          Drag the panel towards the edge to close it.
        </SwipeableDrawer>
      </Example>

      <Section title="Swiping">
        <p>On touch and pen, dragging the open panel towards its edge moves it with the pointer. Release past a third of the panel — or flick it — and the drawer closes; release short of that and the panel eases back. A drag on the invisible strip along the edge opens a closed drawer the same way: drag past 40px, or flick. Mouse drags never swipe, so text selection keeps working, and the panel body still scrolls vertically.</p>
        <Example code={`<SwipeableDrawer side="left" trigger={<Button variant="secondary">Open left</Button>} title="Navigation" swipeAreaWidth={32}>
  Drag right to close, or swipe the left edge to open.
</SwipeableDrawer>`}>
          <SwipeableDrawer side="left" trigger={<Button variant="secondary">Open left</Button>} title="Navigation" swipeAreaWidth={32}>
            Drag right to close, or swipe the left edge to open.
          </SwipeableDrawer>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for touch-first navigation and sheets, where a drag to dismiss is the expected gesture.", <>Keep the trigger for keyboard and mouse users; the swipe strip is pointer-only.</>]}
          dont={["Use it where the drawer must stay open until a decision is made; use Modal instead.", "Turn off both swipes: a drawer that cannot be dragged at all is just a Drawer."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Built on the same dialog as <code>Drawer</code>: <code>role="dialog"</code>, focus trap, Escape and overlay click close it, and focus returns to the trigger.</li>
          <li>Swiping is a pointer enhancement only. The trigger, close button and Escape keep working without touch.</li>
          <li>The swipe strip is <code>aria-hidden</code> and out of the tab order: it is a gesture affordance, not a control.</li>
          <li>Slide animation is disabled with <code>prefers-reduced-motion</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
