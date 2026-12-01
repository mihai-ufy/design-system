import { For, createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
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
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });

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

const props: PropRow[] = [
  ["size", '"sm" | "md" | "lg"', '"md"', "Cell padding density."],
  ["striped", "boolean", "false", "Alternate row backgrounds."],
  ["hoverable", "boolean", "false", "Highlight the row under the pointer."],
  ["caption", "JSX.Element", "-", "Visible caption rendered below the table."],
  ["aria-label", "string", '"Scrollable table"', "Accessible name for the scroll region."],
];

const cellProps: PropRow[] = [
  ["align", '"start" | "center" | "end"', '"start"', "Text alignment; use end for numbers."],
];

const tableCode = (attrs = "") => `<Table aria-label="Deployments"${attrs}>
  <TableHead>
    <TableRow>
      <TableHeaderCell>Project</TableHeaderCell>
      <TableHeaderCell>Status</TableHeaderCell>
      <TableHeaderCell>Region</TableHeaderCell>
      <TableHeaderCell align="end">Requests</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableCell>api-gateway</TableCell>
      <TableCell>Ready</TableCell>
      <TableCell>us-east-1</TableCell>
      <TableCell align="end">124</TableCell>
    </TableRow>
    …
  </TableBody>
</Table>`;

const E = { align: "stretch", padding: "sm" } as const;

export default function TablePage() {
  return (
    <PageShell title="Table" section="Components" description="Presents structured data in rows and columns, wrapping native table elements so semantics stay intact.">
      <Example {...E} code={tableCode()}>
        <Demo />
      </Example>

      <Section title="Usage">
        <Code code={`import { Table, TableHead, TableBody, TableRow, TableCell, TableHeaderCell } from "design-system";

<Table aria-label="Deployments">
  <TableHead>
    <TableRow><TableHeaderCell>Project</TableHeaderCell></TableRow>
  </TableHead>
  <TableBody>
    <TableRow><TableCell>api-gateway</TableCell></TableRow>
  </TableBody>
</Table>`} />
      </Section>

      <Section title="Sizes" description="Pick the padding density that matches the surrounding UI.">
        <Example {...E} layout="column" code={`<Table size="sm">…</Table>
<Table size="md">…</Table>
<Table size="lg">…</Table>`}>
          <Demo size="sm" />
          <Demo size="md" />
          <Demo size="lg" />
        </Example>
      </Section>

      <Section title="Striped" description="Alternate row backgrounds to help scanning wide rows.">
        <Example {...E} code={`<Table striped>…</Table>`}>
          <Demo striped />
        </Example>
      </Section>

      <Section title="Hoverable" description="Highlight the row under the pointer.">
        <Example {...E} code={`<Table hoverable>…</Table>`}>
          <Demo hoverable />
        </Example>
      </Section>

      <Section title="With caption">
        <Example {...E} code={`<Table caption="Deployments in the last 24 hours">…</Table>`}>
          <Demo caption="Deployments in the last 24 hours" />
        </Example>
      </Section>

      <Section title="With footer" description="Use TableFooter for totals and summaries.">
        <Example {...E} code={`<Table aria-label="Invoices" caption="A list of your recent invoices.">
  <TableHead>…</TableHead>
  <TableBody>…</TableBody>
  <TableFooter>
    <TableRow>
      <TableCell colspan={3}>Total</TableCell>
      <TableCell align="end">$1,200.00</TableCell>
    </TableRow>
  </TableFooter>
</Table>`}>
          <FooterDemo />
        </Example>
      </Section>

      <Section title="With pagination" description={<>Pair Table with <a href="#/components/table-pagination">TablePagination</a> and slice the rows yourself, or fetch a page from the server. For sorting, filtering and selection as well, use <a href="#/components/data-table">DataTable</a>.</>}>
        <Example {...E} code={`const [page, setPage] = createSignal(1);
const [size, setSize] = createSignal(5);
const rows = () => items.slice((page() - 1) * size(), page() * size());

<Table aria-label="Deployments">…</Table>
<TablePagination count={items.length} page={page()} onPageChange={setPage}
  pageSize={size()} onPageSizeChange={setSize} pageSizeOptions={[5, 10, 20]} />`}>
          <PaginatedDemo />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Right-align numeric columns and keep headers short."]}
          dont={["Use tables for page layout, or cram long prose into cells."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Header cells render <code>th</code> with <code>scope="col"</code>; use <code>TableHeaderCell</code> for headers only.</li>
          <li>The wrapper is a focusable region so keyboard users can scroll wide tables; give it an <code>aria-label</code>.</li>
          <li>Provide a caption or label so screen readers announce what the table contains.</li>
        </ul>
      </Section>

      <Section title="API reference" description={<>Parts: <code>TableHead</code>, <code>TableBody</code>, <code>TableFooter</code>, <code>TableRow</code>, <code>TableCell</code>, <code>TableHeaderCell</code>.</>}>
        <SubSection title="Table" description="Also accepts every native table attribute.">
          <PropsTable rows={props} />
        </SubSection>
        <SubSection title="TableCell, TableHeaderCell" description="Also accept every native td / th attribute.">
          <PropsTable rows={cellProps} />
        </SubSection>
      </Section>
    </PageShell>
  );
}
