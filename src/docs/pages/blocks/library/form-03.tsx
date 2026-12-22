import { createSignal } from "solid-js";
import { Button, Card, Progress, Radio, Tabs, TextField } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Multi-step checkout", category: "Forms", description: "Shipping, delivery and payment steps with progress and back/next.", height: 620 };

const STEPS = ["shipping", "delivery", "payment"];

export default function Form03() {
  const [step, setStep] = createSignal("shipping");
  const idx = () => STEPS.indexOf(step());
  const grid = { display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 170px), 1fr))", gap: "var(--ds-space-3)" } as const;
  const pane = { display: "grid", gap: "var(--ds-space-4)", "padding-top": "var(--ds-space-4)" } as const;
  return (
    <div style={{ display: "grid", "place-items": "center", "min-height": "100%", padding: "var(--ds-space-8) clamp(var(--ds-space-4), 6cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="Checkout" style={{ width: "100%", "max-width": "560px" }}>
        <form style={{ display: "grid", gap: "var(--ds-space-4)" }} onSubmit={(e) => e.preventDefault()}>
          <Progress label={`Step ${idx() + 1} of 3`} value={((idx() + 1) / 3) * 100} />
          <Tabs
            value={step()}
            onChange={setStep}
            items={[
              { value: "shipping", label: "Shipping", content: (
                <div style={pane}>
                  <div style={grid}><TextField label="First name" /><TextField label="Last name" /></div>
                  <TextField label="Address" autocomplete="street-address" />
                  <div style={grid}><TextField label="City" /><TextField label="Postal code" /></div>
                </div>
              ) },
              { value: "delivery", label: "Delivery", content: (
                <div style={pane}>
                  <Radio label="Delivery speed" defaultValue="standard" options={[
                    { value: "standard", label: "Standard (3-5 days)", description: "Free" },
                    { value: "express", label: "Express (1-2 days)", description: "$12.00" },
                  ]} />
                </div>
              ) },
              { value: "payment", label: "Payment", content: (
                <div style={pane}>
                  <TextField label="Name on card" autocomplete="cc-name" />
                  <TextField label="Card number" inputmode="numeric" placeholder="4242 4242 4242 4242" autocomplete="cc-number" />
                  <div style={grid}><TextField label="Expiry" placeholder="MM / YY" autocomplete="cc-exp" /><TextField label="CVC" placeholder="123" autocomplete="cc-csc" /></div>
                </div>
              ) },
            ]}
          />
          <div style={{ display: "flex", "justify-content": "space-between", gap: "var(--ds-space-2)" }}>
            <Button type="button" variant="secondary" disabled={idx() === 0} onClick={() => setStep(STEPS[idx() - 1])}>Back</Button>
            {idx() < 2 ? <Button type="button" onClick={() => setStep(STEPS[idx() + 1])}>Continue</Button> : <Button type="submit">Pay $84.00</Button>}
          </div>
        </form>
      </Card>
    </div>
  );
}
