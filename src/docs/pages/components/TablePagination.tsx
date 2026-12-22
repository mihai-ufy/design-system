import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeaderCell } from "../../../../packages/core/src/components/Table";
import { TablePagination } from "../../../../packages/core/src/components/TablePagination";
import "./Table.css";

const users = Array.from({ length: 57 }, (_, i) => ({
  name: `User ${String(i + 1).padStart(2, "0")}`,
  email: `user${i + 1}@example.com`,
  role: ["Owner", "Admin", "Member", "Member", "Viewer"][i % 5],
}));

const props: PropRow[] = [
  ["count", "number", "required", "Total number of rows across all pages. Fractions round down; a non-finite or negative count reads as 0 rows."],
  ["page", "number", "-", "Current page, 1-based (controlled). Shown clamped to 1…page count; fractions round down, infinities clamp to the ends, NaN to the first page."],
  ["defaultPage", "number", "1", "Initial page when uncontrolled."],
  ["onPageChange", "(page: number) => void", "-", "Called with the new page when a button or a page-size change moves it, also when controlled."],
  ["pageSize", "number", "-", "Rows per page (controlled). Only a whole number of 1 or more counts; anything else reads as the first `pageSizeOptions` entry, or 10."],
  ["defaultPageSize", "number", "pageSizeOptions[0] ?? 10", "Initial rows per page when uncontrolled."],
  ["onPageSizeChange", "(size: number) => void", "-", "Called when rows per page changes. The page moves so the first visible row stays on screen."],
  ["pageSizeOptions", "number[]", "[10, 20, 30, 40, 50]", "Choices for the \"Rows per page\" select, shown sorted with the current size added if missing. Only whole sizes of 1 or more are kept; a non-array reads as the default, and an array with no usable size (including []) hides it."],
  ["children", "JSX.Element", '"Showing a–b of n"', "Start-side summary, e.g. a selection count."],
  ["class", "string", "-", "Extra class names; other div attributes are passed through."],
];

export default function TablePaginationPage() {
  const [page, setPage] = createSignal(1);
  const [size, setSize] = createSignal(5);
  const rows = () => users.slice((page() - 1) * size(), page() * size());
  return (
    <PageShell title="Table pagination" section="Components" description="The footer for a paged table: rows per page, current page and first/previous/next/last buttons.">
      <Example align="stretch" padding="sm" code={`const [page, setPage] = createSignal(1);
const [size, setSize] = createSignal(5);
const rows = () => users.slice((page() - 1) * size(), page() * size());

<Table aria-label="Users" size="sm">…</Table>
<TablePagination count={users.length} page={page()} onPageChange={setPage}
  pageSize={size()} onPageSizeChange={setSize} pageSizeOptions={[5, 10, 20]} />`}>
        <div class="tbl__stack">
          <Table aria-label="Users" size="sm">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Email</TableHeaderCell>
                <TableHeaderCell>Role</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <For each={rows()}>{(u) => (
                <TableRow>
                  <TableCell>{u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{u.role}</TableCell>
                </TableRow>
              )}</For>
            </TableBody>
          </Table>
          <TablePagination count={users.length} page={page()} onPageChange={setPage} pageSize={size()} onPageSizeChange={setSize} pageSizeOptions={[5, 10, 20]} />
        </div>
      </Example>

      <Section title="Usage" description="It only tracks the page and page size, so it works the same for client-side slices and server-side pages.">
        <Code code={`import { TablePagination } from "@neaguio/design-system";

<TablePagination count={120} defaultPageSize={20} />`} />
      </Section>

      <Section title="Custom summary" description="Children replace the default start-side summary.">
        <Example align="stretch" code={`<TablePagination count={120} defaultPageSize={20}>
  3 of 120 row(s) selected.
</TablePagination>`}>
          <TablePagination count={120} defaultPageSize={20}>3 of 120 row(s) selected.</TablePagination>
        </Example>
      </Section>

      <Section title="Without rows-per-page" description={<>Pass an empty <code>pageSizeOptions</code> to hide the select.</>}>
        <Example align="stretch" code={`<TablePagination count={48} defaultPageSize={8} defaultPage={3} pageSizeOptions={[]} />`}>
          <TablePagination count={48} defaultPageSize={8} defaultPage={3} pageSizeOptions={[]} />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="In a 160px host the rows-per-page pair shrinks to the host, the summary breaks instead of pushing past it, and the first/last buttons give way (keyed off the host, not the viewport).">
        <Example code={`<div style={{ width: "160px" }}>
  <TablePagination count={57} defaultPageSize={10} pageSizeOptions={[5, 10, 20]}>
    very-long-unbreakable-selection-summary-token-1234567890
  </TablePagination>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}>
            <TablePagination count={57} defaultPageSize={10} pageSizeOptions={[5, 10, 20]}>
              very-long-unbreakable-selection-summary-token-1234567890
            </TablePagination>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines" description={<>For sorting, filtering and selection built in, use <a href="#/components/data-table">DataTable</a> with <code>pageSizeOptions</code>.</>}>
        <DoDont
          do={["Place it directly below the table and keep the page in state you own, so filters can reset it to 1."]}
          dont={["Use it for article or search-result paging where page numbers matter; use Pagination."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The buttons sit in a <code>nav</code> labelled "Pagination" and are named "First page", "Previous page", "Next page" and "Last page". At the ends they are <code>aria-disabled</code> rather than disabled, so a button that runs out under focus (Last page) keeps it.</li>
          <li>The select has a visible "Rows per page" label.</li>
          <li>The summary is an <code>aria-live</code> region, so changes to it (by default, the visible range) are announced.</li>
          <li>At 640px wide or narrower the first/last buttons are hidden to save room; previous/next remain.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
