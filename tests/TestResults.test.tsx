import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { TestResults, countStatuses, type TestSuite } from "../src/components/ai/TestResults";

const suites: TestSuite[] = [
  { name: "math", tests: [
    { name: "adds", status: "passed", duration: 4.6 },
    { name: "divides", status: "failed", duration: 1500, error: "boom", stack: "at x" },
    { name: "parses", status: "passed", duration: 1000 },
    { name: "rounds", status: "running" },
  ] },
  { name: "str", tests: [{ name: "trims", status: "passed", duration: 12 }, { name: "pads", status: "skipped", error: "needs ICU" }] },
];
const filterBtns = (c: HTMLElement) => [...c.querySelectorAll<HTMLButtonElement>(".ds-tr__filter")];
const filterBtn = (c: HTMLElement, t: string) => filterBtns(c).find((b) => b.textContent!.startsWith(t))!;
/** Texts of the pressed filters; every other filter must say aria-pressed="false". */
const pressed = (c: HTMLElement) => {
  const on = filterBtns(c).filter((b) => b.getAttribute("aria-pressed") === "true");
  for (const b of filterBtns(c)) if (!on.includes(b)) expect(b.getAttribute("aria-pressed")).toBe("false");
  return on.map((b) => b.textContent);
};
const suiteTitles = (c: HTMLElement) => [...c.querySelectorAll(".ds-tr__suite-title")].map((t) => t.textContent);
const rowNames = (c: HTMLElement) => [...c.querySelectorAll(".ds-tr__name")].map((n) => n.textContent);

