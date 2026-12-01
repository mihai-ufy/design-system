import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { DataTable, type DataTableColumn } from "../../../components/DataTable";
import "./DataTable.css";

type Payment = { id: string; email: string; status: string; amount: number };
const data: Payment[] = [
  { id: "p1", email: "ken99@example.com", status: "success", amount: 316 },
  { id: "p2", email: "abe45@example.com", status: "success", amount: 242 },
  { id: "p3", email: "monserrat44@example.com", status: "processing", amount: 837 },
  { id: "p4", email: "silas22@example.com", status: "failed", amount: 874 },
  { id: "p5", email: "carmella@example.com", status: "failed", amount: 721 },
  { id: "p6", email: "jose@example.com", status: "success", amount: 129 },
  { id: "p7", email: "lena@example.com", status: "processing", amount: 560 },
];
const columns: DataTableColumn<Payment>[] = [
  { id: "email", header: "Email", sortable: true },
  { id: "status", header: "Status", sortable: true },
  { id: "amount", header: "Amount", sortable: true, align: "end", cell: (r) => `$${r.amount.toFixed(2)}` },
];

const statuses = ["success", "processing", "failed", "success", "pending"];
const many: Payment[] = Array.from({ length: 42 }, (_, i) => ({
  id: `m${i + 1}`, email: `user${String(i + 1).padStart(2, "0")}@example.com`, status: statuses[i % statuses.length], amount: ((i * 173) % 900) + 20,
}));

const props = [
  ["columns", "DataTableColumn<T>[]", "-", "Column definitions: id, header, accessor, cell, sortable, align."],
  ["data", "T[]", "-", "Row objects."],
  ["getRowId", "(row, index) => string", "index", "Stable row id used for selection."],
  ["selectable", "boolean", "false", "Adds a checkbox column with select-all."],
  ["selected / defaultSelected", "string[]", "[]", "Selected row ids (controlled / initial)."],
  ["onSelectionChange", "(ids: string[]) => void", "-", "Called when selection changes."],
  ["filterable", "boolean", "false", "Shows a text filter input."],
  ["filterPlaceholder", "string", '"Filter..."', "Placeholder and accessible name of the filter."],
  ["filterColumn", "string", "-", "Restrict filtering to one column id."],
  ["pageSize", "number", "-", "Rows per page; omit to show all."],
  ["pageSizeOptions", "number[]", "-", "Rows-per-page choices; switches the footer to TablePagination (select, page status, first/previous/next/last)."],
  ["onPageSizeChange", "(size: number) => void", "-", "Called when rows per page changes."],
  ["sort / defaultSort", '{ id; direction: "asc" | "desc" } | null', "null", "Sort state (controlled / initial)."],
  ["onSortChange", "(sort) => void", "-", "Called when sorting changes."],
  ["emptyMessage", "JSX.Element", '"No results."', "Shown when no rows match."],
  ["aria-label", "string", "-", "Accessible name of the table."],
  ["class", "string", "-", "Extra class names."],
];

export default function DataTablePage() {
  const [sel, setSel] = createSignal<string[]>([]);
  return (
    <PageShell title="DataTable" section="Components">
      <div class="dt">
        <p>DataTable adds sorting, filtering, row selection and pagination on top of Table.</p>

        <h2>Basic with sorting</h2>
        <div class="dt__box"><DataTable aria-label="Payments" columns={columns} data={data} /></div>

        <h2>Filter, selection and pagination</h2>
        <div class="dt__box">
          <DataTable aria-label="Payments" columns={columns} data={data} getRowId={(r) => r.id} selectable filterable
            filterPlaceholder="Filter emails..." filterColumn="email" pageSize={4} onSelectionChange={setSel} />
          <p>Selected ids: {sel().join(", ") || "none"}</p>
        </div>

        <h2>Rows per page</h2>
        <p>Set <code>pageSizeOptions</code> for a footer with a rows-per-page select, the current page and first/previous/next/last buttons.</p>
        <div class="dt__box">
          <DataTable aria-label="Payments" columns={columns} data={many} getRowId={(r) => r.id} selectable filterable
            filterPlaceholder="Filter emails..." filterColumn="email" pageSizeOptions={[5, 10, 20]} />
        </div>

        <h2>Props</h2>
        <table class="dt__props">
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use it for tabular data users need to scan, sort, search or act on in bulk.</li>
          <li>Do provide <code>getRowId</code> when data can reorder or change.</li>
          <li>Don't use it for tiny static tables; use Table.</li>
          <li>Don't load huge datasets client-side; paginate on the server instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Sortable headers are buttons with <code>aria-sort</code> on the column header.</li>
          <li>Checkboxes are labelled "Select all rows" / "Select row"; select-all is indeterminate on partial selection; selected rows set <code>aria-selected</code>.</li>
          <li>The row count and selection summary is an <code>aria-live</code> region; pagination is a labelled nav.</li>
        </ul>
      </div>
    </PageShell>
  );
}
