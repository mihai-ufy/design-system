import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Avatar, AvatarGroup } from "../../../components/Avatar";

const IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' fill='#6b8cf5'/><circle cx='20' cy='16' r='7' fill='#fff'/><rect x='8' y='26' width='24' height='14' rx='7' fill='#fff'/></svg>`);

const props: PropRow[] = [
  ["src", "string", "-", "Image URL; the initials show until it loads, and when it is absent or fails to load."],
  ["name", "string", "required", "Accessible name (the avatar's aria-label) and source of the initials: the first letters of its first and last words."],
  ["size", '"xs" | "sm" | "md" | "lg" | "xl"', '"md"', "20, 24, 32, 40 or 64px."],
  ["shape", '"circle" | "square"', '"circle"', "Square has 8px corners (--ds-radius-panel)."],
  ["fallback", "JSX.Element", "initials", "Shown instead of the initials; text is shown in capitals."],
  ["class", "string", "-", "Added to the root span's classes. Avatar takes no other attributes."],
  ["title", "string", "-", "Tooltip text, e.g. the full name next to the initials."],
];

const groupProps: PropRow[] = [
  ["children", "JSX.Element", "required", "The avatars; each after the first overlaps the one before."],
  ["aria-label", "string", "-", "Accessible name of the group, e.g. \"Assignees\"."],
  ["class", "string", "-", "Added to the root div's classes. AvatarGroup takes no other attributes."],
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

      <Section title="Image and fallback" description="Initials appear until the image loads, and when there is no src or the image fails to load.">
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
        <Example code={`<AvatarGroup aria-label="Participants">
  <Avatar name="Ada Lovelace" src="/ada.png" />
  <Avatar name="Grace Hopper" />
  <Avatar name="Alan Turing" />
  <Avatar name="Margaret Hamilton" />
  <Avatar name="2 more people" fallback="+2" />
</AvatarGroup>`}>
          <AvatarGroup aria-label="Participants">
            <Avatar name="Ada Lovelace" src={IMG} />
            <Avatar name="Grace Hopper" />
            <Avatar name="Alan Turing" />
            <Avatar name="Margaret Hamilton" />
            <Avatar name="2 more people" fallback="+2" />
          </AvatarGroup>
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
          <li><code>AvatarGroup</code> is a <code>role="group"</code>; name it with <code>aria-label</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="Avatar"><PropsTable rows={props} /></SubSection>
        <SubSection title="AvatarGroup"><PropsTable rows={groupProps} /></SubSection>
      </Section>
    </PageShell>
  );
}
