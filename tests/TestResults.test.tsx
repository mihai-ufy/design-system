import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { TestResults, countStatuses, formatDuration, type TestSuite } from "../src/components/ai/TestResults";

const suites: TestSuite[] = [
  { name: "math", tests: [{ name: "adds", status: "passed", duration: 5 }, { name: "divides", status: "failed", duration: 1500, error: "boom", stack: "at x" }] },
  { name: "str", tests: [{ name: "trims", status: "skipped" }] },
];
const filterBtn = (c: HTMLElement, t: string) => [...c.querySelectorAll<HTMLButtonElement>(".ds-tr__filter")].find((b) => b.textContent!.startsWith(t))!;

describe("TestResults", () => {
  it("counts and formats", () => {
    expect(countStatuses(suites)).toMatchObject({ passed: 1, failed: 1, skipped: 1, total: 3, duration: 1505 });
    expect(formatDuration(1500)).toBe("1.50s");
    expect(formatDuration(5)).toBe("5ms");
  });
  it("summary shows counts and pass-rate", () => {
    const { container } = mount(() => <TestResults suites={suites} />);
    expect(container.textContent).toContain("1 passed");
    expect(container.textContent).toContain("1 failed");
    expect(container.textContent).toContain("3 tests in 1.50s");
    expect(container.querySelector("[role=progressbar]")!.getAttribute("aria-valuenow")).toBe("33");
  });
  it("failed suite starts open with failure details; passed suite closed", () => {
    const { container } = mount(() => <TestResults suites={suites} />);
    expect(container.querySelector(".ds-tr__error-msg")!.textContent).toBe("boom");
    expect(container.textContent).toContain("divides");
    expect(container.textContent).not.toContain("trims");
  });
  it("filter narrows suites and marks pressed", async () => {
    const { container, user, settle } = mount(() => <TestResults suites={suites} />);
    await user.click(filterBtn(container, "Skipped"));
    await settle();
    expect(filterBtn(container, "Skipped").getAttribute("aria-pressed")).toBe("true");
    expect(filterBtn(container, "All").getAttribute("aria-pressed")).toBe("false");
    expect(container.querySelectorAll(".ds-tr__suite-title").length).toBe(1);
    expect(container.querySelector(".ds-tr__suite-title")!.textContent).toContain("str");
  });
  it("falls back to all when the active filter no longer has tests", async () => {
    const [data, setData] = createSignal(suites);
    const { container, user, settle } = mount(() => <TestResults suites={data()} defaultFilter="failed" />);
    expect(container.textContent).not.toContain("adds");
    setData([{ name: "math", tests: [{ name: "adds", status: "passed" }] }]);
    await settle();
    expect(container.querySelector(".ds-tr__empty")).toBeNull();
    expect(filterBtn(container, "All").getAttribute("aria-pressed")).toBe("true");
  });
  it("row toggles details and reports selection", async () => {
    const onSelect = vi.fn();
    const { container, user, settle } = mount(() => <TestResults suites={suites} onTestSelect={onSelect} />);
    const row = container.querySelector<HTMLButtonElement>(".ds-tr__row[aria-expanded]")!;
    expect(row.getAttribute("aria-expanded")).toBe("true");
    await user.click(row);
    await settle();
    expect(row.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector(".ds-tr__error")).toBeNull();
    expect(onSelect).toHaveBeenCalledWith(suites[0], suites[0].tests[1]);
  });
});
