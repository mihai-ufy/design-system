import { For } from "solid-js";
import { Badge, Button, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Table with badges and row actions", category: "Data", description: "Deployments table with status badges and inline actions.", height: 420 };

const rows = [
  { name: "web-app", env: "Production", status: "Live", tone: "success" as const, time: "2 min ago" },
  { name: "api-gateway", env: "Production", status: "Failed", tone: "danger" as const, time: "1 hour ago" },
  { name: "marketing-site", env: "Preview", status: "Building", tone: "warning" as const, time: "5 hours ago" },
  { name: "docs", env: "Staging", status: "Live", tone: "success" as const, time: "Yesterday" },
  { name: "admin-panel", env: "Preview", status: "Queued", tone: "neutral" as const, time: "2 days ago" },
];

export default function Data02() {
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Table hoverable caption="Recent deployments" aria-label="Deployments" style={{ "white-space": "nowrap" }}>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Project</TableHeaderCell>
            <TableHeaderCell>Environment</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Deployed</TableHeaderCell>
            <TableHeaderCell align="end">Actions</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <For each={rows}>{(r) => (
            <TableRow>
              <TableCell>{r.name}</TableCell>
              <TableCell><Badge tone="outline" size="sm">{r.env}</Badge></TableCell>
              <TableCell><Badge tone={r.tone} size="sm">{r.status}</Badge></TableCell>
              <TableCell>{r.time}</TableCell>
              <TableCell align="end">
                <div style={{ display: "inline-flex", gap: "var(--ds-space-2)" }}>
                  <Button size="sm" variant="secondary" prefix={<Icon name="terminal" size="sm" />}>Logs</Button>
                  <Button size="sm" variant="secondary" prefix={<Icon name="refresh-cw" size="sm" />}>Redeploy</Button>
                </div>
              </TableCell>
            </TableRow>
          )}</For>
        </TableBody>
      </Table>
    </div>
  );
}
