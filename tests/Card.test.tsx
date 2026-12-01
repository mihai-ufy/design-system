import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Card } from "../src/components/Card";

const root = (c: HTMLElement) => c.querySelector("section")!;

describe("Card", () => {
  it("defaults", () => {
    const { container } = mount(() => <Card>body</Card>);
    const r = root(container);
    expect(r.className).toBe("ds-card ds-card--default ds-card--pad-md");
    expect(r.textContent).toBe("body");
    expect(container.querySelector("h3")).toBeNull();
    expect(container.querySelector("footer")).toBeNull();
  });
  it("variant, padding, interactive, class", () => {
    const { container } = mount(() => <Card variant="muted" padding="lg" interactive class="k" />);
    const c = root(container).className;
    expect(c).toContain("ds-card--muted");
    expect(c).toContain("ds-card--pad-lg");
    expect(c).toContain("ds-card--interactive");
    expect(c).toContain("k");
    const b = mount(() => <Card variant="flat" padding="none" />);
    expect(root(b.container).className).toContain("ds-card--flat");
    expect(root(b.container).className).toContain("ds-card--pad-none");
    expect(root(b.container).className).not.toContain("interactive");
  });
  it("renders title heading and footer", () => {
    const { container } = mount(() => <Card title="Hello" footer={<button>Go</button>}>x</Card>);
    const h = container.querySelector("h3")!;
    expect(h.textContent).toBe("Hello");
    expect(h.className).toBe("ds-card__title");
    const f = container.querySelector("footer")!;
    expect(f.className).toBe("ds-card__footer");
    expect(f.querySelector("button")!.textContent).toBe("Go");
    expect(root(container).hasAttribute("title")).toBe(false);
  });
  it("forwards attributes", () => {
    const { container } = mount(() => <Card data-x="1" tabindex="0" aria-label="c" />);
    expect(root(container).getAttribute("data-x")).toBe("1");
    expect(root(container).getAttribute("tabindex")).toBe("0");
    expect(root(container).getAttribute("aria-label")).toBe("c");
  });
  it("does not leak own props as attributes; exact class", () => {
    const { container } = mount(() => <Card title="T" variant="muted" padding="sm" interactive footer="f" class="k">c</Card>);
    const r = root(container);
    expect([...r.attributes].map((a) => a.name)).toEqual(["class"]);
    expect(r.className).toBe("ds-card ds-card--muted ds-card--pad-sm ds-card--interactive k");
  });
});
