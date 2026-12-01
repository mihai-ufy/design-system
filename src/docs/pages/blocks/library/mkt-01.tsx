import { Badge, Button } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Hero with CTAs", category: "Marketing", description: "Centered hero with announcement badge, headline and two calls to action.", height: 520 };

export default function Mkt01() {
  return (
    <div style={{ display: "grid", "place-items": "center", "min-height": "100%", padding: "var(--ds-space-10) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "radial-gradient(ellipse at top, var(--ds-bg-alt), var(--ds-bg))", "box-sizing": "border-box", "text-align": "center" }}>
      <div style={{ display: "grid", gap: "var(--ds-space-5)", "justify-items": "center", "max-width": "680px" }}>
        <Badge tone="info">New: Realtime collaboration is here</Badge>
        <h1 style={{ margin: 0, "font-size": "clamp(2rem, 7cqi, 3.5rem)", "line-height": 1.1, color: "var(--ds-text)" }}>Ship beautiful products, faster than ever</h1>
        <p style={{ margin: 0, "font-size": "1.125rem", color: "var(--ds-text-muted)" }}>A complete toolkit of accessible components and patterns so your team can focus on what makes your product unique.</p>
        <div style={{ display: "flex", gap: "var(--ds-space-3)", "flex-wrap": "wrap", "justify-content": "center" }}>
          <Button size="lg" suffix={<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>}>Get started</Button>
          <Button size="lg" variant="secondary">Book a demo</Button>
        </div>
        <p style={{ margin: 0, "font-size": "0.875rem", color: "var(--ds-text-muted)" }}>No credit card required. Free for 14 days.</p>
      </div>
    </div>
  );
}
