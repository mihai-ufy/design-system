import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, DocTable, Example, Section } from "../../kit";
import {
  Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarCheckboxItem, MenubarRadioGroup,
  MenubarRadioItem, MenubarSeparator, MenubarShortcut, MenubarSub, MenubarSubTrigger, MenubarSubContent, MenubarLabel,
} from "../../../components/Menubar";

const props = [
  ["Menubar", "aria-label, class, children, value, defaultValue, onValueChange, loop", "Root container (role=menubar)."],
  ["MenubarMenu", "value", "One top-level menu; wraps a trigger and its content."],
  ["MenubarTrigger", "disabled, class", "Button in the bar that opens the menu."],
  ["MenubarContent / MenubarSubContent", "class", "Floating panel (portalled)."],
  ["MenubarItem", "onSelect, disabled, danger, inset, class", "Action item."],
  ["MenubarCheckboxItem", "checked, defaultChecked, onChange, disabled", "Toggleable item with a check indicator."],
  ["MenubarRadioGroup / MenubarRadioItem", "value, defaultValue, onChange / value, disabled", "Single-choice group."],
  ["MenubarSub / MenubarSubTrigger / MenubarSubContent", "open, defaultOpen, onOpenChange / inset", "Nested menu."],
  ["MenubarSeparator, MenubarLabel, MenubarShortcut", "class, inset (label)", "Dividers, headings and shortcut hints."],
];

export default function MenubarPage() {
  const [bookmarks, setBookmarks] = createSignal(true);
  const [view, setView] = createSignal("comfortable");
  return (
    <PageShell title="Menubar" section="Components" description="A visually persistent menu common in desktop applications, giving quick access to a consistent set of commands.">
      <Example layout="column" align="stretch" minHeight={300} code={`<Menubar aria-label="Application">
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>New tab <MenubarShortcut>Ctrl+T</MenubarShortcut></MenubarItem>
      <MenubarItem disabled>New incognito window</MenubarItem>
      <MenubarSeparator />
      <MenubarSub>
        <MenubarSubTrigger>Share</MenubarSubTrigger>
        <MenubarSubContent>
          <MenubarItem>Email link</MenubarItem>
        </MenubarSubContent>
      </MenubarSub>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>View</MenubarTrigger>
    <MenubarContent>
      <MenubarCheckboxItem checked={bookmarks()} onChange={setBookmarks}>Always show bookmarks</MenubarCheckboxItem>
      <MenubarLabel>Density</MenubarLabel>
      <MenubarRadioGroup value={view()} onChange={setView}>
        <MenubarRadioItem value="comfortable">Comfortable</MenubarRadioItem>
        <MenubarRadioItem value="compact">Compact</MenubarRadioItem>
      </MenubarRadioGroup>
    </MenubarContent>
  </MenubarMenu>
</Menubar>`}>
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
          <li>Root has <code>role="menubar"</code>; provide <code>aria-label</code>. Triggers expose <code>aria-haspopup</code> and <code>aria-expanded</code>.</li>
          <li>Arrow Left/Right moves between triggers; Arrow Down opens; Up/Down moves between items; Right/Left opens and closes sub-menus; Escape closes; typeahead is supported.</li>
          <li>Checkbox and radio items use <code>menuitemcheckbox</code>/<code>menuitemradio</code> with <code>aria-checked</code>. Disabled items set <code>aria-disabled</code>.</li>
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
