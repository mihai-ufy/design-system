import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { ImageList } from "../packages/core/src/components/ImageList";

const items = [
  { src: "https://example.test/a.jpg", alt: "Mountains", title: "Mountains", subtitle: "At dawn" },
  { src: "https://example.test/b.jpg", alt: "River" },
  { src: "https://example.test/c.jpg" },
];
const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-image-list");
const imgs = (c: HTMLElement) => [...c.querySelectorAll<HTMLImageElement>(".ds-image-list__img")];
const tiles = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>(".ds-image-list__item")];

describe("ImageList", () => {
  it("renders a ul of tiles with images, captions and alt fallbacks", () => {
    const { container } = mount(() => <ImageList items={items} id="gallery" data-x="1" />);
    const list = root(container)!;
    expect(list.tagName).toBe("UL");
    expect(list.className).toBe("ds-image-list ds-image-list--standard");
    expect(list.getAttribute("id")).toBe("gallery");
    expect(list.getAttribute("data-x")).toBe("1");
    expect(tiles(container).every((t) => t.tagName === "LI")).toBe(true);
    expect(imgs(container).map((img) => img.getAttribute("src"))).toEqual([
      "https://example.test/a.jpg", "https://example.test/b.jpg", "https://example.test/c.jpg",
    ]);
    expect(imgs(container).map((img) => img.getAttribute("alt"))).toEqual(["Mountains", "River", ""]);
    expect(imgs(container).every((img) => img.getAttribute("loading") === "eager")).toBe(true);
    const caption = container.querySelector<HTMLElement>(".ds-image-list__caption")!;
    expect(caption.querySelector(".ds-image-list__title")?.textContent).toBe("Mountains");
    expect(caption.querySelector(".ds-image-list__subtitle")?.textContent).toBe("At dawn");
    // Only the captioned item draws a caption.
    expect(container.querySelectorAll(".ds-image-list__caption")).toHaveLength(1);
  });

  it("alt falls back to the title, then to an empty string; blank captions draw nothing", () => {
    const { container } = mount(() => (
      <ImageList items={[
        { src: "a.jpg", title: "Title only" },
        { src: "b.jpg", alt: "  ", title: "  ", subtitle: "  " },
      ]} />
    ));
    expect(imgs(container).map((img) => img.getAttribute("alt"))).toEqual(["Title only", ""]);
    expect(container.querySelectorAll(".ds-image-list__caption")).toHaveLength(1);
    expect(container.querySelector(".ds-image-list__title")?.textContent).toBe("Title only");
  });

  it("draws nothing when there are no usable items", () => {
    expect(root(mount(() => <ImageList items={[]} />).container)).toBeNull();
    expect(root(mount(() => <ImageList items={"nope" as never} />).container)).toBeNull();
    expect(root(mount(() => <ImageList items={[{ src: "  " }, { src: 42 as never }, null as never, "x" as never]} />).container)).toBeNull();
    // One usable item among the junk still draws a list of one.
    const { container } = mount(() => <ImageList items={[{ src: " " }, { src: "ok.jpg" }]} />);
    expect(imgs(container)).toHaveLength(1);
  });

  it("unknown variants read as standard; every variant lands on the root", () => {
    expect(root(mount(() => <ImageList items={items} variant={"woven" as never} />).container)!.className).toContain("ds-image-list--standard");
    for (const v of ["standard", "masonry", "quilted"] as const)
      expect(root(mount(() => <ImageList items={items} variant={v} />).container)!.className).toContain(`ds-image-list--${v}`);
  });

  it("quilted honours rows/cols spans, standard and masonry do not", () => {
    const spanned = [{ src: "a.jpg", rows: 2, cols: 2 }, { src: "b.jpg", rows: 1, cols: 1 }];
    const q = mount(() => <ImageList items={spanned} variant="quilted" />).container;
    expect(tiles(q)[0].style.gridRow).toBe("span 2");
    expect(tiles(q)[0].style.gridColumn).toBe("span 2");
    expect(tiles(q)[1].style.gridRow).toBe("span 1");
    for (const v of ["standard", "masonry"] as const) {
      const c = mount(() => <ImageList items={spanned} variant={v} />).container;
      expect(tiles(c)[0].style.gridRow).toBe("");
      expect(tiles(c)[0].style.gridColumn).toBe("");
    }
  });

  it("clamps cols, gap and rowHeight onto the root style and caps quilted spans at cols", () => {
    const { container } = mount(() => <ImageList items={[{ src: "a.jpg", cols: 99 }]} variant="quilted" cols={99} gap={-4} rowHeight={9999} />);
    const style = root(container)!.getAttribute("style")!;
    expect(style).toContain("--ds-image-list-cols: 12");
    expect(style).toContain("--ds-image-list-gap: 0px");
    expect(style).toContain("--ds-image-list-row-height: 480px");
    expect(tiles(container)[0].style.gridColumn).toBe("span 12");
    const d = mount(() => <ImageList items={items} />).container;
    expect(root(d)!.getAttribute("style")).toContain("--ds-image-list-cols: 3");
    expect(root(d)!.getAttribute("style")).toContain("--ds-image-list-gap: 4px");
    expect(root(d)!.getAttribute("style")).toContain("--ds-image-list-row-height: 180px");
    expect(root(mount(() => <ImageList items={items} cols={"many" as never} gap={Number.NaN} rowHeight={0} />).container)!.getAttribute("style")).toContain("--ds-image-list-cols: 3");
  });

  it("safe hrefs link the image; dangerous hrefs draw a plain image", () => {
    const { container } = mount(() => (
      <ImageList items={[
        { src: "a.jpg", alt: "A", href: "https://example.test/a" },
        { src: "b.jpg", alt: "B", href: "javascript:alert(1)" },
        { src: "c.jpg", alt: "C", href: "  " },
        { src: "d.jpg", alt: "D", href: "java\tscript:alert(1)" },
      ]} />
    ));
    const links = [...container.querySelectorAll<HTMLAnchorElement>(".ds-image-list__link")];
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe("https://example.test/a");
    expect(links[0].querySelector("img")?.getAttribute("alt")).toBe("A");
    expect(imgs(container)).toHaveLength(4);
  });

  it("lazy loads only on boolean true, and aria-label draws only when non-blank", () => {
    const lazy = mount(() => <ImageList items={items} lazy aria-label="Photo gallery" />).container;
    expect(imgs(lazy).every((img) => img.getAttribute("loading") === "lazy")).toBe(true);
    expect(root(lazy)!.getAttribute("aria-label")).toBe("Photo gallery");
    const notLazy = mount(() => <ImageList items={items} lazy={1 as never} aria-label="  " />).container;
    expect(imgs(notLazy).every((img) => img.getAttribute("loading") === "eager")).toBe(true);
    expect(root(notLazy)!.hasAttribute("aria-label")).toBe(false);
  });

  it("a custom class lands, a numeric one does not", () => {
    expect(root(mount(() => <ImageList items={items} class="extra" />).container)!.classList.contains("extra")).toBe(true);
    expect(root(mount(() => <ImageList items={items} class={42 as never} />).container)!.className).toBe("ds-image-list ds-image-list--standard");
  });

  it("applies grid sizing, cover cropping and masonry columns from the stylesheets", () => {
    useStyles("packages/core/src/components/ImageList.css");
    const std = mount(() => <ImageList items={items} />).container;
    expect(getComputedStyle(root(std)!).display).toBe("grid");
    expect(getComputedStyle(root(std)!).gridTemplateColumns).toContain("repeat(3");
    expect(getComputedStyle(imgs(std)[0]).objectFit).toBe("cover");
    const mas = mount(() => <ImageList items={items} variant="masonry" cols={4} />).container;
    expect(getComputedStyle(root(mas)!).display).toBe("block");
    expect(getComputedStyle(root(mas)!).columns).toContain("4");
    expect(getComputedStyle(imgs(mas)[0]).height).toBe("auto");
  });
});
