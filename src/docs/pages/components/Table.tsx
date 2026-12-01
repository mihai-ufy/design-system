import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import "./Table.css";

const rows = [
  ["INV-1042", "Acme Corp", "Paid", "$1,200.00"],
  ["INV-1043", "Globex", "Draft", "$480.00"],
  ["INV-1044", "Initech", "Failed", "$3,950.00"],
];

const props = [
  ["data", "T[]", "required", "Records to display, one per row."],
  ["columns", "Column<T>[]", "required", "Column definitions: key, header, optional render, align and width."],
  ["caption", "string", "none", "Visible or screen-reader caption naming the table."],
  ["density", '"comfortable" | "dense"', '"comfortable"', "Row padding."],
  ["striped", "boolean", "false", "Alternate row backgrounds."],
  ["sortKey / sortDir", "string / \"asc\" | \"desc\"", "none", "Currently sorted column and direction; sets aria-sort."],
  ["onSort", "(key, dir) => void", "none", "Called when a sortable header is activated."],
  ["empty", "JSX.Element", "none", "Content shown when data is empty."],
];

function Mock(p: { class?: string; caption?: string }) {
  return (
    <div class="tbl__wrap">
      <table class={`tbl__mock ${p.class ?? ""}`}>
        {p.caption && <caption>{p.caption}</caption>}
        <thead><tr><th scope="col">Invoice</th><th scope="col">Customer</th><th scope="col">Status</th><th scope="col" class="tbl__num">Amount</th></tr></thead>
        <tbody>
          <For each={rows}>{(r) => (
            <tr><td>{r[0]}</td><td>{r[1]}</td><td><span class="tbl__pill">{r[2]}</span></td><td class="tbl__num">{r[3]}</td></tr>
          )}</For>
        </tbody>
      </table>
    </div>
  );
}

export default function TablePage() {
  return (
    <PageShell title="Table" section="Components">
      <div class="tbl">
        <div class="tbl__notice">
          <p><strong>Planned, not yet implemented.</strong> There is no Table component in <code>src/components</code> yet. This page describes the intended design. The examples below are static mockups built from plain HTML and <code>--ds-*</code> tokens.</p>
        </div>

        <p>A table shows structured records in rows and columns so people can scan, compare and act on them.</p>

        <h2>Anatomy</h2>
        <Mock caption="Invoices" />
        <ol>
          <li>Caption names the table.</li>
          <li>Header row with column headers (<code>th scope="col"</code>).</li>
          <li>Body rows, one record each.</li>
          <li>Cells. Numbers are right-aligned with tabular figures; status can use Badge.</li>
        </ol>

        <h2>Variants</h2>
        <h3>Dense</h3>
        <Mock class="tbl__mock--dense" />
        <h3>Striped</h3>
        <Mock class="tbl__mock--striped" />

        <h2>Proposed props</h2>
        <div class="tbl__wrap">
          <table class="tbl__props">
            <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
            <tbody>
              <For each={props}>{(p) => (
                <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
              )}</For>
            </tbody>
          </table>
        </div>

        <h2>Proposed usage</h2>
        <pre><code>{`<Table
  caption="Invoices"
  data={invoices()}
  columns={[
    { key: "id", header: "Invoice" },
    { key: "status", header: "Status", render: (r) => <Badge>{r.status}</Badge> },
    { key: "amount", header: "Amount", align: "end" },
  ]}
/>`}</code></pre>

        <h2>Usage</h2>
        <div class="tbl__cols">
          <div class="tbl__col">
            <h3>Do</h3>
            <ul>
              <li>Use for lists of records with several attributes.</li>
              <li>Right-align numbers and keep units consistent.</li>
              <li>Provide an empty state and a loading state.</li>
              <li>Keep row actions in the last column.</li>
            </ul>
          </div>
          <div class="tbl__col">
            <h3>Don't</h3>
            <ul>
              <li>Use for page layout.</li>
              <li>Use for a single attribute per item; use a list.</li>
              <li>Hide essential data in tooltips.</li>
              <li>Rely on color alone to convey status.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>Use native <code>table</code>, <code>thead</code>, <code>tbody</code>, <code>tr</code>, <code>th</code> and <code>td</code> elements.</li>
          <li>Give every table a caption or <code>aria-label</code>.</li>
          <li>Set <code>scope</code> on header cells; use <code>scope="row"</code> for row headers.</li>
          <li>Sortable headers contain a button and set <code>aria-sort</code> on the active column.</li>
          <li>Wide tables scroll inside a focusable container with a label.</li>
          <li>Icon-only row actions need accessible names.</li>
        </ul>
      </div>
    </PageShell>
  );
}
