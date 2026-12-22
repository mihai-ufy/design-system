import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { TestResults, type TestSuite } from "../../../../packages/core/src/components/ai/TestResults";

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
  ["suites", "TestSuite[]", "-", "Required. Suites in order, each { name, tests }; a test is { name, status, duration?, error?, stack? } with status \"passed\", \"failed\", \"skipped\" or \"running\" and duration in ms (shown as 5ms or 1.50s). Malformed entries (a non-array list, a blank name, an unknown status, a non-finite or negative duration, duplicate test names) are dropped instead of crashing. A suite with a failing test starts open, the others closed."],
  ["label", "string", '"Test results"', "Accessible name (aria-label) of the region. A blank name reads as the default."],
  ["defaultFilter", '"all" | TestStatus', '"all"', "Initial status filter; any other value reads as \"all\". Only statuses that have tests get a filter button; while the chosen one has none, All is used, and the filter applies again when such tests come back."],
  ["onTestSelect", "(suite, test) => void", "-", "Called with the row's suite and test whenever a test row is pressed."],
  ["class", "string", "-", "Extra class names on the root <section>. TestResults takes no other attributes."],
  ["TestSummary: suites", "TestSuite[]", "-", "The summary on its own: a badge per status (passed always, the others when non-zero), \"N tests in\" the summed durations, and a Pass rate bar (danger tone when a test failed)."],
  ["TestRow: test", "TestCase", "-", "One test as an <li> (put it in a <ul>). A test with error or stack toggles its details on press; a failed test's are open at first."],
  ["TestRow: onSelect", "() => void", "-", "Called whenever the row is pressed."],
];

export default function TestResultsPage() {
  return (
    <PageShell
      title="Test Results"
      section="AI Elements"
      description="Summarizes a test run: pass rate, counts, a status filter, collapsible suites, and expandable failure details."
    >
      <Example align="stretch" padding="sm" code={`const suites: TestSuite[] = [
  { name: "auth/session.test.ts", tests: [
    { name: "creates a session for valid credentials", status: "passed", duration: 42 },
    { name: "rejects an expired token", status: "passed", duration: 18 },
    { name: "refreshes the token before expiry", status: "failed", duration: 230,
      error: "AssertionError: expected 'stale' to equal 'fresh'",
      stack: "  at refresh (src/auth/session.ts:58:11)\\n  at Object.<anonymous> (auth/session.test.ts:41:20)" },
  ] },
  { name: "billing/invoice.test.ts", tests: [
    { name: "totals line items with tax", status: "passed", duration: 9 },
    { name: "applies a percentage discount", status: "passed", duration: 12 },
    { name: "handles multi-currency rounding", status: "skipped" },
    { name: "rounds half to even", status: "failed", duration: 15,
      error: "Expected: 10.12\\nReceived: 10.13", stack: "  at round (src/billing/money.ts:22:5)" },
  ] },
  { name: "ui/button.test.tsx", tests: [
    { name: "renders its label", status: "passed", duration: 31 },
    { name: "fires onClick once", status: "passed", duration: 27 },
    { name: "is keyboard focusable", status: "passed", duration: 14 },
  ] },
];

<TestResults suites={suites} />`}>
        <TestResults suites={suites} />
      </Example>

      <Section title="Usage">
        <Code code={`import { TestResults } from "@neaguio/design-system";

<TestResults
  suites={[{ name: "auth/session.test.ts", tests: [
    { name: "creates a session", status: "passed", duration: 42 },
    { name: "refreshes the token", status: "failed", duration: 230, error: "expected 'stale' to equal 'fresh'" },
  ] }]}
/>`} />
      </Section>

      <Section title="Failures only" description={<>Start with a filter applied using <code>defaultFilter</code>.</>}>
        <Example align="stretch" padding="sm" code={`// suites: the TestSuite[] of the first example
<TestResults suites={suites} defaultFilter="failed" label="Failed tests" />`}>
          <TestResults suites={suites} defaultFilter="failed" label="Failed tests" />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="Long suite, test, error and stack strings break inside the card, so a 200px host keeps the suite title, the chevron and the failure details inside.">
        <Example padding="sm" code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <TestResults suites={[{ name: "integration/authentication/session-lifecycle-regression.test.ts", tests: [
    { name: "refreshes-an-expired-access-token-without-signing-the-user-out", status: "failed", duration: 230,
      error: "AssertionError: expected-0000000000000000000000000000000001 to equal fresh",
      stack: "  at refresh (src/auth/session.ts:58:11)\n  at Object.<anonymous> (integration/authentication/session-lifecycle-regression.test.ts:41:20)" },
    { name: "creates a session for valid credentials", status: "passed", duration: 42 },
  ] }]} />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <TestResults suites={[{ name: "integration/authentication/session-lifecycle-regression.test.ts", tests: [
              { name: "refreshes-an-expired-access-token-without-signing-the-user-out", status: "failed", duration: 230,
                error: "AssertionError: expected-0000000000000000000000000000000001 to equal fresh",
                stack: "  at refresh (src/auth/session.ts:58:11)\n  at Object.<anonymous> (integration/authentication/session-lifecycle-regression.test.ts:41:20)" },
              { name: "creates a session for valid credentials", status: "passed", duration: 42 },
            ] }]} />
          </div>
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
          <li>Rendered as a <code>&lt;section&gt;</code> named by <code>label</code> (a region); every status icon is labelled (Passed, Failed, Skipped, Running), so status is not shown by colour alone. The pass rate is a progress bar named "Pass rate".</li>
          <li>Filters are toggle buttons using <code>aria-pressed</code>, in a group named "Filter by status"; rows with an error or stack use <code>aria-expanded</code>, and their details are a group named "Failure details".</li>
          <li>Filters, suites and rows are buttons: reachable with Tab, and Enter or Space presses them.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
