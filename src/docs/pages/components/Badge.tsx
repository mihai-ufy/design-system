import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Badge } from "../../../components/Badge";
import "./Badge.css";

const tones = [
  ["neutral", "Default, uncategorised or inactive states (Draft, Archived)"],
  ["info", "Informational or in-progress states (New, Beta, Processing)"],
  ["success", "Positive outcomes (Paid, Active, Verified)"],
  ["danger", "Failures or items needing attention (Failed, Overdue)"],
] as const;

export default function BadgePage() {
  return (
    <PageShell title="Badge" section="Components">
      <div class="bdg">
        <p>A badge is a small inline label that conveys the status or category of an item. It is read-only and not interactive.</p>

        <h2>Import</h2>
        <pre><code>{`import { Badge } from "./components/Badge";`}</code></pre>

        <h2>Default</h2>
        <div class="bdg__demo"><Badge>Draft</Badge></div>
        <pre><code>{`<Badge>Draft</Badge>`}</code></pre>

        <h2>Tones</h2>
        <p>The <code>tone</code> prop picks a semantic colour pair from the soft background and strong foreground tokens.</p>
        <div class="bdg__demo">
          <Badge tone="neutral">Neutral</Badge>
          <Badge tone="info">Info</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="danger">Danger</Badge>
        </div>
        <table>
          <thead><tr><th>Tone</th><th>Example</th><th>Use for</th></tr></thead>
          <tbody>
            <For each={tones}>{(t) => (
              <tr><td><code>{t[0]}</code></td><td><Badge tone={t[0]}>{t[0]}</Badge></td><td>{t[1]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>In context</h2>
        <div class="bdg__demo">
          <span class="bdg__row">Invoice #1042 <Badge tone="success">Paid</Badge></span>
          <span class="bdg__row">Invoice #1043 <Badge tone="danger">Failed</Badge></span>
          <span class="bdg__row">Invoice #1044 <Badge>Draft</Badge></span>
          <span class="bdg__row">Inbox <Badge tone="info">3</Badge></span>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td><code>tone</code></td><td><code>"neutral" | "info" | "success" | "danger"</code></td><td><code>"neutral"</code></td><td>Semantic colour.</td></tr>
            <tr><td><code>children</code></td><td><code>JSX.Element</code></td><td>required</td><td>Badge text.</td></tr>
          </tbody>
        </table>
        <p>Badge renders a <code>span</code> with the classes <code>ds-badge</code> and <code>ds-badge--&lt;tone&gt;</code>. It does not forward other props.</p>

        <h2>Usage</h2>
        <div class="bdg__cols">
          <div class="bdg__do">
            <strong>Do</strong>
            <ul>
              <li>Keep text to one or two words.</li>
              <li>Use the same tone for the same meaning everywhere.</li>
              <li>Place it next to the item it describes.</li>
            </ul>
          </div>
          <div class="bdg__dont">
            <strong>Don't</strong>
            <ul>
              <li>Use it as a button or link. Use Button instead.</li>
              <li>Use it for transient feedback such as save confirmations. Use Toast.</li>
              <li>Rely on colour alone to carry meaning.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>Badge is plain text in a <code>span</code>, so screen readers read it inline with its neighbours.</li>
          <li>Colour is not the only signal: always include a text label such as "Failed", not just a red dot.</li>
          <li>For bare counts, add context, for example visually hidden text like "3 unread messages".</li>
          <li>It is not focusable and has no role. If something must be clickable, wrap it in a real button or link.</li>
        </ul>
      </div>
    </PageShell>
  );
}
