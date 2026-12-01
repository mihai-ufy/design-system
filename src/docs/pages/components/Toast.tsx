import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Toast.css";

const props = [
  ["tone", '"neutral" | "success" | "danger"', '"neutral"', "Semantic colour of the toast."],
  ["title", "string", "required", "Short message, one line where possible."],
  ["description", "string", "none", "Optional supporting detail."],
  ["duration", "number", "5000", "Milliseconds before auto-dismiss. 0 keeps it until dismissed."],
  ["action", "{ label: string; onClick: () => void }", "none", "One optional action, such as Undo."],
  ["onClose", "() => void", "none", "Called when the toast is dismissed or times out."],
];

export default function ToastPage() {
  return (
    <PageShell title="Toast" section="Components">
      <div class="toast">
        <p class="toast__notice"><strong>Planned, not yet implemented.</strong> Toast is listed as planned in the component registry and is not exported from <code>src/components</code>. The mockups below are static, and the API is a proposal that may change.</p>

        <p>A toast is a brief, non-blocking message that confirms an action or reports a background event. It appears over the page, then goes away on its own.</p>

        <h2>Anatomy</h2>
        <div class="toast__stack">
          <div class="toast__item">
            <div class="toast__body">
              <span class="toast__title">Title</span>
              <span class="toast__desc">Description (optional)</span>
            </div>
            <button class="toast__action">Action</button>
            <button class="toast__close" aria-label="Dismiss">×</button>
          </div>
        </div>
        <ol>
          <li>Title: what happened.</li>
          <li>Description: optional detail.</li>
          <li>Action: at most one, for example Undo.</li>
          <li>Close button: lets people dismiss it early.</li>
        </ol>

        <h2>Tones (mockups)</h2>
        <div class="toast__stack">
          <div class="toast__item">
            <div class="toast__body"><span class="toast__title">Draft saved</span></div>
            <button class="toast__close" aria-label="Dismiss">×</button>
          </div>
          <div class="toast__item toast__item--success">
            <div class="toast__body">
              <span class="toast__title">Invoice sent</span>
              <span class="toast__desc">Delivered to billing@example.com.</span>
            </div>
            <button class="toast__action">Undo</button>
          </div>
          <div class="toast__item toast__item--danger">
            <div class="toast__body">
              <span class="toast__title">Upload failed</span>
              <span class="toast__desc">The file could not be sent. Check your connection.</span>
            </div>
            <button class="toast__action">Retry</button>
          </div>
        </div>

        <h2>Proposed props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Proposed usage</h2>
        <pre><code>{`toast({ tone: "success", title: "Invoice sent" });`}</code></pre>
        <p>A toast would be raised imperatively from anywhere, and rendered by a single viewport placed near the app root.</p>

        <h2>Guidance</h2>
        <div class="toast__cols">
          <div class="toast__do"><strong>Do</strong>
            <ul>
              <li>Confirm a completed action, such as a save.</li>
              <li>Report a background error the user did not trigger directly.</li>
              <li>Keep text short and specific.</li>
              <li>Offer Undo for reversible actions.</li>
            </ul>
          </div>
          <div class="toast__dont"><strong>Don't</strong>
            <ul>
              <li>Use it for errors that block progress. Show them inline or in a Modal.</li>
              <li>Hide critical information that must be read.</li>
              <li>Stack many toasts at once.</li>
              <li>Rely on colour alone to convey the tone.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>The viewport should be a live region: <code>role="status"</code> with <code>aria-live="polite"</code> for neutral and success, and <code>role="alert"</code> for danger.</li>
          <li>Auto-dismiss should pause while the toast is hovered or focused, and give enough time to read and act.</li>
          <li>Actions and the close button must be reachable by keyboard, and the close button needs an accessible name.</li>
          <li>Do not move focus to a toast when it appears. Anything essential must also be available elsewhere in the page.</li>
          <li>Tone must be conveyed in the text as well as the colour.</li>
        </ul>
      </div>
    </PageShell>
  );
}
