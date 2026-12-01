import { Badge, DataTable } from "../../../../index";
import type { DataTableColumn } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Sortable data table with search", category: "Data", description: "DataTable with filter, sortable columns, selection and pagination.", height: 600 };

type Order = { id: string; customer: string; status: "Paid" | "Pending" | "Failed"; amount: number; date: string };
const data: Order[] = [
  ["INV-1001", "Olivia Martin", "Paid", 250, "2026-11-02"], ["INV-1002", "Jackson Lee", "Pending", 120, "2026-11-04"],
  ["INV-1003", "Isabella Nguyen", "Paid", 540, "2026-11-05"], ["INV-1004", "William Kim", "Failed", 89, "2026-11-06"],
  ["INV-1005", "Sofia Davis", "Paid", 310, "2026-11-08"], ["INV-1006", "Noah Patel", "Pending", 760, "2026-11-09"],
  ["INV-1007", "Emma Wilson", "Paid", 45, "2026-11-11"], ["INV-1008", "Liam Brown", "Paid", 920, "2026-11-12"],
  ["INV-1009", "Ava Garcia", "Failed", 180, "2026-11-14"], ["INV-1010", "Lucas Silva", "Pending", 66, "2026-11-15"],
].map(([id, customer, status, amount, date]) => ({ id, customer, status, amount, date }) as Order);

const tone = { Paid: "success", Pending: "warning", Failed: "danger" } as const;
const columns: DataTableColumn<Order>[] = [
  { id: "id", header: "Invoice", sortable: true },
  { id: "customer", header: "Customer", sortable: true, cell: (r) => <span style={{ "white-space": "nowrap" }}>{r.customer}</span> },
  { id: "status", header: "Status", sortable: true, cell: (r) => <Badge tone={tone[r.status]} size="sm">{r.status}</Badge> },
  { id: "date", header: "Date", sortable: true, cell: (r) => <span style={{ "white-space": "nowrap" }}>{r.date}</span> },
  { id: "amount", header: "Amount", sortable: true, align: "end", cell: (r) => `$${r.amount.toFixed(2)}` },
];

export default function Data01() {
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <div style={{ background: "var(--ds-surface)", border: "1px solid var(--ds-border)", "border-radius": "var(--ds-radius-lg)", padding: "var(--ds-space-4)" }}>
        <DataTable columns={columns} data={data} getRowId={(r) => r.id} selectable filterable filterPlaceholder="Search invoices..."
          pageSizeOptions={[5, 10]} defaultSort={{ id: "date", direction: "desc" }} aria-label="Invoices" />
      </div>
    </div>
  );
}
