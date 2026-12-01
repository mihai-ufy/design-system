import { For } from "solid-js";
import { Avatar, Badge, Button, Card } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Activity feed", category: "Dashboard", description: "Recent activity timeline with avatars and event badges.", height: 520 };

const items = [
  { who: "Maya Chen", what: "deployed", target: "web-app to production", time: "2 min ago", tag: "Deploy", tone: "success" as const },
  { who: "Luis Ortega", what: "commented on", target: "PR #482 Refactor billing", time: "18 min ago", tag: "Review", tone: "info" as const },
  { who: "Priya Nair", what: "opened issue", target: "#913 Chart tooltip clipped", time: "1 hour ago", tag: "Issue", tone: "warning" as const },
  { who: "Tom Becker", what: "failed build on", target: "api-gateway", time: "3 hours ago", tag: "Failed", tone: "danger" as const },
  { who: "Aiko Tanaka", what: "invited", target: "3 members to Design team", time: "Yesterday", tag: "Team", tone: "neutral" as const },
  { who: "Sam Rivera", what: "merged", target: "PR #479 Update tokens", time: "Yesterday", tag: "Merged", tone: "success" as const },
];

export default function Dash04() {
  return (
    <div style={{ padding: "var(--ds-space-6)", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Card title="Recent activity" style={{ "max-width": "560px", margin: "0 auto" }}
        footer={<Button variant="secondary" size="sm">View all activity</Button>}>
        <ul style={{ "list-style": "none", margin: 0, padding: 0, display: "grid" }}>
          <For each={items}>{(a, i) => (
            <li style={{ display: "flex", gap: "var(--ds-space-3)", padding: "var(--ds-space-3) 0", "border-top": i() ? "1px solid var(--ds-border)" : "none", "align-items": "flex-start" }}>
              <Avatar name={a.who} size="sm" />
              <div style={{ flex: 1, "min-width": 0, color: "var(--ds-text)" }}>
                <div><strong>{a.who}</strong> <span style={{ color: "var(--ds-text-muted)" }}>{a.what}</span> {a.target}</div>
                <div style={{ color: "var(--ds-text-muted)", "font-size": "0.8125rem" }}>{a.time}</div>
              </div>
              <Badge tone={a.tone} size="sm">{a.tag}</Badge>
            </li>
          )}</For>
        </ul>
      </Card>
    </div>
  );
}
