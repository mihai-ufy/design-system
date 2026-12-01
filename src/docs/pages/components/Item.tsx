import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Item, ItemGroup, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, ItemSeparator } from "../../../components/Item";
import "./Item.css";

const props = [
  ["Item.variant", '"default" | "outline" | "muted"', '"default"', "Visual style: transparent, bordered, or filled."],
  ["Item.size", '"default" | "sm"', '"default"', "Padding and gap density."],
  ["Item.href", "string", "-", "Renders the item as an <a> link. Also accepts target and rel."],
  ["Item.as", '"div" | "li" | "button" | "section"', '"div"', "Element to render when no href is set. Use button for clickable rows."],
  ["Item.disabled", "boolean", "false", "Dims the item and removes interaction; a disabled link renders as a non-link."],
  ["ItemMedia.variant", '"default" | "icon" | "image"', '"default"', "Icon gives a bordered square; image crops to a rounded thumbnail."],
  ["ItemGroup / ItemContent / ItemTitle / ItemDescription / ItemActions / ItemSeparator", "HTML attributes", "-", "Layout parts. All accept class and native attributes."],
];

export default function ItemPage() {
  return (
    <PageShell title="Item" section="Components">
      <div class="itm">
        <p>Item is a flexible row for a title, description, media and actions. It is a building block for lists, settings and menus.</p>

        <h2>Variants</h2>
        <div class="itm__box">
          <Item><ItemContent><ItemTitle>Default</ItemTitle><ItemDescription>Transparent background.</ItemDescription></ItemContent></Item>
          <Item variant="outline"><ItemContent><ItemTitle>Outline</ItemTitle><ItemDescription>Bordered.</ItemDescription></ItemContent></Item>
          <Item variant="muted"><ItemContent><ItemTitle>Muted</ItemTitle><ItemDescription>Filled background.</ItemDescription></ItemContent></Item>
        </div>

        <h2>Media and actions</h2>
        <div class="itm__box">
          <Item variant="outline">
            <ItemMedia variant="icon">*</ItemMedia>
            <ItemContent><ItemTitle>Security alert</ItemTitle><ItemDescription>New login from an unknown device.</ItemDescription></ItemContent>
            <ItemActions><button type="button">Review</button></ItemActions>
          </Item>
          <Item variant="outline" size="sm">
            <ItemContent><ItemTitle>Small item</ItemTitle></ItemContent>
          </Item>
        </div>

        <h2>As link and group</h2>
        <div class="itm__box">
          <ItemGroup>
            <Item href="#item-a"><ItemContent><ItemTitle>Profile</ItemTitle><ItemDescription>Link item.</ItemDescription></ItemContent></Item>
            <ItemSeparator />
            <Item as="button" onClick={() => {}}><ItemContent><ItemTitle>Billing</ItemTitle><ItemDescription>Button item.</ItemDescription></ItemContent></Item>
            <ItemSeparator />
            <Item href="#x" disabled><ItemContent><ItemTitle>Disabled</ItemTitle></ItemContent></Item>
          </ItemGroup>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use href or as="button" for rows that navigate or act as a whole.</li>
          <li>Do wrap related items in ItemGroup and divide them with ItemSeparator.</li>
          <li>Don't put interactive ItemActions inside a link or button Item; nest interactives only in a plain Item.</li>
          <li>Don't use Item for tabular data; use a table.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Links and buttons are native elements, focusable with a visible focus ring; Enter activates both.</li>
          <li>ItemGroup has <code>role="list"</code>; use <code>as="li"</code> on children inside a real list.</li>
          <li>Disabled items set <code>aria-disabled</code> (or native disabled for buttons) and drop the href.</li>
          <li>ItemSeparator is decorative (<code>role="none"</code>).</li>
        </ul>
      </div>
    </PageShell>
  );
}
