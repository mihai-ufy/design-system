import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Table, TableHead, TableBody, TableRow, TableCell, TableHeaderCell } from "../../../components/Table";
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

        <h2>Props</h2>
        <table class="tbl__props">
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>
        <p>Parts: <code>TableHead</code>, <code>TableBody</code>, <code>TableRow</code>, <code>TableCell</code>, <code>TableHeaderCell</code>.</p>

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
