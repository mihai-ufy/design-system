import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Table, TableHead, TableBody, TableFooter, TableRow, TableCell, TableHeaderCell } from "../../../components/Table";
import { TablePagination } from "../../../components/TablePagination";
import type { TableProps } from "../../../components/Table";
import "./Table.css";

const rows = [
  ["api-gateway", "Ready", "us-east-1", "124"],
  ["web-app", "Building", "eu-west-1", "86"],
  ["docs-site", "Ready", "ap-south-1", "41"],
  ["worker", "Error", "us-west-2", "9"],
];

function Demo(props: Partial<TableProps>) {
  return (
    <Table aria-label="Deployments" {...props}>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Project</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell>Region</TableHeaderCell>
          <TableHeaderCell align="end">Requests</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <For each={rows}>{(r) => (
          <TableRow>
            <TableCell>{r[0]}</TableCell>
            <TableCell>{r[1]}</TableCell>
            <TableCell>{r[2]}</TableCell>
            <TableCell align="end">{r[3]}</TableCell>
          </TableRow>
        )}</For>
      </TableBody>
    </Table>
  );
}

const invoices = [
  ["INV001", "Paid", "Credit card", 250],
  ["INV002", "Pending", "PayPal", 150],
  ["INV003", "Unpaid", "Bank transfer", 350],
  ["INV004", "Paid", "Credit card", 450],
] as const;
const usd = (n: number) => `$${n.toFixed(2)}`;

function FooterDemo() {
  return (
    <Table aria-label="Invoices" caption="A list of your recent invoices.">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Invoice</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell>Method</TableHeaderCell>
          <TableHeaderCell align="end">Amount</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <For each={invoices}>{(r) => (
          <TableRow>
            <TableCell>{r[0]}</TableCell>
            <TableCell>{r[1]}</TableCell>
            <TableCell>{r[2]}</TableCell>
            <TableCell align="end">{usd(r[3])}</TableCell>
          </TableRow>
        )}</For>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colspan={3}>Total</TableCell>
          <TableCell align="end">{usd(invoices.reduce((a, r) => a + r[3], 0))}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

const services = ["api-gateway", "web-app", "docs-site", "worker", "auth", "billing", "search", "cdn-edge", "mailer", "scheduler",
  "analytics", "image-proxy", "webhooks", "queue", "cache", "metrics", "logs", "payments", "notifications", "storage",
  "graphql", "admin", "cron", "export", "import"];
const regions = ["us-east-1", "eu-west-1", "ap-south-1", "us-west-2"];
const states = ["Ready", "Building", "Ready", "Error", "Ready"];
const deployments = services.map((name, i) => ({ name, status: states[i % states.length], region: regions[i % regions.length], requests: ((i * 37) % 200) + 5 }));

function PaginatedDemo() {
  const [page, setPage] = createSignal(1);
  const [size, setSize] = createSignal(5);
  const rows = () => deployments.slice((page() - 1) * size(), page() * size());
  return (
    <div class="tbl__stack">
      <Table aria-label="Deployments">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Project</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Region</TableHeaderCell>
            <TableHeaderCell align="end">Requests</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <For each={rows()}>{(r) => (
            <TableRow>
              <TableCell>{r.name}</TableCell>
              <TableCell>{r.status}</TableCell>
              <TableCell>{r.region}</TableCell>
              <TableCell align="end">{r.requests}</TableCell>
            </TableRow>
          )}</For>
        </TableBody>
      </Table>
      <TablePagination count={deployments.length} page={page()} onPageChange={setPage}
        pageSize={size()} onPageSizeChange={setSize} pageSizeOptions={[5, 10, 20]} />
    </div>
  );
}

const props = [
  ["size", '"sm" | "md" | "lg"', '"md"', "Cell padding density."],
  ["striped", "boolean", "false", "Alternate row backgrounds."],
  ["hoverable", "boolean", "false", "Highlight the row under the pointer."],
  ["caption", "JSX.Element", "-", "Visible caption rendered below the table."],
  ["aria-label", "string", '"Scrollable table"', "Accessible name for the scroll region."],
  ["TableCell / TableHeaderCell align", '"start" | "center" | "end"', '"start"', "Text alignment; use end for numbers."],
];

export default function TablePage() {
  return (
    <PageShell title="Table" section="Components">
      <div class="tbl">
        <p>Tables present structured data in rows and columns. The components wrap native table elements so semantics stay intact.</p>

        <h2>Default</h2>
        <Demo />

        <h2>Sizes</h2>
        <div class="tbl__stack">
          <Demo size="sm" />
          <Demo size="md" />
          <Demo size="lg" />
        </div>

        <h2>Striped</h2>
        <Demo striped />

        <h2>Hoverable</h2>
        <Demo hoverable />

        <h2>With caption</h2>
        <Demo caption="Deployments in the last 24 hours" />

        <h2>With footer</h2>
        <FooterDemo />

        <h2>With pagination</h2>
        <p>Pair Table with <a href="#/components/table-pagination">TablePagination</a> and slice the rows yourself (or fetch a page from the server). For sorting, filtering and selection as well, use <a href="#/components/data-table">DataTable</a>.</p>
        <PaginatedDemo />

        <h2>Props</h2>
        <table class="tbl__props">
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>
        <p>Parts: <code>TableHead</code>, <code>TableBody</code>, <code>TableFooter</code>, <code>TableRow</code>, <code>TableCell</code>, <code>TableHeaderCell</code>.</p>

        <h2>Usage</h2>
        <div class="tbl__dd">
          <div><strong class="tbl__do">Do</strong><p>Right-align numeric columns and keep headers short.</p></div>
          <div><strong class="tbl__dont">Don't</strong><p>Use tables for page layout, or cram long prose into cells.</p></div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>Header cells render <code>th</code> with <code>scope="col"</code>; use <code>TableHeaderCell</code> for headers only.</li>
          <li>The wrapper is a focusable region so keyboard users can scroll wide tables; give it an <code>aria-label</code>.</li>
          <li>Provide a caption or label so screen readers announce what the table contains.</li>
        </ul>
      </div>
    </PageShell>
  );
}
