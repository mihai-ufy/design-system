import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { ToggleGroup } from "../../../components/ToggleGroup";
import "./ToggleGroup.css";

const props = [
  ["items", "{ value, label, disabled?, aria-label? }[]", "-", "The toggle buttons."],
  ["type", '"single" | "multiple"', '"single"', "One pressed item at a time, or any number."],
  ["value / defaultValue", "string | string[]", "-", "Controlled / initial pressed value (array when multiple)."],
  ["onChange", "(value) => void", "-", "string (undefined when cleared) for single, string[] for multiple."],
  ["variant", '"default" | "outline"', '"default"', "Outline adds borders."],
  ["size", '"sm" | "md" | "lg"', '"md"', "Button height."],
  ["orientation", '"horizontal" | "vertical"', '"horizontal"', "Layout and arrow-key axis."],
  ["disabled", "boolean", "false", "Disables every item."],
  ["...rest", "div attributes", "-", "aria-label, class and so on."],
];

const text = [
  { value: "bold", label: <b>B</b>, "aria-label": "Bold" },
  { value: "italic", label: <i>I</i>, "aria-label": "Italic" },
  { value: "underline", label: <u>U</u>, "aria-label": "Underline" },
];
const align = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
];

export default function ToggleGroupPage() {
  const [fmt, setFmt] = createSignal<string[]>(["bold"]);
  const [al, setAl] = createSignal<string | undefined>("left");
  return (
    <PageShell title="Toggle group" section="Components">
      <div class="tgg">
        <p>A set of toggle buttons that share one selection. Use it for related view or formatting options in a toolbar.</p>

        <h2>Single</h2>
        <div class="tgg__row">
          <ToggleGroup items={align} value={al()} onChange={setAl} aria-label="Alignment" />
          <span>Selected: <code>{al() ?? "none"}</code></span>
        </div>

        <h2>Multiple</h2>
        <div class="tgg__row">
          <ToggleGroup type="multiple" items={text} value={fmt()} onChange={setFmt} aria-label="Text formatting" variant="outline" />
          <span>Selected: <code>{fmt().join(", ") || "none"}</code></span>
        </div>

        <h2>Sizes</h2>
        <div class="tgg__row">
          <For each={["sm", "md", "lg"] as const}>{(s) => <ToggleGroup size={s} items={align} defaultValue="center" variant="outline" aria-label={`Alignment ${s}`} />}</For>
        </div>

        <h2>Vertical</h2>
        <div class="tgg__row"><ToggleGroup orientation="vertical" variant="outline" items={align} defaultValue="right" aria-label="Alignment vertical" /></div>

        <h2>Disabled</h2>
        <div class="tgg__row">
          <ToggleGroup disabled items={align} defaultValue="left" aria-label="Disabled group" />
          <ToggleGroup items={[...align.slice(0, 2), { value: "right", label: "Right", disabled: true }]} aria-label="Disabled item" />
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do give the group an <code>aria-label</code> describing what it controls.</li>
          <li>Do add <code>aria-label</code> to icon-only items.</li>
          <li>Don't use it for navigation between views; use Tabs.</li>
          <li>Don't use it for a single independent on/off option; use Toggle.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The container has <code>role="group"</code>; each item is a button with <code>aria-pressed</code>.</li>
          <li>The group is one tab stop. Arrow keys move focus along the orientation; Home and End jump to the ends.</li>
          <li>Space and Enter toggle the focused item; disabled items are skipped.</li>
        </ul>
      </div>
    </PageShell>
  );
}
