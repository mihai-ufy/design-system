import { createSignal } from "solid-js";
import { Button, Card, InputOtp } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "OTP verification", category: "Authentication", description: "Six-digit code entry with resend action.", height: 440 };

export default function Auth04() {
  const [code, setCode] = createSignal("");
  return (
    <div style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr)", "place-items": "center", "min-height": "100%", padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="Verify your email" style={{ width: "100%", "max-width": "434px", "box-sizing": "border-box" }}>
        <form style={{ display: "grid", gap: "var(--ds-space-4)", "justify-items": "center", "text-align": "center" }} onSubmit={(e) => e.preventDefault()}>
          <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>We sent a 6-digit code to <strong style={{ color: "var(--ds-text)" }}>ada@company.com</strong>.</p>
          <InputOtp label="Verification code" length={6} value={code()} onChange={setCode} />
          <Button type="submit" fullWidth disabled={code().length < 6}>Verify</Button>
          <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>
            Did not get a code? <button type="button" style={{ all: "unset", cursor: "pointer", color: "var(--ds-primary)" }}>Resend</button>
          </p>
        </form>
      </Card>
    </div>
  );
}
