import { Button, Card, Checkbox, Separator, TextField } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Login with social providers", category: "Authentication", description: "Centered card with email and password plus social sign-in.", height: 560 };

export default function Login01() {
  return (
    <div style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr)", "place-items": "center", "min-height": "100%", padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="Welcome back" style={{ width: "100%", "max-width": "414px", "box-sizing": "border-box" }}>
        <form style={{ display: "grid", gap: "var(--ds-space-4)" }} onSubmit={(e) => e.preventDefault()}>
          <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>Sign in to your account to continue.</p>
          <div style={{ display: "grid", "grid-template-columns": "1fr 1fr", gap: "var(--ds-space-2)" }}>
            <Button type="button" variant="secondary">GitHub</Button>
            <Button type="button" variant="secondary">Google</Button>
          </div>
          <Separator />
          <TextField label="Email" type="email" placeholder="you@example.com" autocomplete="email" />
          <TextField label="Password" type="password" autocomplete="current-password" />
          <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center" }}>
            <Checkbox label="Remember me" />
            <a href="#/blocks" style={{ color: "var(--ds-primary)" }}>Forgot password?</a>
          </div>
          <Button type="submit">Sign in</Button>
        </form>
      </Card>
    </div>
  );
}
