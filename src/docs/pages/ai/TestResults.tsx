import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { TestResults, type TestSuite } from "../../../components/ai/TestResults";
import "./TestResults.css";

const suites: TestSuite[] = [
  { name: "auth/session.test.ts", tests: [
    { name: "creates a session for valid credentials", status: "passed", duration: 42 },
    { name: "rejects an expired token", status: "passed", duration: 18 },
    { name: "refreshes the token before expiry", status: "failed", duration: 230,
      error: "AssertionError: expected 'stale' to equal 'fresh'",
      stack: "  at refresh (src/auth/session.ts:58:11)\n  at Object.<anonymous> (auth/session.test.ts:41:20)" },
  ] },
  { name: "billing/invoice.test.ts", tests: [
    { name: "totals line items with tax", status: "passed", duration: 9 },
    { name: "applies a percentage discount", status: "passed", duration: 12 },
    { name: "handles multi-currency rounding", status: "skipped" },
    { name: "rounds half to even", status: "failed", duration: 15,
      error: "Expected: 10.12\nReceived: 10.13", stack: "  at round (src/billing/money.ts:22:5)" },
  ] },
  { name: "ui/button.test.tsx", tests: [
    { name: "renders its label", status: "passed", duration: 31 },
    { name: "fires onClick once", status: "passed", duration: 27 },
    { name: "is keyboard focusable", status: "passed", duration: 14 },
  ] },
];

const props = [
  ["suites", "TestSuite[]", "-", "Suites with their tests: { name, tests: { name, status, duration?, error?, stack? }[] }."],
  ["label", "string", '"Test results"', "Accessible name for the region."],
  ["defaultFilter", '"all" | TestStatus', '"all"', "Initial status filter."],
  ["onTestSelect", "(suite, test) => void", "-", "Called when a test row is activated."],
  ["class", "string", "-", "Extra class names."],
];

export default function TestResultsPage() {
  return (
    <PageShell title="Test Results" section="AI Elements">
      <div class="trp">
        <p>Test Results summarizes a test run: pass rate, counts, a status filter, collapsible suites, and expandable failure details.</p>
        <h2>Example</h2>
        <TestResults suites={suites} />

        <h2>Failures only</h2>
        <TestResults suites={suites} defaultFilter="failed" label="Failed tests" />

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do show it after an agent runs tests, so failures are visible without reading raw logs.</li>
          <li>Do include <code>error</code> and <code>stack</code> for failed tests; they expand in place.</li>
          <li>Don't use it for live log streaming; use Terminal instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Rendered as a labelled region; status icons carry text labels, not colour alone.</li>
          <li>Filters are toggle buttons using <code>aria-pressed</code>; failure rows use <code>aria-expanded</code>.</li>
          <li>Everything is reachable with Tab, and Enter or Space toggles suites and rows.</li>
        </ul>
      </div>
    </PageShell>
  );
}
