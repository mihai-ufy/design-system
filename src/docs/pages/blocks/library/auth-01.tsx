import { createSignal } from "solid-js";
import { Button, Card, Checkbox, Separator, TextField } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Sign up", category: "Authentication", description: "Create-account card with name, email, password confirmation and terms.", height: 640 };

export default function Auth01() {
  const [pw, setPw] = createSignal("");
  const [confirm, setConfirm] = createSignal("");
  const mismatch = () => confirm().length > 0 && confirm() !== pw();
  return (
    <div style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr)", "place-items": "center", "min-height": "100%", padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="Create your account" style={{ width: "100%", "max-width": "454px", "box-sizing": "border-box" }}>
        <form style={{ display: "grid", gap: "var(--ds-space-4)" }} onSubmit={(e) => e.preventDefault()}>
          <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>Start your 14-day free trial. No credit card required.</p>
          <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(150px, 1fr))", gap: "var(--ds-space-3)" }}>
            <TextField label="First name" placeholder="Ada" autocomplete="given-name" />
            <TextField label="Last name" placeholder="Lovelace" autocomplete="family-name" />
          </div>
          <TextField label="Work email" type="email" placeholder="ada@company.com" autocomplete="email" />
          <TextField label="Password" type="password" hint="At least 8 characters." autocomplete="new-password" value={pw()} onInput={(e) => setPw(e.currentTarget.value)} />
          <TextField label="Confirm password" type="password" autocomplete="new-password" value={confirm()} error={mismatch() ? "Passwords do not match." : undefined} onInput={(e) => setConfirm(e.currentTarget.value)} />
          <Checkbox label="I agree to the Terms of Service and Privacy Policy" />
          <Button type="submit">Create account</Button>
          <Separator />
          <p style={{ margin: 0, "text-align": "center", color: "var(--ds-text-muted)" }}>
            Already have an account? <a href="#/blocks" style={{ color: "var(--ds-primary)" }}>Sign in</a>
          </p>
        </form>
      </Card>
    </div>
  );
}
