import { Badge, Button, Card, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Order history", category: "Commerce", description: "Past orders table with status badges and actions.", height: 480 };

type Tone = "success" | "info" | "warning" | "danger" | "neutral";
const orders: { id: string; date: string; items: number; total: string; status: string; tone: Tone }[] = [
  { id: "#10482", date: "Nov 28, 2026", items: 3, total: "$263.52", status: "Processing", tone: "info" },
  { id: "#10451", date: "Nov 19, 2026", items: 1, total: "$96.00", status: "Shipped", tone: "warning" },
  { id: "#10397", date: "Nov 02, 2026", items: 2, total: "$182.00", status: "Delivered", tone: "success" },
  { id: "#10350", date: "Oct 21, 2026", items: 4, total: "$310.40", status: "Delivered", tone: "success" },
  { id: "#10311", date: "Oct 09, 2026", items: 1, total: "$54.00", status: "Cancelled", tone: "danger" },
];

export default function Shop05() {
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Card title="Order history" style={{ "max-width": "820px", margin: "0 auto", overflow: "auto" }}>
        <Table hoverable aria-label="Orders" style={{ "white-space": "nowrap" }}>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Order</TableHeaderCell>
              <TableHeaderCell>Date</TableHeaderCell>
              <TableHeaderCell align="end">Items</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell align="end">Total</TableHeaderCell>
              <TableHeaderCell style={{ position: "relative" }}><span style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden" }}>Actions</span></TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((o) => (
              <TableRow>
                <TableCell><strong>{o.id}</strong></TableCell>
                <TableCell>{o.date}</TableCell>
                <TableCell align="end">{o.items}</TableCell>
                <TableCell><Badge tone={o.tone}>{o.status}</Badge></TableCell>
                <TableCell align="end">{o.total}</TableCell>
                <TableCell align="end"><Button size="sm" variant="ghost">View</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
