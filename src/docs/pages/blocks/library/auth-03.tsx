import { createSignal, Show } from "solid-js";
import { Button, Card, Note, TextField } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Forgot password", category: "Authentication", description: "Request a reset link, then show a confirmation state.", height: 440 };

export default function Auth03() {
  const [sent, setSent] = createSignal(false);
  const [email, setEmail] = createSignal("");
  return (
    <div style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr)", "place-items": "center", "min-height": "100%", padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title={sent() ? "Check your email" : "Forgot your password?"} style={{ width: "100%", "max-width": "414px", "box-sizing": "border-box" }}>
        <Show when={!sent()} fallback={
          <div style={{ display: "grid", gap: "var(--ds-space-4)" }}>
            <Note tone="success">We sent a reset link to {email() || "your inbox"}. It expires in 30 minutes.</Note>
            <Button variant="secondary" onClick={() => setSent(false)}>Use a different email</Button>
          </div>
        }>
          <form style={{ display: "grid", gap: "var(--ds-space-4)" }} onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>Enter the email linked to your account and we will send you a reset link.</p>
            <TextField label="Email" type="email" required placeholder="you@example.com" autocomplete="email" value={email()} onInput={(e) => setEmail(e.currentTarget.value)} />
            <Button type="submit">Send reset link</Button>
            <a href="#/blocks" style={{ color: "var(--ds-primary)", "text-align": "center" }}>Back to sign in</a>
          </form>
        </Show>
      </Card>
    </div>
  );
}
