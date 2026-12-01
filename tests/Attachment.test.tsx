import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Attachment } from "../src/components/ai/Attachment";

const el = (c: HTMLElement) => c.querySelector(".ds-attachment")!;
describe("Attachment", () => {
  it("renders name, group role and label", () => {
    const { container } = mount(() => <Attachment name="a.pdf" />);
    expect(el(container).getAttribute("role")).toBe("group");
    expect(el(container).getAttribute("aria-label")).toBe("a.pdf");
    expect(container.querySelector(".ds-attachment__name")!.textContent).toBe("a.pdf");
  });
  it("shows description only when given", () => {
    expect(mount(() => <Attachment name="a" />).container.querySelector(".ds-attachment__desc")).toBeNull();
    const { container } = mount(() => <Attachment name="a" description="2 KB" />);
    expect(container.querySelector(".ds-attachment__desc")!.textContent).toBe("2 KB");
  });
  it("renders an image thumbnail for image media types with url", () => {
    const { container } = mount(() => <Attachment name="p.png" mediaType="image/png" url="/p.png" />);
    const img = container.querySelector("img")!;
    expect(img.getAttribute("src")).toBe("/p.png");
    expect(img.getAttribute("alt")).toBe("");
  });
  it("falls back to an icon for non-images", () => {
    const { container } = mount(() => <Attachment name="a.pdf" mediaType="application/pdf" url="/a.pdf" />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector(".ds-attachment__preview svg")).not.toBeNull();
  });
  it("has no remove button without onRemove", () => {
    const { container } = mount(() => <Attachment name="a" />);
    expect(container.querySelector("button")).toBeNull();
  });
  it("remove button has default label and fires onRemove on click", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Attachment name="a.pdf" onRemove={fn} />);
    const b = container.querySelector("button")!;
    expect(b.getAttribute("aria-label")).toBe("Remove a.pdf");
    expect(b.getAttribute("type")).toBe("button");
    await user.click(b);
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("remove is keyboard operable and label can be customised", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Attachment name="a" onRemove={fn} removeLabel="Delete" />);
    await user.tab();
    expect(document.activeElement).toBe(container.querySelector("button"));
    expect(document.activeElement!.getAttribute("aria-label")).toBe("Delete");
    await user.keyboard("{Enter}");
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("variant class and data attribute", () => {
    expect(el(mount(() => <Attachment name="a" />).container).className.trim()).toBe("ds-attachment ds-attachment--chip");
    const c = el(mount(() => <Attachment name="a" variant="card" />).container);
    expect(c.classList.contains("ds-attachment--card")).toBe(true);
    expect(c.getAttribute("data-variant")).toBe("card");
  });
  it("merges class/attrs and does not leak props", () => {
    const { container } = mount(() => <Attachment name="a" class="x" data-a="1" mediaType="image/png" url="/u" description="d" />);
    const e = el(container);
    expect(e.classList.contains("x")).toBe(true);
    expect(e.getAttribute("data-a")).toBe("1");
    for (const a of ["name", "mediatype", "url", "description", "variant"]) expect(e.hasAttribute(a)).toBe(false);
  });
});
