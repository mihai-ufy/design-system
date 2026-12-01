import { createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Badge } from "../Badge";
import { Progress } from "../Progress";
import { Collapse } from "../Collapse";
import "./TestResults.css";

export type TestStatus = "passed" | "failed" | "skipped" | "running";

export interface TestCase {
  name: string;
  status: TestStatus;
  /** Duration in ms. */
  duration?: number;
  /** Failure message. */
  error?: string;
  /** Stack trace or diff shown under the message. */
  stack?: string;
}

export interface TestSuite {
  name: string;
  tests: TestCase[];
}

export interface TestResultsProps {
  suites: TestSuite[];
  /** Accessible label for the region. */
  label?: string;
  /** Initial status filter. */
  defaultFilter?: TestStatus | "all";
  onTestSelect?: (suite: TestSuite, test: TestCase) => void;
  class?: string;
}

const LABEL: Record<TestStatus, string> = { passed: "Passed", failed: "Failed", skipped: "Skipped", running: "Running" };
const TONE: Record<TestStatus, "success" | "danger" | "neutral" | "info"> = {
  passed: "success", failed: "danger", skipped: "neutral", running: "info",
};

export function formatDuration(ms = 0) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${Math.round(ms)}ms`;
}

export function TestStatusIcon(props: { status: TestStatus }) {
  return (
    <svg class={`ds-tr__icon ds-tr__icon--${props.status}`} viewBox="0 0 16 16" width="16" height="16" fill="none"
      stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label={LABEL[props.status]}>
      <Show when={props.status === "passed"}><circle cx="8" cy="8" r="6.2" /><path d="M5.3 8.2l1.9 1.9 3.5-3.9" /></Show>
      <Show when={props.status === "failed"}><circle cx="8" cy="8" r="6.2" /><path d="M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4" /></Show>
      <Show when={props.status === "skipped"}><circle cx="8" cy="8" r="6.2" /><path d="M5.5 8h5" /></Show>
      <Show when={props.status === "running"}><circle cx="8" cy="8" r="6.2" stroke-dasharray="20 20" class="ds-tr__spin" /></Show>
    </svg>
  );
}

export function countStatuses(suites: TestSuite[]) {
  const c = { passed: 0, failed: 0, skipped: 0, running: 0, total: 0, duration: 0 };
  for (const s of suites) for (const t of s.tests) { c[t.status]++; c.total++; c.duration += t.duration ?? 0; }
  return c;
}

/** Summary header: counts, pass-rate bar, duration. */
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

/** One test row; failed tests with details expand on click. */
export function TestRow(props: { test: TestCase; onSelect?: () => void }) {
  const [open, setOpen] = createSignal(props.test.status === "failed");
  const expandable = () => !!(props.test.error || props.test.stack);
  const head = (
    <>
      <TestStatusIcon status={props.test.status} />
      <span class="ds-tr__name">{props.test.name}</span>
      <Show when={props.test.duration !== undefined}>
        <span class="ds-tr__time">{formatDuration(props.test.duration)}</span>
      </Show>
    </>
  );
  return (
    <li class="ds-tr__test" data-status={props.test.status}>
      <Show when={expandable()} fallback={
        <button type="button" class="ds-tr__row" onClick={() => props.onSelect?.()}>{head}</button>
      }>
        <button type="button" class="ds-tr__row" aria-expanded={open() ? "true" : "false"}
          onClick={() => { setOpen(!open()); props.onSelect?.(); }}>{head}</button>
        <Show when={open()}>
          <div class="ds-tr__error" role="group" aria-label="Failure details">
            <Show when={props.test.error}><p class="ds-tr__error-msg" dir="auto">{props.test.error}</p></Show>
            <Show when={props.test.stack}><pre class="ds-tr__stack" dir="ltr">{props.test.stack}</pre></Show>
          </div>
        </Show>
      </Show>
    </li>
  );
}

/** Full test run view with status filter, collapsible suites and failure details. */
export function TestResults(props: TestResultsProps): JSX.Element {
  const [filter, setFilter] = createSignal<TestStatus | "all">(props.defaultFilter ?? "all");
  const counts = createMemo(() => countStatuses(props.suites));
  const filters = () => (["all", "passed", "failed", "skipped", "running"] as const).filter(
    (f) => f === "all" || counts()[f] > 0,
  );
  // A filter whose status has disappeared (e.g. the last failure was fixed) falls back to "all".
  const active = () => (filters().includes(filter()) ? filter() : "all");
  const visible = createMemo(() =>
    props.suites
      .map((s) => ({ suite: s, tests: s.tests.filter((t) => active() === "all" || t.status === active()) }))
      .filter((x) => x.tests.length > 0),
  );
  return (
    <section class={`ds-tr ${props.class ?? ""}`} aria-label={props.label ?? "Test results"}>
      <TestSummary suites={props.suites} />
      <div class="ds-tr__filters" role="group" aria-label="Filter by status">
        <For each={filters()}>{(f) => (
          <button type="button" class="ds-tr__filter" aria-pressed={active() === f ? "true" : "false"} onClick={() => { setFilter(f); }}>
            {f === "all" ? "All" : LABEL[f]}
            <span class="ds-tr__count">{f === "all" ? counts().total : counts()[f]}</span>
          </button>
        )}</For>
      </div>
      <div class="ds-tr__suites">
        <For each={visible()} fallback={<p class="ds-tr__empty">No tests match this filter.</p>}>{(x) => {
          const failed = () => x.tests.filter((t) => t.status === "failed").length;
          return (
            <Collapse size="sm" defaultOpen={failed() > 0} title={
              <span class="ds-tr__suite-title">
                <TestStatusIcon status={failed() ? "failed" : "passed"} />
                <span>{x.suite.name}</span>
                <Badge size="sm" tone={failed() ? "danger" : "neutral"}>{x.tests.length}</Badge>
              </span>
            }>
              <ul class="ds-tr__list">
                <For each={x.tests}>{(t) => (
                  <TestRow test={t} onSelect={() => props.onTestSelect?.(x.suite, t)} />
                )}</For>
              </ul>
            </Collapse>
          );
        }}</For>
      </div>
    </section>
  );
}
