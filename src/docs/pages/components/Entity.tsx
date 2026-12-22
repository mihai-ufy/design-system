import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Entity } from "../../../../packages/core/src/components/Entity";
import { Button } from "../../../../packages/core/src/components/Button";

const props: PropRow[] = [
  ["title", "string", "required", "Primary text; also the avatar name."],
  ["subtitle", "JSX.Element", "-", "Secondary text below the title."],
  ["src", "string", "-", "Avatar image URL; initials are the fallback."],
  ["media", "JSX.Element", "-", "Replaces the avatar."],
  ["action", "JSX.Element", "-", "Trailing content such as a button."],
  ["class", "string", "-", "Extra class names."],
];

export default function EntityPage() {
  return (
    <PageShell title="Entity" section="Components" description="Represents a person, team or project as an avatar with a title and subtitle.">
      <Example code={`<Entity title="Ada Lovelace" subtitle="ada@example.com" />`}>
        <Entity title="Ada Lovelace" subtitle="ada@example.com" />
      </Example>

      <Section title="Usage">
        <Code code={`import { Entity } from "@neaguio/design-system";

<Entity title="Ada Lovelace" subtitle="ada@example.com" src="/ada.png" />`} />
      </Section>

      <Section title="With action" description="The action slot holds trailing content such as a button.">
        <Example code={`<Entity
  title="Platform team"
  subtitle="12 members"
  action={<Button size="sm" variant="secondary">Invite</Button>}
/>`}>
          <Entity title="Platform team" subtitle="12 members" action={<Button size="sm" variant="secondary">Invite</Button>} />
        </Example>
      </Section>

      <Section title="Narrow container" description="The text keeps a 64px floor: a long action label wraps inside the button and custom media gives up width, instead of crushing the title to nothing.">
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <Entity
    title="Platform team"
    subtitle="12 members"
    action={<Button size="sm" variant="secondary">Invite new members to the platform</Button>}
  />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <Entity title="Platform team" subtitle="12 members" action={<Button size="sm" variant="secondary">Invite new members to the platform</Button>} />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it in lists of people, teams or projects.", "Keep the subtitle short; long text is truncated."]}
          dont={["Put more than one action in the action slot."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The avatar exposes the title as its name; the text is plain content.</li>
          <li>Interactive actions must be real buttons or links.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
