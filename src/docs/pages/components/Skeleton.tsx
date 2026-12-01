import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Skeleton.css";

const props = [
  ["variant", '"text" | "circle" | "rect"', '"text"', "Shape of the placeholder."],
  ["width", "string | number", '"100%"', "CSS width. Numbers are treated as px."],
  ["height", "string | number", "1em for text", "CSS height. Match the content it replaces."],
  ["lines", "number", "1", "Text variant only. Renders multiple lines; the last is shorter."],
  ["animated", "boolean", "true", "Pulse animation. Disabled under reduced motion."],
  ["class", "string", "none", "Extra class names."],
];

export default function SkeletonPage() {
  return (
    <PageShell title="Skeleton" section="Components">
      <div class="sk">
        <div class="sk__notice"><p><strong>Planned, not yet implemented.</strong> Skeleton is listed as planned in the CLI registry and is not in <code>src/components</code>. The API below is a proposal and the examples are static mockups.</p></div>

        <p>A skeleton is a placeholder shaped like content that is still loading. It keeps the layout stable and shows where content will appear.</p>

        <h2>Anatomy</h2>
        <div class="sk__stage">
          <div class="sk__card">
            <div class="sk__row">
              <span class="sk__b sk__b--circle" style={{ width: "40px", height: "40px" }} />
              <div class="sk__col">
                <span class="sk__b" style={{ width: "50%", height: "12px" }} />
                <span class="sk__b" style={{ width: "30%", height: "10px" }} />
              </div>
            </div>
            <span class="sk__b sk__b--rect" style={{ width: "100%", height: "120px" }} />
            <span class="sk__b" style={{ width: "100%", height: "12px" }} />
            <span class="sk__b" style={{ width: "80%", height: "12px" }} />
          </div>
        </div>
        <p>Built from three shapes: text bars, circles for avatars, and rectangles for media. Each uses <code>--ds-border</code> as fill and a radius from the radius scale.</p>

        <h2>Proposed variants</h2>
        <div class="sk__stage">
          <span class="sk__b" style={{ width: "160px", height: "12px" }} />
          <span class="sk__b sk__b--circle" style={{ width: "48px", height: "48px" }} />
          <span class="sk__b sk__b--rect" style={{ width: "120px", height: "64px" }} />
        </div>
        <p>Text, circle, and rect. The pulse is a slow opacity change. With <code>prefers-reduced-motion: reduce</code> it stays static.</p>

        <h2>Proposed props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <div class="sk__dd">
          <div><strong>Do</strong><p>Match the size and position of the real content so nothing shifts when it loads. Use for initial page and card loads.</p></div>
          <div><strong>Don't</strong><p>Use for button or small-area pending states (use Spinner). Don't show skeletons for loads that finish almost instantly, or leave them up after an error.</p></div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>Skeleton shapes are decorative: mark them <code>aria-hidden="true"</code>.</li>
          <li>Set <code>aria-busy="true"</code> on the container being loaded, and clear it when content arrives.</li>
          <li>Provide a visually hidden status such as "Loading" if the region would otherwise be silent.</li>
          <li>Respect <code>prefers-reduced-motion</code> by turning off the pulse.</li>
          <li>Keep placeholder fill distinguishable from the background in light and dark themes.</li>
        </ul>

        <h2>Related</h2>
        <p>Spinner, for indeterminate loading in small areas.</p>
      </div>
    </PageShell>
  );
}
