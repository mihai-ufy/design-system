import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Attachment, type AttachmentProps } from "../src/components/ai/Attachment";

const el = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-attachment")!;
const attrs = (e: Element) => Object.fromEntries([...e.attributes].map((a) => [a.name, a.value]));

describe("Attachment", () => {
  it.each<[string, AttachmentProps, Record<string, string>, string | null, string | null]>([
    ["a chip with a file icon", { name: "a.pdf" }, { role: "group", "aria-label": "a.pdf", "data-variant": "chip", class: "ds-attachment ds-attachment--chip" }, null, null],
    [
      "a card with a thumbnail, a description, children, a class and forwarded attributes",
      { name: "p.png", mediaType: "image/png", url: "/p.png", description: "2 KB", variant: "card", class: "x", id: "i", "data-a": "1", children: <span class="extra">50%</span> },
      { id: "i", "data-a": "1", role: "group", "aria-label": "p.png", "data-variant": "card", class: "ds-attachment ds-attachment--card x" }, "/p.png", "2 KB",
    ],
    ["a file icon for a url that isn't an image", { name: "a.pdf", mediaType: "application/pdf", url: "/a.pdf", variant: "chip" }, { role: "group", "aria-label": "a.pdf", "data-variant": "chip", class: "ds-attachment ds-attachment--chip" }, null, null],
    ["a file icon for an image without a url", { name: "p.png", mediaType: "image/png" }, { role: "group", "aria-label": "p.png", "data-variant": "chip", class: "ds-attachment ds-attachment--chip" }, null, null],
    ["a file icon for a url without a media type", { name: "p.png", url: "/p.png" }, { role: "group", "aria-label": "p.png", "data-variant": "chip", class: "ds-attachment ds-attachment--chip" }, null, null],
    ["role and aria-label passed in", { name: "a.pdf", role: "listitem", "aria-label": "Attached: a.pdf" }, { role: "listitem", "aria-label": "Attached: a.pdf", "data-variant": "chip", class: "ds-attachment ds-attachment--chip" }, null, null],
  ])("%s", (_, props, root, src, description) => {
    useStyles("src/components/ai/Attachment.css");
    const { container } = mount(() => <Attachment {...props} />);
    const e = el(container), preview = e.querySelector(".ds-attachment__preview")!, img = preview.querySelector("img");
    // Only the root's own attributes: name, mediaType, url, description and variant don't leak.
    expect(attrs(e)).toEqual(root);
    const r = getComputedStyle(e);
    // A chip is an inline row; a card is a 120px column.
    expect([r.display, r.flexDirection, r.width]).toEqual(props.variant === "card" ? ["inline-flex", "column", "120px"] : ["inline-flex", "row", "auto"]);
    // The thumbnail (or icon) is decorative; the name carries the meaning, on one line with an ellipsis.
    expect(preview.getAttribute("aria-hidden")).toBe("true");
    expect(img && [img.className, img.getAttribute("src"), img.getAttribute("alt")]).toEqual(src && ["ds-attachment__img", src, ""]);
    expect(!!preview.querySelector('svg[data-icon="file"]')).toBe(!src);
    const name = e.querySelector<HTMLElement>(".ds-attachment__name")!, s = getComputedStyle(name);
    expect([name.textContent, s.whiteSpace, s.overflow, s.textOverflow]).toEqual([props.name, "nowrap", "hidden", "ellipsis"]);
    expect(e.querySelector(".ds-attachment__desc")?.textContent ?? null).toBe(description);
    // Children come after the text; no remove button without onRemove.
    expect([...e.children].map((c) => c.className)).toEqual(["ds-attachment__preview", "ds-attachment__body", ...(props.children ? ["extra"] : [])]);
    expect(container.querySelector("button")).toBeNull();
  });

  it.each([
    ["clicked, with the default label, on a chip", {}, "Remove a.pdf", "static"],
    ["from the keyboard, with removeLabel, in the corner of a card", { removeLabel: "Delete", variant: "card" }, "Delete", "absolute"],
  ] as const)("the remove button calls onRemove when %s", async (how, props, label, position) => {
    useStyles("src/components/ai/Attachment.css");
    const fn = vi.fn(), keys = vi.fn();
    const { container, user } = mount(() => <Attachment name="a.pdf" onRemove={fn} onKeyDown={keys} {...props}><span class="extra">50%</span></Attachment>);
    const b = container.querySelector("button")!;
    expect([b.className, b.getAttribute("type"), b.getAttribute("aria-label"), el(container).lastElementChild]).toEqual(["ds-attachment__remove", "button", label, b]);
    expect(getComputedStyle(b).position).toBe(position);
    expect(Object.keys(attrs(el(container)))).toEqual(["role", "aria-label", "data-variant", "class"]);
    if (how.startsWith("clicked")) await user.click(b);
    else {
      await user.tab();
      expect(document.activeElement).toBe(b);
      await user.keyboard("{Enter}");
    }
    expect(fn.mock.calls).toEqual([[]]);
    // Handlers passed in land on the root: the Enter on the button bubbles to it.
    expect(keys).toHaveBeenCalledTimes(how.startsWith("clicked") ? 0 : 1);
  });
});
