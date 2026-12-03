import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { DataTable, type DataTableColumn } from "../../../components/DataTable";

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

const props: PropRow[] = [
  ["columns", "DataTableColumn<T>[]", "-", "Column definitions: id, header, accessor, cell, sortable, align, wrap (let the column's text wrap onto several lines)."],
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
    <PageShell title="DataTable" section="Components" description="Adds sorting, filtering, row selection and pagination on top of Table.">
      <Example align="stretch" padding="sm" code={`<DataTable aria-label="Payments" columns={columns} data={data} />`}>
        <DataTable aria-label="Payments" columns={columns} data={data} />
      </Example>

      <Section title="Usage">
        <Code code={`import { DataTable, type DataTableColumn } from "@neaguio/design-system";

const columns: DataTableColumn<Payment>[] = [
  { id: "email", header: "Email", sortable: true },
  { id: "amount", header: "Amount", sortable: true, align: "end", cell: (r) => \`$\${r.amount}\` },
];

<DataTable aria-label="Payments" columns={columns} data={payments} />`} />
      </Section>

      <Section title="Filter, selection and pagination" description={<>Combine <code>filterable</code>, <code>selectable</code> and <code>pageSize</code>.</>}>
        <Example align="stretch" padding="sm" layout="column" code={`<DataTable
  aria-label="Payments"
  columns={columns}
  data={data}
  getRowId={(r) => r.id}
  selectable
  filterable
  filterPlaceholder="Filter emails..."
  filterColumn="email"
  pageSize={4}
  onSelectionChange={setSel}
/>`}>
          <DataTable aria-label="Payments" columns={columns} data={data} getRowId={(r) => r.id} selectable filterable
            filterPlaceholder="Filter emails..." filterColumn="email" pageSize={4} onSelectionChange={setSel} />
          <p>Selected ids: {sel().join(", ") || "none"}</p>
        </Example>
      </Section>

      <Section title="Rows per page" description={<>Set <code>pageSizeOptions</code> for a footer with a rows-per-page select, the current page and first/previous/next/last buttons.</>}>
        <Example align="stretch" padding="sm" code={`<DataTable
  aria-label="Payments"
  columns={columns}
  data={many}
  getRowId={(r) => r.id}
  selectable
  filterable
  filterColumn="email"
  pageSizeOptions={[5, 10, 20]}
/>`}>
          <DataTable aria-label="Payments" columns={columns} data={many} getRowId={(r) => r.id} selectable filterable
            filterPlaceholder="Filter emails..." filterColumn="email" pageSizeOptions={[5, 10, 20]} />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for tabular data users need to scan, sort, search or act on in bulk.", <>Provide <code>getRowId</code> when data can reorder or change.</>]}
          dont={["Use it for tiny static tables; use Table.", "Load huge datasets client-side; paginate on the server instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Sortable headers are buttons with <code>aria-sort</code> on the column header.</li>
          <li>Checkboxes are labelled "Select all rows" / "Select row"; select-all is indeterminate on partial selection; selected rows set <code>aria-selected</code>.</li>
          <li>The row count and selection summary is an <code>aria-live</code> region; pagination is a labelled nav.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
