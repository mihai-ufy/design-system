import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Rating } from "../packages/core/src/components/Rating";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-rating")!;
const stars = (c: HTMLElement) => [...root(c).querySelectorAll<HTMLButtonElement>(".ds-rating__star")];
const checked = (c: HTMLElement) => stars(c).filter((s) => s.getAttribute("aria-checked") === "true");

describe("Rating", () => {
  it("is a 5-star radiogroup, unrated by default, named Rating", () => {
    const { container } = mount(() => <Rating />);
    expect(root(container).getAttribute("role")).toBe("radiogroup");
    expect(root(container).getAttribute("aria-label")).toBe("Rating");
    expect(root(container).className).toBe("ds-rating ds-rating--md");
    expect(stars(container)).toHaveLength(5);
    expect(stars(container).map((s) => s.getAttribute("aria-label"))).toEqual(["1 star", "2 stars", "3 stars", "4 stars", "5 stars"]);
    expect(stars(container).map((s) => s.getAttribute("data-value"))).toEqual(["1", "2", "3", "4", "5"]);
    expect(checked(container)).toHaveLength(0);
    expect(stars(container)[0].tabIndex).toBe(0);
    expect(stars(container).slice(1).every((s) => s.tabIndex === -1)).toBe(true);
    expect(stars(container).every((s) => s.querySelector("svg[data-icon='star']") !== null)).toBe(true);
  });

  it("label wins over aria-label; a blank label falls back to aria-label then Rating", () => {
    const { container } = mount(() => <Rating label="Quality" aria-label="Other" />);
    expect(root(container).getAttribute("aria-label")).toBe("Quality");
    const other = mount(() => <Rating label="  " aria-label="Other" />);
    expect(root(other.container).getAttribute("aria-label")).toBe("Other");
    const blank = mount(() => <Rating label="  " aria-label=" " />);
    expect(root(blank.container).getAttribute("aria-label")).toBe("Rating");
  });

  it("marks the defaultValue star checked and filled, the rest empty", () => {
    const { container } = mount(() => <Rating defaultValue={3} />);
    expect(checked(container)).toHaveLength(1);
    expect(checked(container)[0].getAttribute("data-value")).toBe("3");
    expect(checked(container)[0].querySelector("svg[data-icon='star-filled']")).not.toBeNull();
    expect(stars(container).slice(0, 3).every((s) => s.classList.contains("ds-rating__star--filled"))).toBe(true);
    expect(stars(container).slice(3).every((s) => !s.classList.contains("ds-rating__star--filled"))).toBe(true);
    expect(checked(container)[0].tabIndex).toBe(0);
  });

  it("clicking a star sets the rating and reports it; re-pressing the checked star keeps it", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <Rating onChange={onChange} />);
    await user.click(stars(container)[3]);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(4);
    expect(checked(container)[0].getAttribute("data-value")).toBe("4");
    await user.click(stars(container)[3]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("controlled value wins and a click only reports", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <Rating value={2} onChange={onChange} />);
    await user.click(stars(container)[4]);
    expect(onChange).toHaveBeenCalledWith(5);
    expect(checked(container)[0].getAttribute("data-value")).toBe("2");
  });

  it("a non-function onChange does not throw", async () => {
    const { container, user } = mount(() => <Rating onChange={"no" as never} />);
    await user.click(stars(container)[1]);
    expect(checked(container)[0].getAttribute("data-value")).toBe("2");
  });

  it("precision 0.5 splits each star into left and right half buttons", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <Rating precision={0.5} onChange={onChange} />);
    expect(stars(container)).toHaveLength(10);
    expect(stars(container).map((s) => s.className)).toEqual([
      "ds-rating__star ds-rating__star--left", "ds-rating__star ds-rating__star--right",
      "ds-rating__star ds-rating__star--left", "ds-rating__star ds-rating__star--right",
      "ds-rating__star ds-rating__star--left", "ds-rating__star ds-rating__star--right",
      "ds-rating__star ds-rating__star--left", "ds-rating__star ds-rating__star--right",
      "ds-rating__star ds-rating__star--left", "ds-rating__star ds-rating__star--right",
    ]);
    expect(stars(container)[1].getAttribute("aria-label")).toBe("1 star");
    await user.click(stars(container)[6]); // 3.5
    expect(onChange).toHaveBeenCalledWith(3.5);
    expect(checked(container)[0].getAttribute("data-value")).toBe("3.5");
    expect(stars(container).slice(0, 7).every((s) => s.classList.contains("ds-rating__star--filled"))).toBe(true);
  });

  it("unknown precision and size read as the defaults; max cleans and caps at 10", () => {
    const { container } = mount(() => <Rating precision={2 as never} size={"huge" as never} max={100} />);
    expect(root(container).className).toBe("ds-rating ds-rating--md");
    expect(stars(container)).toHaveLength(10);
    for (const bad of [0, -1, Number.NaN, "5" as never]) {
      const m = mount(() => <Rating max={bad} />);
      expect(stars(m.container)).toHaveLength(5);
    }
    const three = mount(() => <Rating max={3.9} defaultValue={3} />);
    expect(stars(three.container)).toHaveLength(3);
  });

  it("non-number, NaN and out-of-range values clean to 0 or the ends, off-grid values snap", () => {
    expect(checked(mount(() => <Rating defaultValue={"3" as never} />).container)).toHaveLength(0);
    expect(checked(mount(() => <Rating defaultValue={Number.NaN} />).container)).toHaveLength(0);
    expect(checked(mount(() => <Rating defaultValue={99} />).container)[0].getAttribute("data-value")).toBe("5");
    expect(checked(mount(() => <Rating defaultValue={-2} />).container)).toHaveLength(0);
    expect(checked(mount(() => <Rating defaultValue={2.7} />).container)[0].getAttribute("data-value")).toBe("3");
    expect(checked(mount(() => <Rating precision={0.5} defaultValue={2.24} />).container)[0].getAttribute("data-value")).toBe("2");
  });

  it("arrow keys move rating and focus, Home/End jump, clamping at the ends", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <Rating defaultValue={2} onChange={onChange} />);
    stars(container)[1].focus();
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledWith(3);
    expect(document.activeElement).toBe(stars(container)[2]);
    await user.keyboard("{ArrowDown}");
    expect(onChange).toHaveBeenLastCalledWith(2);
    await user.keyboard("{End}");
    expect(onChange).toHaveBeenLastCalledWith(5);
    expect(document.activeElement).toBe(stars(container)[4]);
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledTimes(3); // clamped at max: no report
    await user.keyboard("{Home}");
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(document.activeElement).toBe(stars(container)[0]);
  });

  it("half-step arrows move by 0.5 from 0", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <Rating precision={0.5} onChange={onChange} />);
    stars(container)[0].focus();
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledWith(0.5);
    expect(document.activeElement).toBe(stars(container)[0]);
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledWith(1);
    expect(document.activeElement).toBe(stars(container)[1]);
  });

  it("only boolean true disables or makes it read-only", async () => {
    const onChange = vi.fn();
    const str = mount(() => <Rating disabled={"false" as never} readOnly={"yes" as never} onChange={onChange} />);
    expect(stars(str.container)[0].disabled).toBe(false);
    await str.user.click(stars(str.container)[0]);
    expect(onChange).toHaveBeenCalledWith(1);
    const ro = mount(() => <Rating readOnly defaultValue={4} />);
    expect(ro.container.querySelector(".ds-rating--inactive")).not.toBeNull();
    expect(stars(ro.container).every((s) => s.disabled)).toBe(true);
    expect(checked(ro.container)[0].getAttribute("data-value")).toBe("4");
    const d = mount(() => <Rating disabled />);
    expect(d.container.querySelector(".ds-rating--disabled")).not.toBeNull();
    expect(stars(d.container).every((s) => s.disabled)).toBe(true);
  });

  it("forwards id and data-* but not its own props, and takes a custom class", () => {
    const { container } = mount(() => <Rating id="rate" class="extra" data-x="1" label="Quality" defaultValue={2} />);
    expect(root(container).className).toBe("ds-rating ds-rating--md extra");
    expect([...root(container).attributes].map((a) => a.name).sort()).toEqual(["aria-label", "class", "data-x", "id", "role"]);
  });
});
