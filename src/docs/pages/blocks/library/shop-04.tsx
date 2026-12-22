import { For } from "solid-js";
import { Button, Card, Checkbox, Select, Separator, Text, TextField } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Checkout with payment form", category: "Commerce", description: "Order summary beside a payment card form with billing details.", height: 700 };

const lines: [string, string][] = [["Canvas Weekender", "$128.00"], ["Ceramic Pour-over x2", "$108.00"], ["Shipping", "$8.00"], ["Tax", "$19.52"]];

export default function Shop04() {
  return (
    <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: "var(--ds-space-5)", padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box", "align-content": "start" }}>
      <Card title="Payment details" style={{ "min-width": 0 }}>
        <form style={{ "min-width": 0, display: "grid", "grid-template-columns": "minmax(0, 1fr)", gap: "var(--ds-space-4)" }} onSubmit={(e) => e.preventDefault()}>
          <TextField label="Name on card" autocomplete="cc-name" placeholder="Jane Doe" />
          <TextField label="Card number" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456" />
          <div style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr) minmax(0, 1fr)", gap: "var(--ds-space-3)" }}>
            <TextField label="Expiry" autocomplete="cc-exp" placeholder="MM / YY" />
            <TextField label="CVC" autocomplete="cc-csc" placeholder="123" />
          </div>
          <Select label="Country" defaultValue="us" options={[{ value: "us", label: "United States" }, { value: "ca", label: "Canada" }, { value: "gb", label: "United Kingdom" }, { value: "de", label: "Germany" }]} />
          <Checkbox label="Billing address same as shipping" defaultChecked />
          <Button type="submit" size="lg" fullWidth>Pay $263.52</Button>
        </form>
      </Card>
      <Card title="Order summary">
        <div style={{ display: "grid", gap: "var(--ds-space-3)" }}>
          <For each={lines}>{(l) => (
            <Text as="div" color={l[0].match(/Ship|Tax/) ? "muted" : "default"} style={{ display: "flex", "justify-content": "space-between" }}><span>{l[0]}</span><span>{l[1]}</span></Text>
          )}</For>
          <Separator />
          <Text as="div" size="lg" style={{ display: "flex", "justify-content": "space-between" }}><strong>Total</strong><strong>$263.52</strong></Text>
          <Text size="sm" color="muted">Payments are encrypted and processed securely.</Text>
        </div>
      </Card>
    </div>
  );
}
