import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Item, ItemGroup, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, ItemSeparator } from "../../../components/Item";

const props: PropRow[] = [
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
    <PageShell title="Item" section="Components" description="A flexible row for a title, description, media and actions; a building block for lists, settings and menus.">
      <Example align="stretch" code={`<Item variant="outline">
  <ItemContent>
    <ItemTitle>Outline</ItemTitle>
    <ItemDescription>Bordered.</ItemDescription>
  </ItemContent>
</Item>`}>
        <Item variant="outline"><ItemContent><ItemTitle>Outline</ItemTitle><ItemDescription>Bordered.</ItemDescription></ItemContent></Item>
      </Example>

      <Section title="Usage">
        <Code code={`import { Item, ItemContent, ItemTitle, ItemDescription } from "design-system";

<Item>
  <ItemContent>
    <ItemTitle>Title</ItemTitle>
    <ItemDescription>Description</ItemDescription>
  </ItemContent>
</Item>`} />
      </Section>

      <Section title="Variants" description="Transparent, bordered or filled.">
        <Example align="stretch" layout="column" code={`<Item><ItemContent><ItemTitle>Default</ItemTitle>…</ItemContent></Item>
<Item variant="outline">…</Item>
<Item variant="muted">…</Item>`}>
          <Item><ItemContent><ItemTitle>Default</ItemTitle><ItemDescription>Transparent background.</ItemDescription></ItemContent></Item>
          <Item variant="outline"><ItemContent><ItemTitle>Outline</ItemTitle><ItemDescription>Bordered.</ItemDescription></ItemContent></Item>
          <Item variant="muted"><ItemContent><ItemTitle>Muted</ItemTitle><ItemDescription>Filled background.</ItemDescription></ItemContent></Item>
        </Example>
      </Section>

      <Section title="Media and actions" description="Add an ItemMedia before the content and ItemActions after it.">
        <Example align="stretch" layout="column" code={`<Item variant="outline">
  <ItemMedia variant="icon">*</ItemMedia>
  <ItemContent>
    <ItemTitle>Security alert</ItemTitle>
    <ItemDescription>New login from an unknown device.</ItemDescription>
  </ItemContent>
  <ItemActions><button type="button">Review</button></ItemActions>
</Item>
<Item variant="outline" size="sm">
  <ItemContent><ItemTitle>Small item</ItemTitle></ItemContent>
</Item>`}>
          <Item variant="outline">
            <ItemMedia variant="icon">*</ItemMedia>
            <ItemContent><ItemTitle>Security alert</ItemTitle><ItemDescription>New login from an unknown device.</ItemDescription></ItemContent>
            <ItemActions><button type="button">Review</button></ItemActions>
          </Item>
          <Item variant="outline" size="sm">
            <ItemContent><ItemTitle>Small item</ItemTitle></ItemContent>
          </Item>
        </Example>
      </Section>

      <Section title="As link and group" description="Use href or as=&quot;button&quot; for rows that act as a whole, and ItemGroup with ItemSeparator to list them.">
        <Example align="stretch" code={`<ItemGroup>
  <Item href="#profile">
    <ItemContent><ItemTitle>Profile</ItemTitle><ItemDescription>Link item.</ItemDescription></ItemContent>
  </Item>
  <ItemSeparator />
  <Item as="button" onClick={open}>
    <ItemContent><ItemTitle>Billing</ItemTitle><ItemDescription>Button item.</ItemDescription></ItemContent>
  </Item>
  <ItemSeparator />
  <Item href="#x" disabled>
    <ItemContent><ItemTitle>Disabled</ItemTitle></ItemContent>
  </Item>
</ItemGroup>`}>
          <ItemGroup>
            <Item href="#item-a"><ItemContent><ItemTitle>Profile</ItemTitle><ItemDescription>Link item.</ItemDescription></ItemContent></Item>
            <ItemSeparator />
            <Item as="button" onClick={() => {}}><ItemContent><ItemTitle>Billing</ItemTitle><ItemDescription>Button item.</ItemDescription></ItemContent></Item>
            <ItemSeparator />
            <Item href="#x" disabled><ItemContent><ItemTitle>Disabled</ItemTitle></ItemContent></Item>
          </ItemGroup>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[<>Use <code>href</code> or <code>as="button"</code> for rows that navigate or act as a whole.</>, "Wrap related items in ItemGroup and divide them with ItemSeparator."]}
          dont={["Put interactive ItemActions inside a link or button Item; nest interactives only in a plain Item.", "Use Item for tabular data; use a table."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Links and buttons are native elements, focusable with a visible focus ring; Enter activates both.</li>
          <li>ItemGroup has <code>role="list"</code>; use <code>as="li"</code> on children inside a real list.</li>
          <li>Disabled items set <code>aria-disabled</code> (or native disabled for buttons) and drop the href.</li>
          <li>ItemSeparator is decorative (<code>role="none"</code>).</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
