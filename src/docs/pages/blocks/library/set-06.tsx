import { For } from "solid-js";
import { Badge, Button, Card, Progress, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Billing plan and invoices", category: "Settings", description: "Current plan with usage meters and an invoice history table.", height: 720 };

const invoices = [
  { id: "INV-1042", date: "Nov 01, 2026", amount: "$49.00", status: "Paid" },
  { id: "INV-1031", date: "Oct 01, 2026", amount: "$49.00", status: "Paid" },
  { id: "INV-1019", date: "Sep 01, 2026", amount: "$49.00", status: "Paid" },
  { id: "INV-1007", date: "Aug 01, 2026", amount: "$49.00", status: "Refunded" },
  { id: "INV-0996", date: "Jul 01, 2026", amount: "$49.00", status: "Failed" },
];
const tone = { Paid: "success", Refunded: "neutral", Failed: "danger" } as const;

export default function Set06() {
  return (
    <div style={{ padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", "min-height": "100%", "box-sizing": "border-box", display: "grid", gap: "var(--ds-space-5)", "max-width": "760px", margin: "0 auto", "align-content": "start" }}>
      <Card title="Current plan">
        <div style={{ display: "grid", gap: "var(--ds-space-4)" }}>
          <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center", gap: "var(--ds-space-3)", "flex-wrap": "wrap" }}>
            <div style={{ display: "grid", gap: "2px" }}>
              <span style={{ color: "var(--ds-text)", "font-size": "1.25rem" }}>Pro <Badge tone="info" size="sm">Monthly</Badge></span>
              <span style={{ color: "var(--ds-text-muted)" }}>$49 per month - renews Dec 01, 2026</span>
            </div>
            <div style={{ display: "flex", gap: "var(--ds-space-2)" }}>
              <Button variant="secondary" size="sm">Change plan</Button>
              <Button variant="ghost" size="sm">Cancel</Button>
            </div>
          </div>
          <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(220px, 1fr))", gap: "var(--ds-space-4)" }}>
            <Progress label="Seats (8 of 10)" value={8} max={10} showValue />
            <Progress label="Storage (82 of 100 GB)" value={82} max={100} tone="danger" showValue />
          </div>
        </div>
      </Card>
      <Card title="Invoices">
        <Table hoverable>
          <TableHead><TableRow>
            <TableHeaderCell>Invoice</TableHeaderCell><TableHeaderCell>Date</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell><TableHeaderCell align="end">Amount</TableHeaderCell>
          </TableRow></TableHead>
          <TableBody>
            <For each={invoices}>{(r) => (
              <TableRow>
                <TableCell style={{ "white-space": "nowrap" }}>{r.id}</TableCell><TableCell style={{ "white-space": "nowrap" }}>{r.date}</TableCell>
                <TableCell><Badge size="sm" tone={tone[r.status as keyof typeof tone]}>{r.status}</Badge></TableCell>
                <TableCell align="end">{r.amount}</TableCell>
              </TableRow>
            )}</For>
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
