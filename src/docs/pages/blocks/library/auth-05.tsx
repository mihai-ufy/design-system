import { createSignal } from "solid-js";
import { Button, Card, Choicebox } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Choose two-factor method", category: "Authentication", description: "Pick how to receive a second-factor challenge.", height: 520 };

export default function Auth05() {
  const [method, setMethod] = createSignal<string[]>(["app"]);
  return (
    <div style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr)", "place-items": "center", "min-height": "100%", padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="Two-factor authentication" style={{ width: "100%", "max-width": "474px", "box-sizing": "border-box" }}>
        <form style={{ display: "grid", gap: "var(--ds-space-4)" }} onSubmit={(e) => e.preventDefault()}>
          <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>Choose how you want to verify it is you.</p>
          <Choicebox
            label="Verification method"
            value={method()}
            onChange={setMethod}
            options={[
              { value: "app", label: "Authenticator app", description: "Use a 6-digit code from an app like 1Password or Authy." },
              { value: "sms", label: "Text message", description: "We will send a code to the number ending in 42." },
              { value: "key", label: "Security key", description: "Tap a hardware key such as a YubiKey." },
              { value: "backup", label: "Backup code", description: "Use one of your saved recovery codes." },
            ]}
          />
          <Button type="submit" disabled={method().length === 0}>Continue</Button>
          <a href="#/blocks" style={{ color: "var(--ds-primary)", "text-align": "center" }}>Back to sign in</a>
        </form>
      </Card>
    </div>
  );
}
