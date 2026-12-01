import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeaderCell } from "../../../components/Table";
import { TablePagination } from "../../../components/TablePagination";
import "./Table.css";

const users = Array.from({ length: 57 }, (_, i) => ({
  name: `User ${String(i + 1).padStart(2, "0")}`,
  email: `user${i + 1}@example.com`,
  role: ["Owner", "Admin", "Member", "Member", "Viewer"][i % 5],
}));

const props = [
  ["count", "number", "-", "Total number of rows across all pages."],
  ["page / defaultPage", "number", "1", "Current page, 1-based (controlled / initial)."],
  ["onPageChange", "(page: number) => void", "-", "Called when the page changes."],
  ["pageSize / defaultPageSize", "number", "first option", "Rows per page (controlled / initial)."],
  ["onPageSizeChange", "(size: number) => void", "-", "Called when rows per page changes. The page moves so the first visible row stays on screen."],
  ["pageSizeOptions", "number[]", "[10, 20, 30, 40, 50]", "Choices for the \"Rows per page\" select; [] hides it."],
  ["children", "JSX.Element", '"Showing a–b of n"', "Start-side summary, e.g. a selection count."],
  ["class", "string", "-", "Extra class names."],
];

export default function TablePaginationPage() {
  const [page, setPage] = createSignal(1);
  const [size, setSize] = createSignal(10);
  const rows = () => users.slice((page() - 1) * size(), page() * size());
  return (
    <PageShell title="Table pagination" section="Components">
      <div class="tbl">
        <p>
          TablePagination is the footer for a paged table: a rows-per-page select, "Page X of Y" and first/previous/next/last buttons.
          It only tracks the page and page size, so it works the same for client-side slices and server-side pages.
        </p>

        <h2>With a table</h2>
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
          <TablePagination count={users.length} page={page()} onPageChange={setPage} pageSize={size()} onPageSizeChange={setSize} />
        </div>

        <h2>Custom summary</h2>
        <TablePagination count={120} defaultPageSize={20}>3 of 120 row(s) selected.</TablePagination>

        <h2>Without rows-per-page</h2>
        <TablePagination count={48} defaultPageSize={8} defaultPage={3} pageSizeOptions={[]} />

        <h2>Props</h2>
        <table class="tbl__props">
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <div class="tbl__dd">
          <div><strong class="tbl__do">Do</strong><p>Place it directly below the table and keep the page in state you own, so filters can reset it to 1.</p></div>
          <div><strong class="tbl__dont">Don't</strong><p>Use it for article or search-result paging where page numbers matter; use Pagination.</p></div>
        </div>
        <p>For sorting, filtering and selection built in, use <a href="#/components/data-table">DataTable</a> with <code>pageSizeOptions</code>.</p>

        <h2>Accessibility</h2>
        <ul>
          <li>The buttons sit in a <code>nav</code> labelled "Pagination" and are named "First page", "Previous page", "Next page" and "Last page"; they are disabled at the ends.</li>
          <li>The select has a visible "Rows per page" label.</li>
          <li>The summary is an <code>aria-live</code> region, so changes in the visible range are announced.</li>
          <li>Below 640px wide the first/last buttons are hidden to save room; previous/next remain.</li>
        </ul>
      </div>
    </PageShell>
  );
}
