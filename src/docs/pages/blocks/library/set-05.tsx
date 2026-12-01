import { createSignal, For } from "solid-js";
import { AlertDialog, Badge, Button, Card, CodeBlock, Icon, Snippet } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "API keys", category: "Settings", description: "Key list with copyable snippets, usage example and revoke confirmation.", height: 700 };

export default function Set05() {
  const [keys, setKeys] = createSignal([
    { id: "k1", name: "Production", key: "sk_live_8f2a91c4d7e0", created: "Mar 12, 2026", used: "2 minutes ago" },
    { id: "k2", name: "Staging", key: "sk_test_41b9ce02a6f3", created: "Jan 28, 2026", used: "3 days ago" },
    { id: "k3", name: "CI pipeline", key: "sk_live_c03d7a5be918", created: "Nov 02, 2025", used: "Never" },
  ]);
  return (
    <div style={{ padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", "min-height": "100%", "box-sizing": "border-box", display: "grid", "grid-template-columns": "minmax(0, 1fr)", gap: "var(--ds-space-5)", "max-width": "720px", margin: "0 auto", "align-content": "start" }}>
      <Card title="API keys">
        <div style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr)", gap: "var(--ds-space-4)" }}>
          <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center", gap: "var(--ds-space-3)", "flex-wrap": "wrap" }}>
            <span style={{ color: "var(--ds-text-muted)" }}>Keep your keys secret. Revoked keys stop working immediately.</span>
            <Button size="sm" prefix={<Icon name="plus" size="sm" />}>Create key</Button>
          </div>
          <For each={keys()}>{(k) => (
            <div style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr)", gap: "var(--ds-space-2)", padding: "var(--ds-space-3)", border: "1px solid var(--ds-border)", "border-radius": "var(--ds-radius-md)" }}>
              <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center", gap: "var(--ds-space-2)", "flex-wrap": "wrap" }}>
                <span style={{ color: "var(--ds-text)" }}>{k.name} <Badge size="sm" tone={k.key.includes("live") ? "success" : "neutral"}>{k.key.includes("live") ? "Live" : "Test"}</Badge></span>
                <AlertDialog variant="danger" title={`Revoke "${k.name}"?`} description="Any application using this key will immediately lose access. This cannot be undone."
                  actionLabel="Revoke key" cancelLabel="Cancel" onAction={() => setKeys((l) => l.filter((x) => x.id !== k.id))}
                  trigger={<Button variant="danger" size="sm">Revoke</Button>} />
              </div>
              <Snippet text={`${k.key}...`} prompt="" />
              <span style={{ color: "var(--ds-text-muted)", "font-size": "0.8125rem" }}>Created {k.created} - Last used {k.used}</span>
            </div>
          )}</For>
        </div>
      </Card>
      <Card title="Quick start">
        <CodeBlock language="bash" code={'curl https://api.acme.dev/v1/projects \\\n  -H "Authorization: Bearer $ACME_API_KEY"'} />
      </Card>
    </div>
  );
}
