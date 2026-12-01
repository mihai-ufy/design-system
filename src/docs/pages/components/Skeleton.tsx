import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Skeleton } from "../../../components/Skeleton";
import "./Skeleton.css";

const props = [
  ["shape", '"text" | "rect" | "circle"', '"text"', "Placeholder form."],
  ["width", "string | number", "100% (circle: 40)", "CSS width; numbers are px."],
  ["height", "string | number", "1em (rect: 80)", "CSS height; numbers are px."],
  ["static", "boolean", "false", "Turns off the shimmer."],
  ["class", "string", "-", "Extra class name."],
];

export default function SkeletonPage() {
  return (
    <PageShell title="Skeleton" section="Components">
      <div class="skl">
        <p>Skeletons hold the layout of content that is still loading, so the page does not jump when data arrives. They use a soft CSS shimmer that stops when the user prefers reduced motion.</p>

        <h2>Shapes</h2>
        <div class="skl__demo">
          <Skeleton shape="text" width={200} />
          <Skeleton shape="rect" width={120} height={60} />
          <Skeleton shape="circle" width={48} />
        </div>

        <h2>Composition</h2>
        <div class="skl__demo">
          <div class="skl__card">
            <Skeleton shape="circle" width={44} />
            <div class="skl__lines">
              <Skeleton width="60%" />
              <Skeleton width="90%" />
            </div>
          </div>
        </div>

        <h2>Static</h2>
        <div class="skl__demo"><Skeleton static width={200} /><Skeleton static shape="circle" width={32} /></div>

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
        <div class="skl__dos">
          <div class="skl__do"><strong>Do</strong><p>Match the size and position of the real content so layout stays stable.</p></div>
          <div class="skl__dont"><strong>Don't</strong><p>Use skeletons for waits under a few hundred milliseconds, or for actions in progress. Use a Spinner there.</p></div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>Skeletons are <code>aria-hidden</code>. Mark the loading region with <code>aria-busy="true"</code> and announce completion where it matters.</li>
          <li>The shimmer is disabled under <code>prefers-reduced-motion: reduce</code>, leaving a flat placeholder.</li>
          <li>Placeholder contrast is intentionally low; never convey information with it.</li>
        </ul>
      </div>
    </PageShell>
  );
}
