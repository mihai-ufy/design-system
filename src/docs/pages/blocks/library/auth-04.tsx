import { createSignal } from "solid-js";
import { Button, Card, InputOtp, Text } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "OTP verification", category: "Authentication", description: "Six-digit code entry with resend action.", height: 440 };

export default function Auth04() {
  const [code, setCode] = createSignal("");
  return (
    <div style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr)", "place-items": "center", "min-height": "100%", padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="Verify your email" style={{ width: "100%", "max-width": "434px", "box-sizing": "border-box" }}>
        <form style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr)", gap: "var(--ds-space-4)", "justify-items": "center", "text-align": "center" }} onSubmit={(e) => e.preventDefault()}>
          <Text color="muted">We sent a 6-digit code to <Text as="strong" weight="semibold">ada@company.com</Text>.</Text>
          <InputOtp label="Verification code" length={6} value={code()} onChange={setCode} />
          <Button type="submit" fullWidth disabled={code().length < 6}>Verify</Button>
          <Text color="muted">
            Did not get a code? <Button variant="ghost" size="sm">Resend</Button>
          </Text>
        </form>
      </Card>
    </div>
  );
}
