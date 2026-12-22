import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import type { IconName } from "../../icons/types";
import { circleCheck, circleMinus, circleX, loaderCircle } from "../../icons/glyphs";
import { Badge } from "../Badge";
import { Progress } from "../Progress";
import { Collapse } from "../Collapse";
import "./TestResults.css";

export type TestStatus = "passed" | "failed" | "skipped" | "running";

export interface TestCase {
  name: string;
  status: TestStatus;
  /** Duration in ms, shown after the name: whole ms below 1000 (5ms), else seconds with two decimals (1.50s). Default none. */
  duration?: number;
  /** Failure message. With it or a stack the row toggles its details on press (open at first for a failed test). */
  error?: string;
  /** Stack trace or diff shown under the message. */
  stack?: string;
}

export interface TestSuite {
  name: string;
  tests: TestCase[];
}

export interface TestResultsProps {
  /**
   * Suites in order; a suite with a failing test starts open. Malformed entries are dropped instead of crashing the
   * render: a non-array list, a suite without a non-blank name or an array of tests, a test without a non-blank name
   * or a known status, and duplicate test names within a suite (the first wins).
   */
  suites: TestSuite[];
  /** Accessible name (aria-label) of the region. Default "Test results"; a blank name reads as the default. */
  label?: string;
  /**
   * Initial status filter. Default "all"; any other value reads as "all". Only statuses that have tests get a filter
   * button; while the chosen one has none, All is used, and the filter applies again when such tests come back.
   */
  defaultFilter?: TestStatus | "all";
  /** Called with the row's suite and test whenever a test row is pressed. */
  onTestSelect?: (suite: TestSuite, test: TestCase) => void;
  /** Extra class names on the root <section>. */
  class?: string;
}

const LABEL: Record<TestStatus, string> = { passed: "Passed", failed: "Failed", skipped: "Skipped", running: "Running" };
const STATUS_ICON: Record<TestStatus, [IconName, string]> = {
  passed: ["circle-check", circleCheck], failed: ["circle-x", circleX], skipped: ["circle-minus", circleMinus], running: ["loader-circle", loaderCircle],
};
const STATUSES: readonly TestStatus[] = ["passed", "failed", "skipped", "running"];

const isStatus = (v: unknown): v is TestStatus => (STATUSES as readonly unknown[]).includes(v);
/** A string with something in it, as given; anything else (blank, non-string) reads as absent. */
const usableText = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v : undefined);
/** A finite, non-negative duration; anything else (NaN, Infinity, negative, non-number) reads as no duration. */
const usableDuration = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : undefined;

/** The test as given, or undefined when it cannot be shown: a non-object, a blank name or an unknown status. */
function cleanTest(raw: unknown): TestCase | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const t = raw as Partial<TestCase>;
  return usableText(t.name) && isStatus(t.status) ? (raw as TestCase) : undefined;
}

/**
 * The suites a run can show, as the caller's own suite and test objects (so `onTestSelect` reports the objects the
 * caller passed): malformed suites and tests drop out, as do duplicate test names within a suite and empty suites.
 */
function cleanSuites(raw: unknown): { suite: TestSuite; tests: TestCase[] }[] {
  if (!Array.isArray(raw)) return [];
  const out: { suite: TestSuite; tests: TestCase[] }[] = [];
  for (const s of raw) {
    if (!s || typeof s !== "object" || !usableText((s as TestSuite).name) || !Array.isArray((s as TestSuite).tests)) continue;
    const seen = new Set<string>();
    const tests: TestCase[] = [];
    for (const rawTest of (s as TestSuite).tests) {
      const test = cleanTest(rawTest);
      if (!test || seen.has(test.name)) continue;
      seen.add(test.name);
      tests.push(test);
    }
    if (tests.length) out.push({ suite: s as TestSuite, tests });
  }
  return out;
}

/** The worst status in a suite, for its title icon: a failure first, then running work, then a pass, then skips. */
function suiteStatus(tests: TestCase[]): TestStatus {
  if (tests.some((t) => t.status === "failed")) return "failed";
  if (tests.some((t) => t.status === "running")) return "running";
  if (tests.some((t) => t.status === "passed")) return "passed";
  return "skipped";
}

export function formatDuration(ms = 0) {
  const value = usableDuration(ms) ?? 0;
  // Round first: 999.6ms is 1.00s, not "1000ms".
  return Math.round(value) >= 1000 ? `${(value / 1000).toFixed(2)}s` : `${Math.round(value)}ms`;
}

export function TestStatusIcon(props: { status: TestStatus }) {
  // An unknown status has no glyph or label, so it reads as the default rather than crashing the row.
  const status = () => (isStatus(props.status) ? props.status : "passed");
  return (
    <Icon name={STATUS_ICON[status()][0]} fallback={STATUS_ICON[status()][1]} size="sm" label={LABEL[status()]}
      class={`ds-tr__icon ds-tr__icon--${status()}${status() === "running" ? " ds-tr__spin" : ""}`} />
  );
}

export function countStatuses(suites: TestSuite[]) {
  const c = { passed: 0, failed: 0, skipped: 0, running: 0, total: 0, duration: 0 };
  for (const { tests } of cleanSuites(suites)) for (const t of tests) { c[t.status]++; c.total++; c.duration += usableDuration(t.duration) ?? 0; }
  return c;
}

