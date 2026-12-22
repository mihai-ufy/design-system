import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Button } from "../../../../packages/core/src/components/Button";
import { Item, ItemGroup, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, ItemSeparator } from "../../../../packages/core/src/components/Item";

const itemProps: PropRow[] = [
  ["variant", '"default" | "outline" | "muted"', '"default"', "Visual style: transparent, bordered, or filled. An unknown variant reads as \"default\"."],
  ["size", '"default" | "sm"', '"default"', "Padding and gap density. An unknown size reads as \"default\"."],
  ["href", "string", "-", "Renders the item as an <a> link. Also accepts target and rel. A blank or dangerous (javascript:/data:/vbscript:) target renders no link."],
  ["target / rel", "string", "-", "Native link attributes, used when href is set; target=\"_blank\" defaults rel to noopener noreferrer."],
  ["as", '"div" | "li" | "button" | "section"', '"div"', "Element to render when no href is set. Use button for clickable rows. An unknown element reads as \"div\"."],
  ["type", '"button" | "submit" | "reset"', '"button"', "Button type when rendered as a button. An unknown type reads as \"button\"."],
  ["disabled", "boolean", "false", "Dims the item and removes interaction; a disabled link renders as a non-link. Only the boolean true disables."],
];
const mediaProps: PropRow[] = [
  ["variant", '"default" | "icon" | "image"', '"default"', "Icon gives a bordered square; image crops to a rounded thumbnail. An unknown variant reads as \"default\"."],
];
const partProps: PropRow[] = [
  ["ItemGroup", "div attributes", "-", "List container (role=\"list\")."],
  ["ItemContent", "div attributes", "-", "Column holding the title and description; takes the free space."],
  ["ItemTitle / ItemDescription", "div / p attributes", "-", "Title and muted supporting text."],
  ["ItemActions", "div attributes", "-", "Trailing buttons or controls."],
  ["ItemSeparator", "div attributes", "-", "Divider between items in a group."],
];

const ShieldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.75 2.75 3.5v4c0 3.25 2.25 5.5 5.25 6.75 3-1.25 5.25-3.5 5.25-6.75v-4L8 1.75Z" /><path d="M8 5.5v3M8 10.75v.01" /></svg>
);

export default function ItemPage() {
  return (
    <PageShell title="Item" section="Components" description="A flexible row for a title, description, media and actions; a building block for lists, settings and menus.">
      <Example align="stretch" code={`<Item variant="outline">
  <ItemContent>
    <ItemTitle>Two-factor authentication</ItemTitle>
    <ItemDescription>Verify your identity with a code when you sign in.</ItemDescription>
  </ItemContent>
  <ItemActions><Button variant="secondary" size="sm">Enable</Button></ItemActions>
</Item>`}>
        <Item variant="outline">
          <ItemContent><ItemTitle>Two-factor authentication</ItemTitle><ItemDescription>Verify your identity with a code when you sign in.</ItemDescription></ItemContent>
          <ItemActions><Button variant="secondary" size="sm">Enable</Button></ItemActions>
        </Item>
      </Example>

      <Section title="Usage">
        <Code code={`import { Item, ItemContent, ItemTitle, ItemDescription } from "@neaguio/design-system";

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
  <ItemMedia variant="icon"><ShieldIcon /></ItemMedia>
  <ItemContent>
    <ItemTitle>Security alert</ItemTitle>
    <ItemDescription>New login from an unknown device.</ItemDescription>
  </ItemContent>
  <ItemActions><Button variant="secondary" size="sm">Review</Button></ItemActions>
</Item>
<Item variant="outline" size="sm">
  <ItemContent><ItemTitle>Small item</ItemTitle></ItemContent>
</Item>`}>
          <Item variant="outline">
            <ItemMedia variant="icon"><ShieldIcon /></ItemMedia>
            <ItemContent><ItemTitle>Security alert</ItemTitle><ItemDescription>New login from an unknown device.</ItemDescription></ItemContent>
            <ItemActions><Button variant="secondary" size="sm">Review</Button></ItemActions>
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
            <Item href="#/components/item"><ItemContent><ItemTitle>Profile</ItemTitle><ItemDescription>Link item.</ItemDescription></ItemContent></Item>
            <ItemSeparator />
            <Item as="button"><ItemContent><ItemTitle>Billing</ItemTitle><ItemDescription>Button item.</ItemDescription></ItemContent></Item>
            <ItemSeparator />
            <Item href="#/components/item" disabled><ItemContent><ItemTitle>Disabled</ItemTitle></ItemContent></Item>
          </ItemGroup>
        </Example>
      </Section>

      <Section title="Narrow hosts and long words" description={<>Title, description and actions break unbreakable words inside themselves instead of spilling past a narrow host.</>}>
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <Item variant="outline">
    <ItemMedia variant="icon"><ShieldIcon /></ItemMedia>
    <ItemContent>
      <ItemTitle>averylongunbreakablewordthatmustbreak</ItemTitle>
      <ItemDescription>https://example.com/very-long-unbreakable-token-1234567890</ItemDescription>
    </ItemContent>
    <ItemActions><Button variant="secondary" size="sm">Review this alert</Button></ItemActions>
  </Item>
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <Item variant="outline">
              <ItemMedia variant="icon"><ShieldIcon /></ItemMedia>
              <ItemContent>
                <ItemTitle>averylongunbreakablewordthatmustbreak</ItemTitle>
                <ItemDescription>https://example.com/very-long-unbreakable-token-1234567890</ItemDescription>
              </ItemContent>
              <ItemActions><Button variant="secondary" size="sm">Review this alert</Button></ItemActions>
            </Item>
          </div>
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
          <li>Inside an ItemGroup, a link or button item sits in a <code>role="listitem"</code> wrapper and keeps its own role, so the list contains only list items.</li>
          <li>Disabled items set <code>aria-disabled</code> (or native disabled for buttons) and drop the href.</li>
          <li>Blank media, content, title, description or actions draw nothing.</li>
          <li>ItemSeparator is decorative (<code>role="none"</code>).</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Item" description="The row itself; also accepts native attributes and class.">
          <PropsTable rows={itemProps} />
        </SubSection>
        <SubSection title="ItemMedia" description="Icon, avatar or image before the content.">
          <PropsTable rows={mediaProps} />
        </SubSection>
        <SubSection title="Other parts" description="Layout parts; each accepts class and native attributes.">
          <PropsTable rows={partProps} />
        </SubSection>
      </Section>
    </PageShell>
  );
}
