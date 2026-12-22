import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, DocTable, Example, Section } from "../../kit";
import {
  Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarCheckboxItem, MenubarRadioGroup,
  MenubarRadioItem, MenubarSeparator, MenubarShortcut, MenubarSub, MenubarSubTrigger, MenubarSubContent, MenubarLabel,
} from "../../../../packages/core/src/components/Menubar";

const props = [
  ["Menubar", "aria-label, class, children, value (string | null), defaultValue, onValueChange, loop (default true)", "The role=\"menubar\" div, with one tab stop. value is the open menu's (null: none); defaultValue opens one at mount, focused; onValueChange gets the value or null; loop={false} stops the arrows at the ends. A blank aria-label draws none; a blank or non-string value reads as uncontrolled."],
  ["MenubarMenu", "value (auto-generated), children", "One top-level menu: a trigger and its content, which opens below the trigger. A blank or duplicate value auto-generates, so two menus never open for one value."],
  ["MenubarTrigger", "disabled, class, children", "The menu's button in the bar (role=\"menuitem\"). A press toggles the menu, focusing the menu itself. Only boolean true disables it; disabled triggers are never the tab stop or an arrow stop."],
  ["MenubarContent / MenubarSubContent", "class, children", "The portaled role=\"menu\" panel, named by its trigger."],
  ["MenubarItem", "onSelect, disabled, danger, inset, class", "Action item; selecting it closes every menu. inset lines it up with checkbox and radio items."],
  ["MenubarCheckboxItem", "checked, defaultChecked (false), onChange, disabled, class", "menuitemcheckbox with a check indicator; selecting toggles it and the menu stays open."],
  ["MenubarRadioGroup / MenubarRadioItem", "value, defaultValue, onChange, class / value (required), disabled, class", "A role=\"group\" of menuitemradio items with a dot indicator; onChange gets the chosen value, also when already checked; the menu stays open."],
  ["MenubarSub / MenubarSubTrigger", "open, defaultOpen (false), onOpenChange / inset, disabled, class", "Nested menu, opening to the side (left in RTL) on hover after 100 ms, click, Enter, Space or the arrow toward it."],
  ["MenubarSeparator, MenubarLabel, MenubarShortcut", "class, inset (label)", "An <hr>; a heading that doesn't name the items after it; a <kbd> hint at the item's end (it binds no key)."],
];

