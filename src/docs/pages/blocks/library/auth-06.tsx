import { createSignal } from "solid-js";
import { Button, Card, Separator, Tabs, Text, TextField } from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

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
                    <Button type="submit" prefix={<Icon name="mail" size="sm" />}>{sent() ? "Resend link" : "Email me a link"}</Button>
                  </form>
                ),
              },
              {
                value: "passkey",
                label: "Passkey",
                content: (
                  <div style={{ display: "grid", gap: "var(--ds-space-3)", "padding-top": "var(--ds-space-4)" }}>
                    <Text color="muted">Use your fingerprint, face or screen lock to sign in on this device.</Text>
                    <Button prefix={<Icon name="key-round" size="sm" />}>Sign in with passkey</Button>
                  </div>
                ),
              },
            ]}
          />
          <Separator />
          <Text color="muted" style={{ "text-align": "center" }}>Prefer a password? <a href="#/blocks" style={{ color: "var(--ds-primary)" }}>Sign in with password</a></Text>
        </div>
      </Card>
    </div>
  );
}
