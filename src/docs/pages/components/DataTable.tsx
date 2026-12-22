import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { DataTable, type DataTableColumn } from "../../../../packages/core/src/components/DataTable";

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
  ["columns", "DataTableColumn<T>[]", "-", "Column definitions: id (the key into the row), header, accessor (the value sorted, filtered and shown; default row[id]), cell (renders it; sorting and filtering still read the accessor), sortable, align, wrap (let the column's text wrap onto several lines)."],
  ["data", "T[]", "-", "Row objects."],
  ["getRowId", "(row, index) => string", "index in data", "Stable row id used for selection."],
  ["selectable", "boolean", "false", "Adds a checkbox column; the header checkbox selects or clears the rows on the current page."],
  ["selected / defaultSelected", "string[]", "[]", "Selected row ids (controlled / initial)."],
  ["onSelectionChange", "(ids: string[]) => void", "-", "Called with the selected ids when a checkbox changes them."],
  ["filterable", "boolean", "false", "Shows a text filter input: it keeps rows where any column's accessor value contains the text, ignoring case, and goes back to page 1."],
  ["filterPlaceholder", "string", '"Filter..."', "Placeholder and accessible name of the filter (the default name is \"Filter rows\")."],
  ["filterColumn", "string", "-", "Restrict filtering to one column id."],
  ["pageSize", "number", "-", "Rows per page; omit to show all. With pageSizeOptions, the initial size (default: the first option)."],
  ["pageSizeOptions", "number[]", "-", "Rows-per-page choices; switches the footer to TablePagination (select, page status, first/previous/next/last), shown even on a single page."],
  ["onPageSizeChange", "(size: number) => void", "-", "Called when the rows-per-page select changes (with pageSizeOptions)."],
  ["sort / defaultSort", '{ id; direction: "asc" | "desc" } | null', "null", "Sort state (controlled / initial)."],
  ["onSortChange", "(sort) => void", "-", "Called when a header click changes the sort: ascending, descending, then null. Rows without a value sort last either way."],
  ["emptyMessage", "JSX.Element", '"No results."', "Shown when no rows match."],
  ["aria-label", "string", "-", "Accessible name of the table and its scrollable region."],
  ["class", "string", "-", "Extra class names; other div attributes are passed through to the root."],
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

type Payment = { id: string; email: string; amount: number };
const payments: Payment[] = [{ id: "p1", email: "ken99@example.com", amount: 316 }];

const columns: DataTableColumn<Payment>[] = [
  { id: "email", header: "Email", sortable: true },
  { id: "amount", header: "Amount", sortable: true, align: "end", cell: (r) => \`$\${r.amount.toFixed(2)}\` },
];

<DataTable aria-label="Payments" columns={columns} data={payments} getRowId={(r) => r.id} />`} />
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
/>
<p>Selected ids: {sel().join(", ") || "none"}</p>`}>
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
  filterPlaceholder="Filter emails..."
  filterColumn="email"
  pageSizeOptions={[5, 10, 20]}
/>`}>
          <DataTable aria-label="Payments" columns={columns} data={many} getRowId={(r) => r.id} selectable filterable
            filterPlaceholder="Filter emails..." filterColumn="email" pageSizeOptions={[5, 10, 20]} />
        </Example>
      </Section>


      <Section title="Narrow hosts" description="The filter caps at its host and the table scrolls inside its own region, so a long unbreakable address never pushes the table past a narrow host; the row checkboxes keep a 24px hit area.">
        <Example code={`<div style={{ width: "200px" }}>
  <DataTable aria-label="Payments" columns={columns} data={[{ id: "p9", email: "supercalifragilisticexpialidocious@example.com", status: "success", amount: 316 }]} getRowId={(r) => r.id} selectable filterable />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <DataTable aria-label="Payments" columns={columns} data={[{ id: "p9", email: "supercalifragilisticexpialidocious@example.com", status: "success", amount: 316 }]} getRowId={(r) => r.id} selectable filterable />
          </div>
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
          <li>Sortable headers are buttons; their column header has <code>aria-sort</code> (<code>none</code>, <code>ascending</code> or <code>descending</code>).</li>
          <li>Checkboxes are labelled "Select all rows" / "Select row"; select-all covers the rows on the current page and is indeterminate when only some of them are selected; rows set <code>aria-selected</code>.</li>
          <li>The row count and selection summary is an <code>aria-live</code> region; pagination is a labelled nav.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
