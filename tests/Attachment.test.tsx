import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Attachment, type AttachmentProps } from "../packages/core/src/components/ai/Attachment";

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
    useStyles("packages/core/src/components/ai/Attachment.css");
    const { container } = mount(() => <Attachment {...props} />);
    const e = el(container), preview = e.querySelector(".ds-attachment__preview")!, img = preview.querySelector("img");
    // Only the root's own attributes: name, mediaType, url, description and variant don't leak.
    expect(attrs(e)).toEqual(root);
    const r = getComputedStyle(e);
    // A chip is an inline row; a card is a 120px column, capped at its host (border-box, so padding stays inside).
    expect([r.display, r.flexDirection, r.width, r.boxSizing]).toEqual(props.variant === "card" ? ["inline-flex", "column", "min(120px, 100%)", "border-box"] : ["inline-flex", "row", "auto", "border-box"]);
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
    useStyles("packages/core/src/components/ai/Attachment.css");
    const fn = vi.fn(), keys = vi.fn();
    const { container, user } = mount(() => <Attachment name="a.pdf" onRemove={fn} onKeyDown={keys} {...props}><span class="extra">50%</span></Attachment>);
    const b = container.querySelector("button")!;
    expect([b.className, b.getAttribute("type"), b.getAttribute("aria-label"), el(container).lastElementChild]).toEqual(["ds-attachment__remove", "button", label, b]);
    // The remove hit area is 24px, not the 20px icon box it used to be.
    expect([getComputedStyle(b).width, getComputedStyle(b).height]).toEqual(["24px", "24px"]);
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

  // Degenerate props fold into one table: a blank name draws nothing, an unknown variant reads as "chip",
  // a case/whitespace-padded image type still shows its thumbnail, and a blank, scriptable or non-image-data
  // url (or a non-function onRemove) never reaches the page.
  it.each([
    ["an unknown variant reads as chip", { name: "a.pdf", variant: "bogus" }, { variant: "chip", aria: "a.pdf", name: "a.pdf", desc: null, img: null, icon: true, button: null }],
    ["a blank name draws nothing", { name: "   " }, null],
    ["a non-string name draws nothing", { name: 123 }, null],
    ["a blank description draws nothing", { name: "a.pdf", description: "  " }, { variant: "chip", aria: "a.pdf", name: "a.pdf", desc: null, img: null, icon: true, button: null }],
    ["a case/whitespace-padded image type shows the thumbnail", { name: "p.png", mediaType: " IMAGE/PNG ", url: "/p.png" }, { variant: "chip", aria: "p.png", name: "p.png", desc: null, img: "/p.png", icon: false, button: null }],
    ["a whitespace url shows the file icon", { name: "p.png", mediaType: "image/png", url: "  " }, { variant: "chip", aria: "p.png", name: "p.png", desc: null, img: null, icon: true, button: null }],
    ["a javascript: url shows the file icon", { name: "p.png", mediaType: "image/png", url: "javascript:alert(1)" }, { variant: "chip", aria: "p.png", name: "p.png", desc: null, img: null, icon: true, button: null }],
    ["a blank aria-label reads as the name", { name: "a.pdf", "aria-label": "  " }, { variant: "chip", aria: "a.pdf", name: "a.pdf", desc: null, img: null, icon: true, button: null }],
    ["a blank removeLabel reads as the default", { name: "a.pdf", onRemove: () => {}, removeLabel: " " }, { variant: "chip", aria: "a.pdf", name: "a.pdf", desc: null, img: null, icon: true, button: "Remove a.pdf" }],
    ["a non-function onRemove draws no button", { name: "a.pdf", onRemove: "yes" }, { variant: "chip", aria: "a.pdf", name: "a.pdf", desc: null, img: null, icon: true, button: null }],
  ] as const)("%s", async (_label, props, want) => {
    useStyles("packages/core/src/components/ai/Attachment.css");
    const { container } = mount(() => <Attachment {...(props as AttachmentProps)} />);
    const e = container.querySelector(".ds-attachment");
    expect(e).toEqual(want === null ? null : expect.anything());
    if (!want) return;
    expect([e!.getAttribute("data-variant"), e!.getAttribute("aria-label"),
      e!.querySelector(".ds-attachment__name")?.textContent ?? null,
      e!.querySelector(".ds-attachment__desc")?.textContent ?? null,
      e!.querySelector("img")?.getAttribute("src") ?? null,
      !!e!.querySelector('svg[data-icon="file"]'),
      e!.querySelector("button")?.getAttribute("aria-label") ?? null]).toEqual([want.variant, want.aria, want.name, want.desc, want.img, want.icon, want.button]);
  });

  it("a thumbnail that fails to load falls back to the file icon", async () => {
    useStyles("packages/core/src/components/ai/Attachment.css");
    const { container, settle } = mount(() => <Attachment name="p.png" mediaType="image/png" url="/missing.png" />);
    const img = container.querySelector("img")!;
    expect(img.getAttribute("src")).toBe("/missing.png");
    img.dispatchEvent(new Event("error"));
    await settle();
    expect(container.querySelector("img")).toBeNull();
    expect(!!container.querySelector('svg[data-icon="file"]')).toBe(true);
  });
});