export default function MenubarPage() {
  const [bookmarks, setBookmarks] = createSignal(true);
  const [view, setView] = createSignal("comfortable");
  return (
    <PageShell title="Menubar" section="Components" description="A visually persistent menu common in desktop applications, giving quick access to a consistent set of commands.">
      <Example layout="column" align="stretch" minHeight={300} code={`const [bookmarks, setBookmarks] = createSignal(true);
const [view, setView] = createSignal("comfortable");

<Menubar aria-label="Application">
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>New tab <MenubarShortcut>Ctrl+T</MenubarShortcut></MenubarItem>
      <MenubarItem>New window <MenubarShortcut>Ctrl+N</MenubarShortcut></MenubarItem>
      <MenubarItem disabled>New incognito window</MenubarItem>
      <MenubarSeparator />
      <MenubarSub>
        <MenubarSubTrigger>Share</MenubarSubTrigger>
        <MenubarSubContent>
          <MenubarItem>Email link</MenubarItem>
          <MenubarItem>Messages</MenubarItem>
        </MenubarSubContent>
      </MenubarSub>
      <MenubarSeparator />
      <MenubarItem>Print <MenubarShortcut>Ctrl+P</MenubarShortcut></MenubarItem>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>Edit</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>Undo <MenubarShortcut>Ctrl+Z</MenubarShortcut></MenubarItem>
      <MenubarItem>Redo <MenubarShortcut>Ctrl+Y</MenubarShortcut></MenubarItem>
      <MenubarSeparator />
      <MenubarItem danger>Clear history</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>View</MenubarTrigger>
    <MenubarContent>
      <MenubarCheckboxItem checked={bookmarks()} onChange={setBookmarks}>Always show bookmarks</MenubarCheckboxItem>
      <MenubarSeparator />
      <MenubarLabel>Density</MenubarLabel>
      <MenubarRadioGroup value={view()} onChange={setView}>
        <MenubarRadioItem value="comfortable">Comfortable</MenubarRadioItem>
        <MenubarRadioItem value="compact">Compact</MenubarRadioItem>
      </MenubarRadioGroup>
    </MenubarContent>
  </MenubarMenu>
</Menubar>
<span>Bookmarks: {bookmarks() ? "shown" : "hidden"}, density: {view()}</span>`}>
        <Menubar aria-label="Application">
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>New tab <MenubarShortcut>Ctrl+T</MenubarShortcut></MenubarItem>
              <MenubarItem>New window <MenubarShortcut>Ctrl+N</MenubarShortcut></MenubarItem>
              <MenubarItem disabled>New incognito window</MenubarItem>
              <MenubarSeparator />
              <MenubarSub>
                <MenubarSubTrigger>Share</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem>Email link</MenubarItem>
                  <MenubarItem>Messages</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSeparator />
              <MenubarItem>Print <MenubarShortcut>Ctrl+P</MenubarShortcut></MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Edit</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>Undo <MenubarShortcut>Ctrl+Z</MenubarShortcut></MenubarItem>
              <MenubarItem>Redo <MenubarShortcut>Ctrl+Y</MenubarShortcut></MenubarItem>
              <MenubarSeparator />
              <MenubarItem danger>Clear history</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarContent>
              <MenubarCheckboxItem checked={bookmarks()} onChange={setBookmarks}>Always show bookmarks</MenubarCheckboxItem>
              <MenubarSeparator />
              <MenubarLabel>Density</MenubarLabel>
              <MenubarRadioGroup value={view()} onChange={setView}>
                <MenubarRadioItem value="comfortable">Comfortable</MenubarRadioItem>
                <MenubarRadioItem value="compact">Compact</MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <span>Bookmarks: {bookmarks() ? "shown" : "hidden"}, density: {view()}</span>
      </Example>

      <Section title="Narrow hosts" description="The bar caps at its host and wraps, and long trigger and item labels break instead of pushing past it: in a 160px host the triggers wrap onto two rows and a long item wraps inside the panel.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Menubar aria-label="Application">
    <MenubarMenu>
      <MenubarTrigger>Very long file menu</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>Supercalifragilisticexpialidocious</MenubarItem>
      </MenubarContent>
    </MenubarMenu>
    <MenubarMenu>
      <MenubarTrigger>Another long menu</MenubarTrigger>
      <MenubarContent><MenubarItem>Undo</MenubarItem></MenubarContent>
    </MenubarMenu>
  </Menubar>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <Menubar aria-label="Application">
              <MenubarMenu>
                <MenubarTrigger>Very long file menu</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem>Supercalifragilisticexpialidocious</MenubarItem>
                </MenubarContent>
              </MenubarMenu>
              <MenubarMenu>
                <MenubarTrigger>Another long menu</MenubarTrigger>
                <MenubarContent><MenubarItem>Undo</MenubarItem></MenubarContent>
              </MenubarMenu>
            </Menubar>
          </div>
        </Example>
      </Section>

      <Section title="Usage">
        <Code code={`import {
  Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem,
} from "@neaguio/design-system";

<Menubar aria-label="Application">
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem onSelect={newTab}>New tab</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>`} />
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for app-level command sets (File, Edit, View) that stay visible.", <>Show shortcuts with <code>MenubarShortcut</code> and keep labels short.</>]}
          dont={["Use it for site navigation (use Navigation Menu) or one contextual action list (use Menu).", "Nest sub-menus more than one level deep."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Root has <code>role="menubar"</code>; provide <code>aria-label</code>. Triggers are <code>menuitem</code> buttons with <code>aria-haspopup</code> and <code>aria-expanded</code>; only one is in the Tab order (the last focused, the first at mount).</li>
          <li>On a trigger, Left/Right move to the previous/next trigger (wrapping unless <code>loop={"{false}"}</code>), Home/End to the first/last; Enter, Space or Down open its menu on the first item, Up on the last.</li>
          <li>In a menu, Up/Down move (wrapping, skipping disabled items), Home/End jump, typing jumps to a matching item, Enter or Space selects; Left/Right open the previous/next menu; on a submenu trigger the arrow toward it opens the submenu, and in a submenu the arrow back closes it. Escape closes every menu and focus returns to the trigger.</li>
          <li>With a menu open, hovering another trigger opens its menu.</li>
          <li>Checkbox and radio items use <code>menuitemcheckbox</code>/<code>menuitemradio</code> with <code>aria-checked</code> and keep the menu open. Disabled items set <code>aria-disabled</code> and can't be selected.</li>
        </ul>
      </Section>

      <Section title="API reference" description="Components and the props each one accepts.">
        <DocTable
          columns={["Component", "Props", "Description"]}
          rows={props.map(([c, p, d]) => [<code>{c}</code>, <code>{p}</code>, d])}
        />
      </Section>
    </PageShell>
  );
}
