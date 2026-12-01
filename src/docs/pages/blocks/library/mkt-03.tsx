import { createSignal, For } from "solid-js";
import { Badge, Button, Card, Switch } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Pricing tiers with billing toggle", category: "Marketing", description: "Three plan cards with a monthly/yearly Switch that updates prices.", height: 640 };

const plans = [
  { name: "Starter", monthly: 0, desc: "For personal projects.", features: ["1 project", "Community support", "1 GB storage"], cta: "Start free" },
  { name: "Pro", monthly: 29, desc: "For growing teams.", features: ["Unlimited projects", "Priority support", "100 GB storage", "Advanced analytics"], cta: "Upgrade to Pro", popular: true },
  { name: "Enterprise", monthly: 99, desc: "For large organizations.", features: ["Everything in Pro", "SSO and SAML", "Dedicated manager", "Custom SLA"], cta: "Contact sales" },
];

export default function Mkt03() {
  const [yearly, setYearly] = createSignal(false);
  const price = (m: number) => (yearly() ? Math.round(m * 0.8) : m);
  return (
    <div style={{ padding: "var(--ds-space-8) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg)", "min-height": "100%", "box-sizing": "border-box" }}>
      <div style={{ "text-align": "center", display: "grid", gap: "var(--ds-space-3)", "justify-items": "center", "margin-bottom": "var(--ds-space-6)" }}>
        <h2 style={{ margin: 0, color: "var(--ds-text)", "font-size": "clamp(1.5rem, 6cqi, 2rem)" }}>Simple, transparent pricing</h2>
        <Switch label={<span>Bill yearly <Badge tone="success" size="sm">Save 20%</Badge></span>} checked={yearly()} onChange={setYearly} />
      </div>
      <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 230px), 1fr))", gap: "var(--ds-space-4)", "max-width": "960px", margin: "0 auto" }}>
        <For each={plans}>{(p) => (
          <Card style={p.popular ? { "border-color": "var(--ds-primary)" } : {}}>
            <div style={{ display: "grid", gap: "var(--ds-space-4)" }}>
              <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center" }}>
                <strong style={{ color: "var(--ds-text)", "font-size": "1.125rem" }}>{p.name}</strong>
                {p.popular ? <Badge tone="solid">Most popular</Badge> : null}
              </div>
              <div>
                <span style={{ "font-size": "2.5rem", "font-weight": 700, color: "var(--ds-text)" }}>${price(p.monthly)}</span>
                <span style={{ color: "var(--ds-text-muted)" }}> /month</span>
                <div style={{ color: "var(--ds-text-muted)", "font-size": "0.875rem" }}>{p.desc}{yearly() && p.monthly ? " Billed yearly." : ""}</div>
              </div>
              <ul style={{ margin: 0, padding: 0, "list-style": "none", display: "grid", gap: "var(--ds-space-2)", color: "var(--ds-text)" }}>
                <For each={p.features}>{(f) => (
                  <li style={{ display: "flex", gap: "var(--ds-space-2)", "align-items": "center" }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--ds-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3 3 7-7" /></svg>{f}
                  </li>
                )}</For>
              </ul>
              <Button variant={p.popular ? "primary" : "secondary"} fullWidth>{p.cta}</Button>
            </div>
          </Card>
        )}</For>
      </div>
    </div>
  );
}
