import { For, createSignal, omit } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { Table, TableHead, TableBody, TableFooter, TableRow, TableCell, TableHeaderCell } from "../../../../packages/core/src/components/Table";
import { TablePagination } from "../../../../packages/core/src/components/TablePagination";
import type { TableProps } from "../../../../packages/core/src/components/Table";
import "./Table.css";

type Deployment = { name: string; status: string; region: string; requests: number };

const sample: Deployment[] = [
  { name: "api-gateway", status: "Ready", region: "us-east-1", requests: 124 },
  { name: "web-app", status: "Building", region: "eu-west-1", requests: 86 },
  { name: "docs-site", status: "Ready", region: "ap-south-1", requests: 41 },
  { name: "worker", status: "Error", region: "us-west-2", requests: 9 },
];

function Demo(props: Partial<TableProps> & { items?: Deployment[] }) {
  const rest = omit(props, "items");
  return (
    <Table aria-label="Deployments" {...rest}>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Project</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell>Region</TableHeaderCell>
          <TableHeaderCell align="end">Requests</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <For each={props.items ?? sample}>{(r) => (
          <TableRow>
            <TableCell>{r.name}</TableCell>
            <TableCell>{r.status}</TableCell>
            <TableCell>{r.region}</TableCell>
            <TableCell align="end">{r.requests}</TableCell>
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
const deployments: Deployment[] = services.map((name, i) => ({ name, status: states[i % states.length], region: regions[i % regions.length], requests: ((i * 37) % 200) + 5 }));

function PaginatedDemo() {
  const [page, setPage] = createSignal(1);
  const [size, setSize] = createSignal(5);
  const rows = () => deployments.slice((page() - 1) * size(), page() * size());
  return (
    <div class="tbl__stack">
      <Demo items={rows()} />
      <TablePagination count={deployments.length} page={page()} onPageChange={setPage}
        pageSize={size()} onPageSizeChange={setSize} pageSizeOptions={[5, 10, 20]} />
    </div>
  );
}

const props: PropRow[] = [
  ["size", '"sm" | "md" | "lg"', '"md"', "Cell padding density. Any other value reads as \"md\"."],
  ["striped", "boolean", "false", "Alternate row backgrounds. Only a real boolean turns it on."],
  ["hoverable", "boolean", "false", "Highlight the row under the pointer. Only a real boolean turns it on."],
  ["caption", "JSX.Element", "-", "Visible caption below the table. It names the table only when there is no aria-label, and never the scroll region."],
  ["wrap", "boolean", "false", "Let text in every cell wrap onto several lines, between words; by default cells stay on one line and the table scrolls sideways. Only a real boolean turns it on."],
  ["fullWidth", "boolean", "true", "Fill the container's width; false sizes the table to its content, up to the container's width."],
  ["plainHeaders", "boolean", "false", "Header cells show their text as written, at the cells' text size, instead of small uppercase labels. Only a real boolean turns it on."],
  ["aria-label", "string", '"Scrollable table"', "Accessible name of the scroll region; also set on the table (the default only names the region). A blank value reads as the default."],
  ["class", "string", "-", "Extra class names on the table, not the scroll region."],
];

const cellProps: PropRow[] = [
  ["align", '"start" | "center" | "end"', '"start"', "Text alignment; use end for numbers. Any other value reads as \"start\"."],
  ["wrap", "boolean", "false", "Let this cell's text wrap onto several lines. Only a real boolean turns it on."],
  ["scope", '"col" | "row" | "colgroup" | "rowgroup"', '"col"', 'TableHeaderCell only: pass "row" for a header at the start of a body row. Any other value reads as "col".'],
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
        <Code code={`import { Table, TableHead, TableBody, TableRow, TableCell, TableHeaderCell } from "@neaguio/design-system";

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
        <Example {...E} layout="column" code={`<Table aria-label="Deployments" size="sm">…</Table>
<Table aria-label="Deployments" size="md">…</Table>
<Table aria-label="Deployments" size="lg">…</Table>`}>
          <Demo size="sm" />
          <Demo size="md" />
          <Demo size="lg" />
        </Example>
      </Section>

      <Section title="Striped" description="Alternate row backgrounds to help scanning wide rows.">
        <Example {...E} code={`<Table aria-label="Deployments" striped>…</Table>`}>
          <Demo striped />
        </Example>
      </Section>

      <Section title="Hoverable" description="Highlight the row under the pointer.">
        <Example {...E} code={`<Table aria-label="Deployments" hoverable>…</Table>`}>
          <Demo hoverable />
        </Example>
      </Section>

      <Section title="Wrapping text" description={<>Cells stay on one line, and a wide table scrolls sideways. Set <code>wrap</code> on the table, or on one <code>TableCell</code> or <code>TableHeaderCell</code>, for longer text such as notes or descriptions. Text wraps between words; a word too long for its column makes the table scroll sideways.</>}>
        <Example {...E} code={`<Table aria-label="Incidents">
  <TableHead>
    <TableRow><TableHeaderCell>Service</TableHeaderCell><TableHeaderCell>Summary</TableHeaderCell></TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableCell>api-gateway</TableCell>
      <TableCell wrap>Requests to eu-west-1 timed out for twelve minutes after a configuration change; rolled back.</TableCell>
    </TableRow>
    …
  </TableBody>
</Table>`}>
          <Table aria-label="Incidents">
            <TableHead><TableRow><TableHeaderCell>Service</TableHeaderCell><TableHeaderCell>Summary</TableHeaderCell></TableRow></TableHead>
            <TableBody>
              <TableRow><TableCell>api-gateway</TableCell><TableCell wrap>Requests to eu-west-1 timed out for twelve minutes after a configuration change; rolled back.</TableCell></TableRow>
              <TableRow><TableCell>worker</TableCell><TableCell wrap>Queue backlog grew during the nightly import and drained within the hour.</TableCell></TableRow>
            </TableBody>
          </Table>
        </Example>
      </Section>

      <Section title="Inside text" description={<>For a short table in running text, such as Markdown in a chat message: <code>fullWidth={"{false}"}</code> sizes the table to its content, <code>plainHeaders</code> keeps header text as written (<code>file.ts</code>, not <code>FILE.TS</code>) and <code>wrap</code> lets long cells wrap.</>}>
        <Example padding="sm" code={`<Table aria-label="Compiler options" wrap fullWidth={false} plainHeaders>
  <TableHead>
    <TableRow>
      <TableHeaderCell>Option</TableHeaderCell>
      <TableHeaderCell>tsconfig.json</TableHeaderCell>
      <TableHeaderCell>tsconfig.build.json</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow><TableCell>noEmit</TableCell><TableCell>true</TableCell><TableCell>false</TableCell></TableRow>
    …
  </TableBody>
</Table>`}>
          <div class="tbl__prose">
            <p>The two configs differ in two options:</p>
            <Table aria-label="Compiler options" wrap fullWidth={false} plainHeaders>
              <TableHead>
                <TableRow><TableHeaderCell>Option</TableHeaderCell><TableHeaderCell>tsconfig.json</TableHeaderCell><TableHeaderCell>tsconfig.build.json</TableHeaderCell></TableRow>
              </TableHead>
              <TableBody>
                <TableRow><TableCell>noEmit</TableCell><TableCell>true</TableCell><TableCell>false</TableCell></TableRow>
                <TableRow><TableCell>declaration</TableCell><TableCell>false</TableCell><TableCell>true</TableCell></TableRow>
              </TableBody>
            </Table>
          </div>
        </Example>
      </Section>

      <Section title="Narrow hosts" description="The scroll region caps at its host: a table wider than a 160px host scrolls inside the region, never past the host or the page.">
        <Example code={`<div style={{ width: "160px", "max-width": "100%" }}>
  <Table aria-label="Deployments">…</Table>
</div>`}>
          <div style={{ width: "160px", "max-width": "100%" }}><Demo /></div>
        </Example>
      </Section>

      <Section title="With caption">
        <Example {...E} code={`<Table aria-label="Deployments" caption="Deployments in the last 24 hours">…</Table>`}>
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

<Table aria-label="Deployments">
  <TableHead>…</TableHead>
  <TableBody>
    <For each={rows()}>{(r) => <TableRow>…</TableRow>}</For>
  </TableBody>
</Table>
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
          <li>Header cells render <code>th</code> with <code>scope="col"</code> (pass <code>scope="row"</code> for a row header); use <code>TableHeaderCell</code> for headers only.</li>
          <li>The wrapper is a focusable region so keyboard users can scroll wide tables. Give the table an <code>aria-label</code>: it names the region and the table. Without one the region is called "Scrollable table", even with a caption.</li>
          <li>A caption names the table when there is no <code>aria-label</code>; use it, the label or both so screen readers announce what the table contains.</li>
        </ul>
      </Section>

      <Section title="API reference" description={<>Parts: <code>TableHead</code> (<code>thead</code>), <code>TableBody</code> (<code>tbody</code>), <code>TableFooter</code> (<code>tfoot</code>), <code>TableRow</code> (<code>tr</code>), <code>TableCell</code> (<code>td</code>), <code>TableHeaderCell</code> (<code>th</code>). Each takes <code>class</code> and its element's native attributes.</>}>
        <SubSection title="Table" description="Also accepts every native table attribute, set on the table; the scroll region around it takes only aria-label.">
          <PropsTable rows={props} />
        </SubSection>
        <SubSection title="TableCell, TableHeaderCell" description="Also accept every native td / th attribute.">
          <PropsTable rows={cellProps} />
        </SubSection>
      </Section>
    </PageShell>
  );
}
