import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Avatar, AvatarGroup } from "../../../../packages/core/src/components/Avatar";

const IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' fill='#6b8cf5'/><circle cx='20' cy='16' r='7' fill='#fff'/><rect x='8' y='26' width='24' height='14' rx='7' fill='#fff'/></svg>`);

const props: PropRow[] = [
  ["src", "string", "-", "Image URL; initials show if absent or it fails to load."],
  ["name", "string", "required", "Accessible name and source of initials."],
  ["size", '"xs" | "sm" | "md" | "lg" | "xl"', '"md"', "20, 24, 32, 40 or 64px."],
  ["shape", '"circle" | "square"', '"circle"', "Square uses the md radius."],
  ["fallback", "JSX.Element", "initials", "Custom fallback content."],
  ["class", "string", "-", "Class for the root element."],
  ["title", "string", "-", "Tooltip text, e.g. the full name next to the initials."],
];

export default function AvatarPage() {
  return (
    <PageShell title="Avatar" section="Components" description="Represents a person or entity with an image, falling back to initials when none is available.">
      <Example code={`<Avatar name="Ada Lovelace" src="/ada.png" size="lg" />`}>
        <Avatar name="Ada Lovelace" src={IMG} size="lg" />
      </Example>

      <Section title="Usage">
        <Code code={`import { Avatar } from "@neaguio/design-system";

<Avatar name="Ada Lovelace" src="/ada.png" size="lg" />`} />
      </Section>

      <Section title="Image and fallback" description="Initials appear when there is no src or the image fails to load.">
        <Example code={`<Avatar name="Ada Lovelace" src="/ada.png" />
<Avatar name="Grace Hopper" />
<Avatar name="Alan Turing" src="/broken.png" />
<Avatar name="Linus" />`}>
          <Avatar name="Ada Lovelace" src={IMG} />
          <Avatar name="Grace Hopper" />
          <Avatar name="Alan Turing" src="/broken.png" />
          <Avatar name="Linus" />
        </Example>
      </Section>

      <Section title="Sizes">
        <Example code={`<Avatar name="Ada Lovelace" src="/ada.png" size="xs" />
<Avatar name="Ada Lovelace" src="/ada.png" size="sm" />
<Avatar name="Ada Lovelace" src="/ada.png" size="md" />
<Avatar name="Ada Lovelace" src="/ada.png" size="lg" />
<Avatar name="Ada Lovelace" src="/ada.png" size="xl" />`}>
          <For each={["xs", "sm", "md", "lg", "xl"] as const}>{(s) => <Avatar name="Ada Lovelace" size={s} src={IMG} />}</For>
        </Example>
      </Section>

      <Section title="Shapes">
        <Example code={`<Avatar name="Ada Lovelace" src="/ada.png" size="lg" />
<Avatar name="Ada Lovelace" src="/ada.png" size="lg" shape="square" />
<Avatar name="Grace Hopper" size="lg" shape="square" />`}>
          <Avatar name="Ada Lovelace" src={IMG} size="lg" />
          <Avatar name="Ada Lovelace" src={IMG} size="lg" shape="square" />
          <Avatar name="Grace Hopper" size="lg" shape="square" />
        </Example>
      </Section>

      <Section title="Group" description={<>Stacks avatars for participants; summarize the rest with a <code>fallback</code> count.</>}>
        <Example code={`<AvatarGroup>
  <Avatar name="Ada Lovelace" />
  <Avatar name="Grace Hopper" />
  <Avatar name="Alan Turing" />
  <Avatar name="2 more people" fallback="+2" />
</AvatarGroup>`}>
          <AvatarGroup>
            <Avatar name="Ada Lovelace" src={IMG} />
            <Avatar name="Grace Hopper" />
            <Avatar name="Alan Turing" />
            <Avatar name="Margaret Hamilton" />
            <Avatar name="2 more people" fallback="+2" />
          </AvatarGroup>
        </Example>
      </Section>

      <Section title="Group sizes" description="The overlap is 4px at every size and a covered avatar centres its initials in the part that stays visible, so two-letter initials are never cut off by the next avatar.">
        <Example code={`<AvatarGroup>
  <Avatar name="Walt Whitman" size="xs" />
  <Avatar name="Will Wright" size="xs" />
  <Avatar name="Ada Lovelace" size="xs" />
</AvatarGroup>`}>
          <div style={{ display: "flex", "flex-direction": "column", gap: "12px" }}>
            <For each={["xs", "sm", "md", "lg", "xl"] as const}>{(s) => (
              <AvatarGroup>
                <Avatar name="Walt Whitman" size={s} />
                <Avatar name="Will Wright" size={s} />
                <Avatar name="Ada Lovelace" size={s} />
                <Avatar name="2 more people" size={s} fallback="+2" />
              </AvatarGroup>
            )}</For>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use square images cropped around the subject; they are cover-fitted.", <>Use AvatarGroup for stacked participants and summarize overflow with a count avatar via <code>fallback</code>.</>]}
          dont={["Use avatars as decoration or for content images.", "Rely on color alone to tell people apart; keep names nearby."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The avatar exposes <code>role="img"</code> with the name as its label; the inner image is hidden from assistive tech.</li>
          <li>When the name is already printed beside the avatar, the label is redundant but harmless.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
