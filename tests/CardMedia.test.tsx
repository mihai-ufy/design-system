import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { CardMedia } from "../packages/core/src/components/CardMedia";

const img = (c: HTMLElement) => c.querySelector<HTMLImageElement>(".ds-card-media");
const link = (c: HTMLElement) => c.querySelector<HTMLAnchorElement>(".ds-card-media__link");

describe("CardMedia", () => {
  it("renders an img filling the width at 180px, cover-cropped, lazy, forwarding native attributes", async () => {
    const click = vi.fn();
    const { container, user } = mount(() => (
      <CardMedia src="/photo.jpg" alt="A photo" id="media" data-x="1" onClick={click} />
    ));
    const el = img(container)!;
    expect(el.tagName).toBe("IMG");
    expect(el.className).toBe("ds-card-media");
    expect(el.getAttribute("src")).toBe("/photo.jpg");
    expect(el.getAttribute("alt")).toBe("A photo");
    expect(el.getAttribute("loading")).toBe("lazy");
    expect(el.getAttribute("data-height")).toBe("180");
    expect(el.getAttribute("data-object-fit")).toBe("cover");
    expect(el.style.height).toBe("180px");
    expect(el.style.objectFit).toBe("cover");
    expect(el.getAttribute("id")).toBe("media");
    expect(el.getAttribute("data-x")).toBe("1");
    expect(link(container)).toBeNull();
    await user.click(el);
    expect(click).toHaveBeenCalledTimes(1);
  });

  it("falls alt back to title, then to empty, and draws a title attribute only for a non-blank title", () => {
    const byTitle = img(mount(() => <CardMedia src="/a.jpg" title="The photo" />).container)!;
    expect(byTitle.getAttribute("alt")).toBe("The photo");
    expect(byTitle.getAttribute("title")).toBe("The photo");
    const explicit = img(mount(() => <CardMedia src="/a.jpg" alt="Named" title="Titled" />).container)!;
    expect(explicit.getAttribute("alt")).toBe("Named");
    expect(explicit.getAttribute("title")).toBe("Titled");
    const bare = img(mount(() => <CardMedia src="/a.jpg" />).container)!;
    expect(bare.getAttribute("alt")).toBe("");
    expect(bare.hasAttribute("title")).toBe(false);
    const blank = img(mount(() => <CardMedia src="/a.jpg" alt={"  "} title={""} />).container)!;
    expect(blank.getAttribute("alt")).toBe("");
    expect(blank.hasAttribute("title")).toBe(false);
  });

  it("floors and clamps height to 40-480, and non-numbers read as 180", () => {
    const heightOf = (height: unknown) =>
      img(mount(() => <CardMedia src="/a.jpg" height={height as number} />).container)!;
    expect(heightOf(undefined).style.height).toBe("180px");
    expect(heightOf(140).style.height).toBe("140px");
    expect(heightOf(140.9).style.height).toBe("140px");
    expect(heightOf(39).style.height).toBe("40px");
    expect(heightOf(481).style.height).toBe("480px");
    expect(heightOf("140").style.height).toBe("180px");
    expect(heightOf(Number.NaN).style.height).toBe("180px");
    expect(heightOf(Number.POSITIVE_INFINITY).style.height).toBe("180px");
    expect(heightOf(140).getAttribute("data-height")).toBe("140");
  });

  it("reads an unknown objectFit as cover, and honours the valid fits", () => {
    for (const fit of ["cover", "contain", "fill", "none", "scale-down"] as const) {
      const el = img(mount(() => <CardMedia src="/a.jpg" objectFit={fit} />).container)!;
      expect(el.style.objectFit).toBe(fit);
      expect(el.getAttribute("data-object-fit")).toBe(fit);
    }
    const bad = img(mount(() => <CardMedia src="/a.jpg" objectFit={"zoom" as never} />).container)!;
    expect(bad.style.objectFit).toBe("cover");
    expect(bad.getAttribute("data-object-fit")).toBe("cover");
  });

  it("wraps the image in a link for a safe href, guarding target=_blank with rel", () => {
    const { container } = mount(() => (
      <CardMedia src="/a.jpg" alt="A" href="/photos" target="_blank" />
    ));
    const a = link(container)!;
    expect(a.tagName).toBe("A");
    expect(a.getAttribute("href")).toBe("/photos");
    expect(a.getAttribute("target")).toBe("_blank");
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    expect(a.querySelector(".ds-card-media")).toBe(img(container));
    const own = link(mount(() => <CardMedia src="/a.jpg" href="/photos" target="_blank" rel="author" />).container)!;
    expect(own.getAttribute("rel")).toBe("author");
    const plainTarget = link(mount(() => <CardMedia src="/a.jpg" href="/photos" target="_self" />).container)!;
    expect(plainTarget.hasAttribute("rel")).toBe(false);
    expect(plainTarget.getAttribute("target")).toBe("_self");
  });

  it("renders a plain image for a blank or dangerous href", () => {
    for (const href of ["", "  ", "javascript:alert(1)", "java\tscript:alert(1)", "data:image/png;base64,x", "vbscript:x"] as const) {
      const { container } = mount(() => <CardMedia src="/a.jpg" href={href} />);
      expect(link(container)).toBeNull();
      expect(img(container)!.getAttribute("src")).toBe("/a.jpg");
    }
    const nonString = mount(() => <CardMedia src="/a.jpg" href={42 as never} />).container;
    expect(link(nonString)).toBeNull();
    expect(img(nonString)).not.toBeNull();
  });

  it("only eager opts out of lazy loading", () => {
    expect(img(mount(() => <CardMedia src="/a.jpg" loading="eager" />).container)!.getAttribute("loading")).toBe("eager");
    expect(img(mount(() => <CardMedia src="/a.jpg" loading={"auto" as never} />).container)!.getAttribute("loading")).toBe("lazy");
  });

  it("draws nothing for a blank or non-string src", () => {
    expect(img(mount(() => <CardMedia src={""} />).container)).toBeNull();
    expect(img(mount(() => <CardMedia src={"  "} />).container)).toBeNull();
    expect(img(mount(() => <CardMedia src={42 as never} />).container)).toBeNull();
    expect(img(mount(() => <CardMedia src={undefined as never} />).container)).toBeNull();
  });

  it("keeps a caller's style and lets height and object-fit win", () => {
    const fromString = img(mount(() => <CardMedia src="/a.jpg" style="opacity: .5; height: 9px; object-fit: fill" />).container)!;
    expect(fromString.style.opacity).toBe("0.5");
    expect(fromString.style.height).toBe("180px");
    expect(fromString.style.objectFit).toBe("cover");
    const fromObject = img(mount(() => <CardMedia src="/a.jpg" height={90} style={{ opacity: "0.5", height: "9px" }} />).container)!;
    expect(fromObject.style.opacity).toBe("0.5");
    expect(fromObject.style.height).toBe("90px");
  });

  it("draws nothing extra for a bad class, and keeps a good one", () => {
    expect(img(mount(() => <CardMedia src="/a.jpg" class={42 as never} />).container)!.className).toBe("ds-card-media");
    expect(img(mount(() => <CardMedia src="/a.jpg" class="hero" />).container)!.className).toBe("ds-card-media hero");
  });

  it("applies the block layout from the stylesheet", () => {
    useStyles("packages/core/src/components/CardMedia.css");
    const el = img(mount(() => <CardMedia src="/a.jpg" height={120} />).container)!;
    expect(getComputedStyle(el).display).toBe("block");
    expect(getComputedStyle(el).height).toBe("120px");
    expect(getComputedStyle(el).objectFit).toBe("cover");
    const a = link(mount(() => <CardMedia src="/a.jpg" href="/photos" />).container)!;
    expect(getComputedStyle(a).display).toBe("block");
    expect(getComputedStyle(a).textDecorationLine).toBe("none");
  });
});