describe("TestResults", () => {
  it.each([
    { what: "a run with failures", data: suites, label: undefined, name: "Test results",
      counts: { passed: 3, failed: 1, skipped: 1, running: 1, total: 6, duration: 2516.6 },
      badges: [["3 passed", "success"], ["1 failed", "danger"], ["1 skipped", "neutral"], ["1 running", "info"]],
      meta: "6 tests in 2.52s", rate: "50", tone: "danger", filters: ["All6", "Passed3", "Failed1", "Skipped1", "Running1"],
      // [title, icon label, badge tone, open]: only a suite with a failure starts open.
      suites: [["math4", "Failed", "danger", "true"], ["str2", "Passed", "neutral", "false"]], empty: null },
    { what: "a passing run", data: [{ name: "ui", tests: [{ name: "renders", status: "passed", duration: 200 }, { name: "animates", status: "skipped" }] }] as TestSuite[],
      label: "CI run", name: "CI run",
      counts: { passed: 1, failed: 0, skipped: 1, running: 0, total: 2, duration: 200 },
      badges: [["1 passed", "success"], ["1 skipped", "neutral"]],
      meta: "2 tests in 200ms", rate: "50", tone: "success", filters: ["All2", "Passed1", "Skipped1"],
      suites: [["ui2", "Passed", "neutral", "false"]], empty: null },
    { what: "no tests", data: [] as TestSuite[], label: undefined, name: "Test results",
      counts: { passed: 0, failed: 0, skipped: 0, running: 0, total: 0, duration: 0 },
      badges: [["0 passed", "success"]], meta: "0 tests in 0ms", rate: "0", tone: "success", filters: ["All0"],
      suites: [], empty: "No tests match this filter." },
  ])("summarises $what: count badges, total and duration, pass rate, a filter per status present, suites", ({ data, label, name, counts, badges, meta, rate, tone, filters, suites: expected, empty }) => {
    expect(countStatuses(data)).toEqual(counts);
    const { container } = mount(() => <TestResults suites={data} label={label} class="x" />);
    const root = container.firstElementChild!;
    expect([root.tagName, root.getAttribute("class"), root.getAttribute("aria-label")]).toEqual(["SECTION", "ds-tr x", name]);
    expect([...container.querySelectorAll(".ds-tr__badges > .ds-badge")].map((b) => [b.textContent, b.getAttribute("class")]))
      .toEqual(badges.map(([text, t]) => [text, `ds-badge ds-badge--${t} ds-badge--md`]));
    expect(container.querySelector(".ds-tr__meta")!.textContent).toBe(meta);
    const bar = container.querySelector("[role=progressbar]")!;
    expect([bar.getAttribute("aria-label"), bar.getAttribute("aria-valuenow")]).toEqual(["Pass rate", rate]);
    expect(container.querySelector(".ds-progress")!.getAttribute("class")).toBe(`ds-progress ds-progress--sm ds-progress--${tone}`);
    expect(container.querySelector(".ds-tr__filters")!.getAttribute("aria-label")).toBe("Filter by status");
    expect(filterBtns(container).map((b) => b.textContent)).toEqual(filters);
    expect(pressed(container)).toEqual([filters[0]]);
    expect([...container.querySelectorAll(".ds-collapse")].map((s) => [
      s.querySelector(".ds-tr__suite-title")!.textContent,
      s.querySelector(".ds-tr__suite-title [role=img]")!.getAttribute("aria-label"),
      s.querySelector(".ds-tr__suite-title .ds-badge")!.getAttribute("class")!.replace(/^ds-badge ds-badge--(\w+) ds-badge--sm$/, "$1"),
      s.querySelector(".ds-collapse__trigger")!.getAttribute("aria-expanded"),
    ])).toEqual(expected);
    expect(container.querySelector(".ds-tr__empty")?.textContent ?? null).toBe(empty);
  });

  it("filters by status from defaultFilter and presses; a filter whose tests are gone falls back to All until they return", async () => {
    const [data, setData] = createSignal(suites);
    const { container, user, settle } = mount(() => <TestResults suites={data()} defaultFilter="failed" />);
    expect(pressed(container)).toEqual(["Failed1"]);
    // Suite badges count the tests shown; a suite opens only if a failure is shown.
    expect(suiteTitles(container)).toEqual(["math1"]);
    expect(rowNames(container)).toEqual(["divides"]);
    for (const [filter, titles, names] of [
      ["Skipped", ["str1"], []],
      ["Running", ["math1"], []],
      ["Passed", ["math2", "str1"], []],
      ["All", ["math4", "str2"], ["adds", "divides", "parses", "rounds"]],
      ["Failed", ["math1"], ["divides"]],
    ] as [string, string[], string[]][]) {
      await user.click(filterBtn(container, filter));
      await settle();
      expect(pressed(container)).toEqual([filterBtn(container, filter).textContent]);
      expect(suiteTitles(container)).toEqual(titles);
      expect(rowNames(container)).toEqual(names);
    }
    setData([{ name: "math", tests: [{ name: "adds", status: "passed" }] }]);
    await settle();
    expect(filterBtns(container).map((b) => b.textContent)).toEqual(["All1", "Passed1"]);
    expect(pressed(container)).toEqual(["All1"]);
    expect(suiteTitles(container)).toEqual(["math1"]);
    expect(container.querySelector(".ds-tr__empty")).toBeNull();
    setData(suites);
    await settle();
    expect(pressed(container)).toEqual(["Failed1"]);
    expect(rowNames(container)).toEqual(["divides"]);
  });

  it.each([true, false])("rows show a labelled status icon, name and duration; a press toggles details when there are any and reports the test (callback: %s)", async (withCallback) => {
    const onSelect = withCallback ? vi.fn() : undefined;
    const { container, user, settle } = mount(() => <TestResults suites={suites} onTestSelect={onSelect} />);
    const li = (name: string) => [...container.querySelectorAll(".ds-tr__test")].find((x) => x.querySelector(".ds-tr__name")!.textContent === name)!;
    const row = (name: string) => li(name).querySelector<HTMLButtonElement>(".ds-tr__row")!;
    const details = (name: string) => {
      const d = li(name).querySelector(".ds-tr__error");
      if (!d) return null;
      const msg = d.querySelector(".ds-tr__error-msg"), stack = d.querySelector(".ds-tr__stack");
      return [d.getAttribute("role"), d.getAttribute("aria-label"), msg && [msg.textContent, msg.getAttribute("dir")], stack && [stack.textContent, stack.getAttribute("dir")]];
    };
    const picked = () => onSelect?.mock.calls.map(([s, t]) => [suites.indexOf(s), s.tests.indexOf(t)]);
    // Duration is rounded below a second, in seconds from 1000ms; a running test has none and spins.
    expect([...container.querySelectorAll(".ds-tr__test")].map((x) => {
      const icon = x.querySelector(".ds-tr__row [role=img]")!;
      return [x.getAttribute("data-status"), x.querySelector(".ds-tr__row")!.textContent, icon.getAttribute("aria-label"), icon.classList.contains("ds-tr__spin"), x.querySelector(".ds-tr__row")!.getAttribute("aria-expanded")];
    })).toEqual([
      ["passed", "adds5ms", "Passed", false, null],
      ["failed", "divides1.50s", "Failed", false, "true"],
      ["passed", "parses1.00s", "Passed", false, null],
      ["running", "rounds", "Running", true, null],
    ]);
    expect(details("divides")).toEqual(["group", "Failure details", ["boom", "auto"], ["at x", "ltr"]]);
    await user.click(row("divides"));
    await settle();
    expect([row("divides").getAttribute("aria-expanded"), details("divides")]).toEqual(["false", null]);
    await user.click(row("divides"));
    await settle();
    expect([row("divides").getAttribute("aria-expanded"), details("divides")]).toEqual(["true", ["group", "Failure details", ["boom", "auto"], ["at x", "ltr"]]]);
    await user.click(row("adds"));
    await settle();
    expect([row("adds").getAttribute("aria-expanded"), details("adds")]).toEqual([null, null]);
    // Details of a test that didn't fail start closed.
    await user.click(container.querySelectorAll<HTMLButtonElement>(".ds-collapse__trigger")[1]);
    await settle();
    expect([row("pads").getAttribute("aria-expanded"), details("pads")]).toEqual(["false", null]);
    await user.click(row("pads"));
    await settle();
    expect([row("pads").getAttribute("aria-expanded"), details("pads")]).toEqual(["true", ["group", "Failure details", ["needs ICU", "auto"], null]]);
    if (withCallback) expect(picked()).toEqual([[0, 1], [0, 1], [0, 0], [1, 1]]);
  });
});
