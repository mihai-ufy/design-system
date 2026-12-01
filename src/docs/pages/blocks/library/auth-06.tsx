import { createSignal } from "solid-js";
import { Button, Card, Separator, Tabs, TextField } from "../../../../index";
import type { BlockMeta } from "../registry";

const icon = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export const meta: BlockMeta = { title: "Magic link or passkey", category: "Authentication", description: "Passwordless sign-in with email link or device passkey.", height: 460 };

export default function Auth06() {
  const [sent, setSent] = createSignal(false);
  return (
    <div style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr)", "place-items": "center", "min-height": "100%", padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="Sign in without a password" style={{ width: "100%", "max-width": "434px", "box-sizing": "border-box" }}>
        <div style={{ display: "grid", gap: "var(--ds-space-4)" }}>
          <Tabs
            defaultValue="link"
            items={[
              {
                value: "link",
                label: "Magic link",
                content: (
                  <form style={{ display: "grid", gap: "var(--ds-space-3)", "padding-top": "var(--ds-space-4)" }} onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                    <TextField label="Email" type="email" placeholder="you@example.com" autocomplete="email" hint={sent() ? "Link sent. Check your inbox." : "We will email you a one-time sign-in link."} />
                    <Button type="submit" prefix={icon("M4 4h16v16H4zM4 7l8 6 8-6")}>{sent() ? "Resend link" : "Email me a link"}</Button>
                  </form>
                ),
              },
              {
                value: "passkey",
                label: "Passkey",
                content: (
                  <div style={{ display: "grid", gap: "var(--ds-space-3)", "padding-top": "var(--ds-space-4)" }}>
                    <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>Use your fingerprint, face or screen lock to sign in on this device.</p>
                    <Button prefix={icon("M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 11v10M12 17h4M12 21h3")}>Sign in with passkey</Button>
                  </div>
                ),
              },
            ]}
          />
          <Separator />
          <p style={{ margin: 0, "text-align": "center", color: "var(--ds-text-muted)" }}>Prefer a password? <a href="#/blocks" style={{ color: "var(--ds-primary)" }}>Sign in with password</a></p>
        </div>
      </Card>
    </div>
  );
}
