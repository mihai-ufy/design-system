import { createSignal, Show } from "solid-js";
import { Button, TextField } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Newsletter subscribe", category: "Forms", description: "Inline email capture with success state.", height: 320 };

export default function Form02() {
  const [done, setDone] = createSignal(false);
  return (
    <div style={{ display: "grid", "place-items": "center", "min-height": "100%", padding: "var(--ds-space-8) clamp(var(--ds-space-4), 6cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <div style={{ width: "100%", "max-width": "560px", display: "grid", gap: "var(--ds-space-4)", "text-align": "center" }}>
        <h2 style={{ margin: 0, color: "var(--ds-text)" }}>Stay in the loop</h2>
        <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>One email a month with product updates and engineering write-ups. Unsubscribe anytime.</p>
        <Show when={!done()} fallback={<p style={{ margin: 0, color: "var(--ds-primary)", "font-weight": 600 }}>Thanks for subscribing. Check your inbox to confirm.</p>}>
          <form style={{ display: "flex", "flex-wrap": "wrap", gap: "var(--ds-space-2)", "align-items": "flex-end", "text-align": "left" }} onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
            <div style={{ flex: "999 1 220px" }}><TextField label="Email address" type="email" required placeholder="you@example.com" /></div>
            <Button type="submit" style={{ flex: "1 0 auto" }}>Subscribe</Button>
          </form>
        </Show>
      </div>
    </div>
  );
}
