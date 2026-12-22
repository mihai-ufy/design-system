import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { DocTable, Example, Section } from "../../kit";
import { Button } from "../../../../packages/core/src/components/Button";
import "./Motion.css";

const durations = [
  ["--ds-duration-instant", "75ms", "Color or opacity flicker on press"],
  ["--ds-duration-fast", "150ms", "Hover, focus, small toggles"],
  ["--ds-duration-base", "250ms", "Menus, tooltips, tabs, collapse"],
  ["--ds-duration-slow", "400ms", "Modals, page-level transitions"],
];
const eases = [
  ["--ds-ease-standard", "cubic-bezier(0.2, 0, 0, 1)", "Elements moving between two on-screen states"],
  ["--ds-ease-enter", "cubic-bezier(0, 0, 0, 1)", "Elements entering: fast start, soft landing"],
  ["--ds-ease-exit", "cubic-bezier(0.3, 0, 1, 1)", "Elements leaving: gentle start, quick finish"],
  ["--ds-ease-linear", "linear", "Endless loops such as spinners and skeleton shimmer"],
];

export default function MotionPage() {
  const [on, setOn] = createSignal(false);
  const [travel, setTravel] = createSignal(0);
  let demo: HTMLDivElement | undefined;
  const play = () => {
    const track = demo?.querySelector<HTMLElement>(".motion__track");
    if (track) {
      const cs = getComputedStyle(track);
      setTravel(track.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 20);
    }
    setOn(!on());
  };
  return (
    <PageShell
      title="Motion"
      section="Foundations"
      description="Motion explains change: keep it short, purposeful and consistent by using shared duration and easing tokens rather than ad hoc values."
    >
      <Section title="Durations">
        <DocTable columns={["Token", "Value", "Use for"]}>
          <For each={durations}>{(d) => <tr><td><code>{d[0]}</code></td><td>{d[1]}</td><td>{d[2]}</td></tr>}</For>
        </DocTable>
      </Section>

      <Section title="Easing">
        <DocTable columns={["Token", "Value", "Use for"]}>
          <For each={eases}>{(e) => <tr><td><code>{e[0]}</code></td><td><code>{e[1]}</code></td><td>{e[2]}</td></tr>}</For>
        </DocTable>
      </Section>

      <Section
        title="Live comparison"
        description="The demo uses the literal token values so it still plays under reduced motion; the tokens themselves collapse to 0ms in that case."
      >
        <Example
          layout="column"
          align="stretch"
          code={`.dot {
  transition-property: transform;
  transition-duration: var(--ds-duration-base);
  transition-timing-function: var(--ds-ease-standard);
}`}
          lang="css"
        >
          <div ref={demo} style={{ "--ds-travel": `${travel()}px` }}>
            <Button class="motion__btn" size="sm" onClick={play}>{on() ? "Reset" : "Play"}</Button>
            <For each={durations}>{(d) => (
              <div class="motion__row">
                <span>{d[0].replace("--ds-", "")}</span>
                <div class="motion__track" data-on={on() ? "" : undefined} style={{ "--ds-dur": d[1] }}><div class="motion__dot" /></div>
              </div>
            )}</For>
            <For each={eases}>{(e) => (
              <div class="motion__row">
                <span>{e[0].replace("--ds-", "")}</span>
                <div class="motion__track" data-on={on() ? "" : undefined} style={{ "--ds-dur": "400ms", "--ds-ease": `var(${e[0]})` }}><div class="motion__dot" /></div>
              </div>
            )}</For>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <ul>
          <li>Animate transform and opacity; avoid animating layout properties.</li>
          <li>Entering elements use the enter curve, leaving elements the exit curve, and leaving should be faster.</li>
          <li>Larger distances or surfaces deserve longer durations.</li>
          <li>Tokens collapse to 0ms under <code>prefers-reduced-motion</code>, so never hard-code durations.</li>
          <li>Never rely on motion alone to convey state.</li>
        </ul>
      </Section>
    </PageShell>
  );
}