/** Summary header: a badge per status (passed always, the others when non-zero), total and duration, pass-rate bar. */
export function TestSummary(props: { suites: TestSuite[] }) {
  const c = createMemo(() => countStatuses(props.suites));
  const rate = () => (c().total ? Math.round((c().passed / c().total) * 100) : 0);
  return (
    <div class="ds-tr__summary">
      <div class="ds-tr__summary-row">
        <div class="ds-tr__badges">
          <Badge tone="success">{c().passed} passed</Badge>
          <Show when={c().failed}><Badge tone="danger">{c().failed} failed</Badge></Show>
          <Show when={c().skipped}><Badge tone="neutral">{c().skipped} skipped</Badge></Show>
          <Show when={c().running}><Badge tone="info">{c().running} running</Badge></Show>
        </div>
        <span class="ds-tr__meta" dir="auto">{c().total} tests in {formatDuration(c().duration)}</span>
      </div>
      <Progress value={rate()} tone={c().failed ? "danger" : "success"} size="sm" label="Pass rate" />
    </div>
  );
}

/**
 * One test row, an <li>. A test with an error or stack toggles its details on press (a failed test's start open);
 * onSelect is called on every press. A test that cannot be shown (blank name, unknown status) draws nothing.
 */
export function TestRow(props: { test: TestCase; onSelect?: () => void }) {
  const test = createMemo(() => cleanTest(props.test));
  const [open, setOpen] = createSignal(false);
  // A reused row (a filter change landing a different test at its index) starts over with its new test:
  // open only when the new test is a failure.
  createEffect(test, (t) => { setOpen(!!t && t.status === "failed"); });
  const expandable = () => { const t = test(); return !!t && !!(usableText(t.error) || usableText(t.stack)); };
  return (
    <Show when={test()}>{(t) => (
      <li class="ds-tr__test" data-status={t().status}>
        <button type="button" class="ds-tr__row" aria-expanded={expandable() ? (open() ? "true" : "false") : undefined}
          onClick={() => { if (expandable()) setOpen(!open()); if (typeof props.onSelect === "function") props.onSelect(); }}>
          <TestStatusIcon status={t().status} />
          <span class="ds-tr__name">{t().name}</span>
          <Show when={usableDuration(t().duration) !== undefined}>
            <span class="ds-tr__time">{formatDuration(t().duration)}</span>
          </Show>
        </button>
        <Show when={expandable() && open()}>
          <div class="ds-tr__error" role="group" aria-label="Failure details">
            <Show when={usableText(t().error)}><p class="ds-tr__error-msg" dir="auto">{t().error}</p></Show>
            <Show when={usableText(t().stack)}><pre class="ds-tr__stack" dir="ltr">{t().stack}</pre></Show>
          </div>
        </Show>
      </li>
    )}</Show>
  );
}

/** Full test run view with status filter, collapsible suites and failure details. Takes no attributes besides class. */
export function TestResults(props: TestResultsProps): JSX.Element {
  const suites = createMemo(() => cleanSuites(props.suites));
  const [filter, setFilter] = createSignal<TestStatus | "all">(
    props.defaultFilter === "all" || isStatus(props.defaultFilter) ? props.defaultFilter : "all",
  );
  const counts = createMemo(() => countStatuses(suites().map((x) => x.suite)));
  const filters = () => (["all", "passed", "failed", "skipped", "running"] as const).filter(
    (f) => f === "all" || counts()[f] > 0,
  );
  // A filter whose status has disappeared (e.g. the last failure was fixed) falls back to "all" until it comes back.
  const active = () => (filters().includes(filter()) ? filter() : "all");
  const visible = createMemo(() =>
    suites()
      .map((x) => ({ suite: x.suite, tests: x.tests.filter((t) => active() === "all" || t.status === active()) }))
      .filter((x) => x.tests.length > 0),
  );
  // Open state by suite name, so filtering reuses a suite's open state only for that suite, never for whichever
  // suite lands at its index; a suite never pressed starts open only when it shows a failure.
  const [openSuites, setOpenSuites] = createSignal<Record<string, boolean>>({});
  const isOpen = (x: { suite: TestSuite; tests: TestCase[] }) =>
    x.suite.name in openSuites() ? openSuites()[x.suite.name] : x.tests.some((t) => t.status === "failed");
  return (
    <section class={["ds-tr", props.class]} aria-label={usableText(props.label) ?? "Test results"}>
      <TestSummary suites={suites().map((x) => x.suite)} />
      <div class="ds-tr__filters" role="group" aria-label="Filter by status">
        <For each={filters()}>{(f) => (
          <button type="button" class="ds-tr__filter" aria-pressed={active() === f ? "true" : "false"} onClick={() => setFilter(f)}>
            {f === "all" ? "All" : LABEL[f]}
            <span class="ds-tr__count">{f === "all" ? counts().total : counts()[f]}</span>
          </button>
        )}</For>
      </div>
      <div class="ds-tr__suites">
        <For each={visible()} fallback={<p class="ds-tr__empty">No tests match this filter.</p>}>{(x) => (
          <Collapse size="sm" open={isOpen(x)} onOpenChange={(o) => setOpenSuites((prev) => ({ ...prev, [x.suite.name]: o }))} title={
            <span class="ds-tr__suite-title">
              <TestStatusIcon status={suiteStatus(x.tests)} />
              <span>{x.suite.name}</span>
              <Badge size="sm" tone={x.tests.some((t) => t.status === "failed") ? "danger" : "neutral"}>{x.tests.length}</Badge>
            </span>
          }>
            <ul class="ds-tr__list">
              <For each={x.tests}>{(t) => (
                <TestRow test={t} onSelect={() => { if (typeof props.onTestSelect === "function") props.onTestSelect(x.suite, t); }} />
              )}</For>
            </ul>
          </Collapse>
        )}</For>
      </div>
    </section>
  );
}
