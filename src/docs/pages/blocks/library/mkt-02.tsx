import { For } from "solid-js";
import { Card, Icon, type IconName } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Feature grid", category: "Marketing", description: "Section heading with a responsive grid of icon feature cards.", height: 560 };

const features: { title: string; body: string; icon: IconName }[] = [
  { title: "Lightning fast", body: "Optimized builds and edge caching keep every page under 100ms.", icon: "zap" },
  { title: "Secure by default", body: "SSO, audit logs and encryption at rest come standard on every plan.", icon: "shield" },
  { title: "Team workflows", body: "Comments, approvals and roles make collaboration effortless.", icon: "users" },
  { title: "Open integrations", body: "Connect to over 200 tools with webhooks and a typed API.", icon: "link" },
  { title: "Insightful analytics", body: "Understand usage with dashboards that update in real time.", icon: "chart-line" },
  { title: "Always on support", body: "Talk to a real human any time, day or night, in your timezone.", icon: "message-square" },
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
              <span style={{ display: "grid", "place-items": "center", width: "40px", height: "40px", "border-radius": "var(--ds-radius-md)", background: "var(--ds-bg-alt)", color: "var(--ds-primary)" }}><Icon name={f.icon} size={22} /></span>
              <strong style={{ color: "var(--ds-text)" }}>{f.title}</strong>
              <span style={{ color: "var(--ds-text-muted)", "font-size": "0.9375rem" }}>{f.body}</span>
            </div>
          </Card>
        )}</For>
      </div>
    </div>
  );
}
