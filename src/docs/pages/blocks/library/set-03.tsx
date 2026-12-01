import { createSignal, For } from "solid-js";
import { Badge, Button, Card, Separator, Switch, TextField } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Security settings", category: "Settings", description: "Change password, two-factor authentication and active sessions.", height: 720 };

export default function Set03() {
  const [sessions, setSessions] = createSignal([
    { id: 1, device: "MacBook Pro, Chrome", place: "Berlin, DE", when: "Active now", current: true },
    { id: 2, device: "iPhone 15, Safari", place: "Berlin, DE", when: "2 hours ago", current: false },
    { id: 3, device: "Windows PC, Firefox", place: "Lisbon, PT", when: "5 days ago", current: false },
  ]);
  const [tfa, setTfa] = createSignal(true);
  return (
    <div style={{ padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", "min-height": "100%", "box-sizing": "border-box", display: "grid", gap: "var(--ds-space-5)", "max-width": "680px", margin: "0 auto" }}>
      <Card title="Password">
        <form style={{ display: "grid", gap: "var(--ds-space-4)" }} onSubmit={(e) => e.preventDefault()}>
          <TextField label="Current password" type="password" autocomplete="current-password" />
          <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--ds-space-4)" }}>
            <TextField label="New password" type="password" autocomplete="new-password" />
            <TextField label="Confirm password" type="password" autocomplete="new-password" />
          </div>
          <div><Button type="submit">Update password</Button></div>
        </form>
      </Card>
      <Card title="Two-factor authentication">
        <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center", gap: "var(--ds-space-4)", "flex-wrap": "wrap" }}>
          <div style={{ display: "grid", gap: "4px" }}>
            <span style={{ color: "var(--ds-text)" }}>Authenticator app <Badge tone={tfa() ? "success" : "neutral"} size="sm">{tfa() ? "Enabled" : "Disabled"}</Badge></span>
            <span style={{ color: "var(--ds-text-muted)", "font-size": "0.875rem" }}>Require a one-time code when signing in.</span>
          </div>
          <Switch label="Enable two-factor authentication" checked={tfa()} onChange={setTfa} />
        </div>
      </Card>
      <Card title="Active sessions">
        <div style={{ display: "grid", gap: "var(--ds-space-3)" }}>
          <For each={sessions()}>{(s, i) => (
            <div style={{ display: "grid", gap: "var(--ds-space-3)" }}>
              {i() > 0 && <Separator />}
              <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center", gap: "var(--ds-space-3)", "flex-wrap": "wrap" }}>
                <div style={{ display: "grid", gap: "2px" }}>
                  <span style={{ color: "var(--ds-text)" }}>{s.device} {s.current && <Badge tone="info" size="sm">This device</Badge>}</span>
                  <span style={{ color: "var(--ds-text-muted)", "font-size": "0.875rem" }}>{s.place} - {s.when}</span>
                </div>
                {!s.current && <Button variant="secondary" size="sm" onClick={() => setSessions((l) => l.filter((x) => x.id !== s.id))}>Sign out</Button>}
              </div>
            </div>
          )}</For>
        </div>
      </Card>
    </div>
  );
}
