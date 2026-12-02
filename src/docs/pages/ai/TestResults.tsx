import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { TestResults, type TestSuite } from "../../../components/ai/TestResults";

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

const props: PropRow[] = [
  ["suites", "TestSuite[]", "-", "Suites with their tests: { name, tests: { name, status, duration?, error?, stack? }[] }."],
  ["label", "string", '"Test results"', "Accessible name for the region."],
  ["defaultFilter", '"all" | TestStatus', '"all"', "Initial status filter."],
  ["onTestSelect", "(suite, test) => void", "-", "Called when a test row is activated."],
  ["class", "string", "-", "Extra class names."],
];

export default function TestResultsPage() {
  return (
    <PageShell
      title="Test Results"
      section="AI Elements"
      description="Summarizes a test run: pass rate, counts, a status filter, collapsible suites, and expandable failure details."
    >
      <Example align="stretch" padding="sm" code={`<TestResults suites={suites} />`}>
        <TestResults suites={suites} />
      </Example>

      <Section title="Usage">
        <Code code={`import { TestResults } from "@mihai-ufy/design-system";

<TestResults
  suites={[{ name: "auth/session.test.ts", tests: [{ name: "creates a session", status: "passed", duration: 42 }, …] }]}
/>`} />
      </Section>

      <Section title="Failures only" description={<>Start with a filter applied using <code>defaultFilter</code>.</>}>
        <Example align="stretch" padding="sm" code={`<TestResults suites={suites} defaultFilter="failed" label="Failed tests" />`}>
          <TestResults suites={suites} defaultFilter="failed" label="Failed tests" />
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            "Show it after an agent runs tests, so failures are visible without reading raw logs.",
            <>Include <code>error</code> and <code>stack</code> for failed tests; they expand in place.</>,
          ]}
          dont={["Use it for live log streaming; use Terminal instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Rendered as a labelled region; status icons carry text labels, not colour alone.</li>
          <li>Filters are toggle buttons using <code>aria-pressed</code>; failure rows use <code>aria-expanded</code>.</li>
          <li>Everything is reachable with Tab, and Enter or Space toggles suites and rows.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
