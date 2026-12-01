import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { DoDont, DocTable, Example, Section } from "../../kit";
import { Button } from "../../../components/Button";
import "./Icons.css";

const PATHS: Record<string, string> = {
  check: "M4 12.5l5 5L20 6.5",
  close: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  search: "M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4",
  arrow: "M5 12h14M13 6l6 6-6 6",
  info: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 8v.01",
  warning: "M12 4L2.5 20h19L12 4zM12 10v4M12 17v.01",
  settings: "M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6",
};

function Icon(props: { name: string; size?: "sm" | "md" | "lg" | "xl" }) {
  return (
    <svg class={`icon icon--${props.size ?? "md"}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[props.name]} />
    </svg>
  );
}

const SIZES = [
  ["sm", "--ds-icon-size-sm", "16px", "Dense rows, inline with body text"],
  ["md", "--ds-icon-size-md", "20px", "Default: buttons, inputs, menus"],
  ["lg", "--ds-icon-size-lg", "24px", "Headers, navigation, empty states"],
  ["xl", "--ds-icon-size-xl", "32px", "Feature callouts and illustrations"],
] as const;

export default function IconsPage() {
  return (
    <PageShell
      title="Icons"
      section="Foundations"
      description={<>Simple outline glyphs on a 24px grid with rounded caps and joins; they inherit the text color through <code>currentColor</code>, so they follow themes automatically.</>}
    >
      <Section title="Library" description="The glyphs used across the docs.">
        <Example
          align="stretch"
          class="icons__grid"
          label="Icon library"
          code={`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 5v14M5 12h14" />
</svg>`}
        >
          <For each={Object.keys(PATHS)}>
            {(n) => <div class="icons__cell"><Icon name={n} size="lg" />{n}</div>}
          </For>
        </Example>
      </Section>

      <Section title="Sizes" description="Four sizes, all drawn with the same stroke weight.">
        <Example class="icons__row" minHeight={160} code={`.icon {
  width: var(--ds-icon-size-md);
  height: var(--ds-icon-size-md);
  stroke-width: var(--ds-icon-stroke);
}`} lang="css">
          <For each={SIZES}>{(s) => <div><Icon name="search" size={s[0]} />{s[0]}</div>}</For>
        </Example>
        <DocTable columns={["Size", "Token", "Value", "Use"]}>
          <For each={SIZES}>{(s) => <tr><td>{s[0]}</td><td><code>{s[1]}</code></td><td>{s[2]}</td><td>{s[3]}</td></tr>}</For>
          <tr><td>stroke</td><td><code>--ds-icon-stroke</code></td><td>1.5</td><td>Line weight for all sizes</td></tr>
        </DocTable>
      </Section>

      <Section title="Color" description={<>Icons take their color from <code>currentColor</code>.</>}>
        <Example class="icons__row" minHeight={160} lang="css" code={`.status-ok    { color: var(--ds-success); } /* the svg strokes with currentColor */
.status-error { color: var(--ds-danger); }`}>
          <div style={{ color: "var(--ds-text)" }}><Icon name="info" size="lg" />text</div>
          <div><Icon name="info" size="lg" />muted</div>
          <div style={{ color: "var(--ds-primary)" }}><Icon name="info" size="lg" />primary</div>
          <div style={{ color: "var(--ds-success)" }}><Icon name="check" size="lg" />success</div>
          <div style={{ color: "var(--ds-danger)" }}><Icon name="warning" size="lg" />danger</div>
        </Example>
      </Section>

      <Section title="In context" description="Small icons sit beside a label with a space-2 gap; Button takes them through its prefix prop.">
        <Example class="icons__ctx" minHeight={160} code={`<Button prefix={<svg class="icon icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>}>
  New project
</Button>`}>
          <Button prefix={<Icon name="plus" size="sm" />}>New project</Button>
          <span><Icon name="arrow" size="sm" />Continue</span>
          <span class="icons__muted"><Icon name="settings" size="sm" />Settings</span>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            <>Pair icon-only buttons with an <code>aria-label</code>.</>,
            <>Match icon size to the adjacent text and keep a <code>--ds-space-2</code> gap.</>,
          ]}
          dont={[
            "Mix filled and outline styles or change stroke width per icon.",
            "Rely on color alone to convey meaning; add a label.",
          ]}
        />
      </Section>
    </PageShell>
  );
}
