import { describe, it, expect } from "vitest";
import { mount, settle } from "./helpers";
import { RelativeTimeCard, formatRelative } from "../src/components/RelativeTimeCard";

const NOW = new Date("2024-06-15T12:00:00Z");
const ago = (s: number) => new Date(+NOW - s * 1000);

describe("formatRelative", () => {
  it.each([
    [-30, "30 seconds ago"],
    [-60, "1 minute ago"],
    [-3 * 3600, "3 hours ago"],
    [-86400, "yesterday"],
    [-2 * 86400, "2 days ago"],
    [-604800, "last week"],
    [-2592000, "last month"],
    [-31536000, "last year"],
    [-3 * 31536000, "3 years ago"],
    [3 * 3600, "in 3 hours"],
    [90, "in 2 minutes"],
    [0, "now"],
  ])("%i s -> %s", (s, out) => {
    expect(formatRelative(new Date(+NOW + s * 1000), NOW, "en")).toBe(out);
  });
  it("accepts numeric now", () => {
    expect(formatRelative(ago(7200), +NOW, "en")).toBe("2 hours ago");
  });
  it("respects locale", () => {
    expect(formatRelative(ago(7200), NOW, "de")).toBe("vor 2 Stunden");
  });
  it("unit boundary: 59 s stays in seconds", () => {
    expect(formatRelative(ago(59), NOW, "en")).toBe("59 seconds ago");
  });
});

describe("RelativeTimeCard", () => {
  it("renders a time element with datetime and relative text", () => {
    const { container } = mount(() => <RelativeTimeCard date={ago(3 * 3600)} now={NOW} locale="en" />);
    const t = container.querySelector("time")!;
    expect(t.textContent).toBe("3 hours ago");
    expect(t.getAttribute("datetime")).toBe(ago(3 * 3600).toISOString());
    expect(t.className).toContain("ds-reltime");
    expect(t.getAttribute("tabindex")).toBe("0");
  });
  it("accepts string and number dates", () => {
    const iso = ago(86400 * 2).toISOString();
    const a = mount(() => <RelativeTimeCard date={iso} now={NOW} locale="en" />);
    expect(a.container.querySelector("time")!.textContent).toBe("2 days ago");
    const b = mount(() => <RelativeTimeCard date={+ago(60)} now={NOW} locale="en" />);
    expect(b.container.querySelector("time")!.textContent).toBe("1 minute ago");
  });
  it("merges custom class and passes through attributes", () => {
    const { container } = mount(() => <RelativeTimeCard date={ago(60)} now={NOW} class="mine" id="t1" />);
    const t = container.querySelector("time")!;
    expect(t.className).toContain("ds-reltime");
    expect(t.className).toContain("mine");
    expect(t.id).toBe("t1");
  });
  it("shows absolute date in tooltip on focus", async () => {
    const date = ago(3 * 3600);
    const { user } = mount(() => <RelativeTimeCard date={date} now={NOW} locale="en" />);
    await user.tab(); await new Promise((r) => setTimeout(r, 20)); await settle();
    const tip = document.querySelector('[role="tooltip"]')!;
    expect(tip.textContent).toBe(date.toLocaleString("en", { dateStyle: "full", timeStyle: "short" }));
    // locale text keeps its own direction inside an RTL page ("3 hours ago", not "hours ago 3")
    expect(tip.querySelector('[dir="auto"]')).not.toBeNull();
    expect(document.querySelector("time")!.getAttribute("dir")).toBe("auto");
  });
  it("is keyboard focusable", async () => {
    const { container, user } = mount(() => <RelativeTimeCard date={ago(60)} now={NOW} />);
    await user.tab();
    expect(document.activeElement).toBe(container.querySelector("time"));
  });
  it("defaults now to current time", () => {
    const { container } = mount(() => <RelativeTimeCard date={new Date(Date.now() - 2 * 3600 * 1000)} locale="en" />);
    expect(container.querySelector("time")!.textContent).toBe("2 hours ago");
  });
  it("does not leak own props (date/locale/now) onto the element", () => {
    const { container } = mount(() => <RelativeTimeCard date={ago(60)} now={NOW} locale="en" />);
    const t = container.querySelector("time")!;
    for (const a of ["date", "locale", "now"]) expect(t.hasAttribute(a)).toBe(false);
    expect(t.className.trim()).toBe("ds-reltime");
    expect(t.className).not.toContain("undefined");
  });
});
