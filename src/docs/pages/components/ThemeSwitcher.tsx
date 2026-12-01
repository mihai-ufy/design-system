import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { ThemeSwitcher } from "../../../components/ThemeSwitcher";
import "./ThemeSwitcher.css";

const props = [
  ['defaultValue', '\'light\' | \'system\' | \'dark\'', '\'system\'', 'Initially selected option.'],
  ['onChange', '(theme: Theme) => void', '-', 'Called with the chosen theme.'],
  ['aria-label', 'string', '\'Theme\'', 'Accessible name of the group.'],
];

export default function ThemeSwitcherPage() {
  return (
    <PageShell title="Theme switcher" section="Components">
      <div class="thm">
        <p>ThemeSwitcher lets users choose light, dark or system appearance. It sets <code>data-theme</code> on the document element.</p>
        <h2>Example</h2>
        <div class="thm__row">
          <ThemeSwitcher />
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
          <li>Do offer System so users keep their OS preference.</li>
          <li>Do persist the choice yourself in <code>onChange</code> if needed.</li>
          <li>Don't render more than one on a page; they do not sync.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>A <code>radiogroup</code> with roving tabindex; arrow keys move and select.</li>
          <li>Each option has a text label via <code>aria-label</code>; icons are hidden.</li>
          <li>"System" follows <code>prefers-color-scheme</code> at selection time.</li>
        </ul>
      </div>
    </PageShell>
  );
}
