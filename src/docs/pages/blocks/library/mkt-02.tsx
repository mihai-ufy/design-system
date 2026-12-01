import { For } from "solid-js";
import { Card } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Feature grid", category: "Marketing", description: "Section heading with a responsive grid of icon feature cards.", height: 560 };

const icon = (d: string) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const features = [
  { title: "Lightning fast", body: "Optimized builds and edge caching keep every page under 100ms.", d: "M13 2L4 14h7l-1 8 9-12h-7l1-8z" },
  { title: "Secure by default", body: "SSO, audit logs and encryption at rest come standard on every plan.", d: "M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" },
  { title: "Team workflows", body: "Comments, approvals and roles make collaboration effortless.", d: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8" },
  { title: "Open integrations", body: "Connect to over 200 tools with webhooks and a typed API.", d: "M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1" },
  { title: "Insightful analytics", body: "Understand usage with dashboards that update in real time.", d: "M3 3v18h18M7 15l4-4 3 3 5-6" },
  { title: "Always on support", body: "Talk to a real human any time, day or night, in your timezone.", d: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" },
];

export default function Mkt02() {
  return (
    <div style={{ padding: "var(--ds-space-10) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg)", "min-height": "100%", "box-sizing": "border-box" }}>
      <div style={{ "text-align": "center", "max-width": "560px", margin: "0 auto var(--ds-space-8)" }}>
        <h2 style={{ margin: "0 0 var(--ds-space-2)", color: "var(--ds-text)", "font-size": "clamp(1.5rem, 6cqi, 2rem)" }}>Everything you need to grow</h2>
        <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>Powerful features built for modern teams, without the complexity.</p>
      </div>
      <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: "var(--ds-space-4)", "max-width": "960px", margin: "0 auto" }}>
        <For each={features}>{(f) => (
          <Card>
            <div style={{ display: "grid", gap: "var(--ds-space-2)" }}>
              <span style={{ display: "grid", "place-items": "center", width: "40px", height: "40px", "border-radius": "var(--ds-radius-md)", background: "var(--ds-bg-alt)", color: "var(--ds-primary)" }}>{icon(f.d)}</span>
              <strong style={{ color: "var(--ds-text)" }}>{f.title}</strong>
              <span style={{ color: "var(--ds-text-muted)", "font-size": "0.9375rem" }}>{f.body}</span>
            </div>
          </Card>
        )}</For>
      </div>
    </div>
  );
}
