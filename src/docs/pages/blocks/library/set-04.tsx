import { createSignal, For } from "solid-js";
import { Avatar, Badge, Button, Card, Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle, Select, TextField } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Team members and roles", category: "Settings", description: "Invite teammates and manage roles with Select and Avatar.", height: 640 };

const roles = [{ value: "owner", label: "Owner" }, { value: "admin", label: "Admin" }, { value: "member", label: "Member" }, { value: "viewer", label: "Viewer" }];

export default function Set04() {
  const [members, setMembers] = createSignal([
    { name: "Maya Okafor", email: "maya@acme.dev", role: "owner" },
    { name: "Liam Chen", email: "liam@acme.dev", role: "admin" },
    { name: "Sofia Alvarez", email: "sofia@acme.dev", role: "member" },
    { name: "Noah Becker", email: "noah@acme.dev", role: "viewer" },
  ]);
  const [email, setEmail] = createSignal("");
  const invite = (e: Event) => {
    e.preventDefault();
    const v = email().trim();
    if (!v) return;
    setMembers((m) => [...m, { name: v.split("@")[0], email: v, role: "member" }]);
    setEmail("");
  };
  return (
    <div style={{ padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Card title="Team members" style={{ "max-width": "720px", margin: "0 auto" }}>
        <div style={{ display: "grid", gap: "var(--ds-space-5)" }}>
          <form onSubmit={invite} style={{ display: "flex", gap: "var(--ds-space-2)", "align-items": "flex-end", "flex-wrap": "wrap" }}>
            <div style={{ flex: "1 1 220px" }}><TextField label="Invite by email" type="email" placeholder="teammate@company.com" value={email()} onInput={(e: any) => setEmail(e.currentTarget.value)} /></div>
            <Button type="submit">Send invite</Button>
          </form>
          <ItemGroup>
            <For each={members()}>{(m) => (
              <>
                <ItemSeparator />
                <Item size="sm">
                  <ItemMedia><Avatar name={m.name} /></ItemMedia>
                  <ItemContent style={{ "flex-basis": "160px" }}>
                    <ItemTitle>{m.name} {m.role === "owner" && <Badge size="sm" tone="info">You</Badge>}</ItemTitle>
                    <ItemDescription style={{ overflow: "hidden", "text-overflow": "ellipsis" }}>{m.email}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <div style={{ width: "140px" }}>
                      <Select size="sm" aria-label={`Role for ${m.name}`} defaultValue={m.role} disabled={m.role === "owner"} options={roles}
                        onChange={(v) => v && setMembers((l) => l.map((x) => (x === m ? { ...x, role: v } : x)))} />
                    </div>
                  </ItemActions>
                </Item>
              </>
            )}</For>
          </ItemGroup>
        </div>
      </Card>
    </div>
  );
}
