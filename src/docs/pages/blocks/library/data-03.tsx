import { For } from "solid-js";
import { Avatar, Badge, Menu, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Users table with actions menu", category: "Data", description: "Team members with avatar, role, status and a per-row menu.", height: 460 };

const users = [
  { name: "Maya Chen", email: "maya@acme.dev", role: "Owner", active: true },
  { name: "Luis Ortega", email: "luis@acme.dev", role: "Admin", active: true },
  { name: "Priya Nair", email: "priya@acme.dev", role: "Editor", active: true },
  { name: "Tom Becker", email: "tom@acme.dev", role: "Viewer", active: false },
  { name: "Aiko Tanaka", email: "aiko@acme.dev", role: "Editor", active: true },
];

const dots = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="8" r="1.4" /><circle cx="8" cy="8" r="1.4" /><circle cx="13" cy="8" r="1.4" /></svg>
);

export default function Data03() {
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Table hoverable aria-label="Team members" style={{ "white-space": "nowrap" }}>
        <TableHead>
          <TableRow>
            <TableHeaderCell>User</TableHeaderCell>
            <TableHeaderCell>Role</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell align="end"><span style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Actions</span></TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <For each={users}>{(u) => (
            <TableRow>
              <TableCell>
                <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-3)" }}>
                  <Avatar name={u.name} size="sm" />
                  <div style={{ display: "grid" }}>
                    <span style={{ color: "var(--ds-text)" }}>{u.name}</span>
                    <span style={{ color: "var(--ds-text-muted)", "font-size": "0.8125rem" }}>{u.email}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell>{u.role}</TableCell>
              <TableCell><Badge tone={u.active ? "success" : "neutral"} size="sm">{u.active ? "Active" : "Suspended"}</Badge></TableCell>
              <TableCell align="end">
                <Menu placement="bottom-end" aria-label={`Actions for ${u.name}`} trigger={dots()} items={[
                  { label: "Edit profile" }, { label: "Change role" }, { label: "Copy email" },
                  { type: "separator" }, { label: "Remove user", danger: true },
                ]} />
              </TableCell>
            </TableRow>
          )}</For>
        </TableBody>
      </Table>
    </div>
  );
}
