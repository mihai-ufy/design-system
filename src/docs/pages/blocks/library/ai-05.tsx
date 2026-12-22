import { Terminal } from "../../../../../packages/core/src/components/ai/Terminal";
import { TestResults, type TestSuite } from "../../../../../packages/core/src/components/ai/TestResults";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Terminal and test results", category: "AI", description: "Command output with ANSI colors beside a filterable test run.", height: 640 };

const output = [
  "\u001b[1m$ npm test\u001b[0m",
  "\u001b[36m> vitest run\u001b[0m",
  "",
  " \u001b[32m✓\u001b[0m src/auth/session.test.ts \u001b[2m(4 tests) 38ms\u001b[0m",
  " \u001b[32m✓\u001b[0m src/auth/refresh.test.ts \u001b[2m(3 tests) 21ms\u001b[0m",
  " \u001b[31m✗\u001b[0m src/routes/token.test.ts \u001b[2m(3 tests | 1 failed)\u001b[0m",
  "",
  "\u001b[31mFAIL\u001b[0m  rejects an expired refresh token",
  "\u001b[33mwarning\u001b[0m  1 test skipped",
  "",
  "Tests  \u001b[31m1 failed\u001b[0m | \u001b[32m8 passed\u001b[0m | 1 skipped",
].join("\n");

const suites: TestSuite[] = [
  { name: "auth/session", tests: [
    { name: "creates a session", status: "passed", duration: 12 },
    { name: "expires after ttl", status: "passed", duration: 18 },
  ] },
  { name: "routes/token", tests: [
    { name: "issues a new token pair", status: "passed", duration: 9 },
    { name: "rejects an expired refresh token", status: "failed", duration: 14, error: "Expected status 401, received 200", stack: "at token.test.ts:42:18\nat runTest (vitest/runner.js:118:5)" },
    { name: "rate limits repeated refreshes", status: "skipped" },
  ] },
];

export default function Ai05() {
  return (
    <div style={{ display: "grid", gap: "var(--ds-space-4)", padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", "max-width": "820px", margin: "0 auto", "box-sizing": "border-box" }}>
      <Terminal title="Terminal" command="npm test" output={output} maxHeight={220} />
      <TestResults suites={suites} label="Test results" />
    </div>
  );
}
