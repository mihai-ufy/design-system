import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Feedback } from "../src/components/Feedback";

describe("Feedback", () => {
  it("renders default title, five radios, textarea and disabled submit", () => {
    const { container } = mount(() => <Feedback />);
    expect(container.textContent).toContain("How was your experience?");
    const radios = container.querySelectorAll("[role=radio]");
    expect(radios.length).toBe(5);
    expect(Array.from(radios).map((r) => r.getAttribute("aria-label"))).toEqual(["Very unhappy", "Unhappy", "Neutral", "Happy", "Very happy"]);
    radios.forEach((r) => expect(r.getAttribute("aria-checked")).toBe("false"));
    expect(container.querySelector("[role=radiogroup]")).toBeTruthy();
    const ta = container.querySelector("textarea")!;
    expect(ta.getAttribute("aria-label")).toBe("Comment");
    expect(ta.placeholder).toBe("Tell us more (optional)");
    expect(container.querySelector<HTMLButtonElement>("button[type=submit]")!.disabled).toBe(true);
  });
  it("labels the radiogroup by its title", () => {
    const { container } = mount(() => <Feedback label="Rate us" placeholder="Say" />);
    const g = container.querySelector("[role=radiogroup]")!;
    const title = document.getElementById(g.getAttribute("aria-labelledby")!)!;
    expect(title.textContent).toBe("Rate us");
    expect(container.querySelector("textarea")!.placeholder).toBe("Say");
  });
  it("uses unique label ids for multiple instances", () => {
    const { container } = mount(() => <><Feedback /><Feedback /></>);
    const ids = Array.from(container.querySelectorAll("[role=radiogroup]")).map((g) => g.getAttribute("aria-labelledby"));
    expect(ids[0]).not.toBe(ids[1]);
  });
  it("selects a rating (single selection) and enables submit", async () => {
    const { container, user, settle } = mount(() => <Feedback />);
    const radios = () => Array.from(container.querySelectorAll("[role=radio]"));
    await user.click(radios()[3]); await settle();
    expect(radios().map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "false", "false", "true", "false"]);
    expect(radios()[3].classList.contains("ds-feedback__rating--on")).toBe(true);
    expect(radios()[0].classList.contains("ds-feedback__rating--on")).toBe(false);
    await user.click(radios()[1]); await settle();
    expect(radios().map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "true", "false", "false", "false"]);
    expect(container.querySelector<HTMLButtonElement>("button[type=submit]")!.disabled).toBe(false);
  });
  it("submits rating and comment then shows thanks", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Feedback onSubmit={fn} />);
    await user.click(container.querySelectorAll("[role=radio]")[4]);
    await user.type(container.querySelector("textarea")!, "Great");
    await user.click(container.querySelector("button[type=submit]")!); await settle();
    expect(fn).toHaveBeenCalledWith(5, "Great");
    const s = container.querySelector("[role=status]")!;
    expect(s.textContent).toBe("Thanks for your feedback!");
    expect(container.querySelector("textarea")).toBeNull();
    expect(container.querySelector("[role=radiogroup]")).toBeNull();
  });
  it("submits empty comment as empty string", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Feedback onSubmit={fn} />);
    await user.click(container.querySelectorAll("[role=radio]")[0]);
    await user.click(container.querySelector("button[type=submit]")!);
    expect(fn).toHaveBeenCalledWith(1, "");
  });
  it("does not submit without a rating (even via form submit)", async () => {
    const fn = vi.fn();
    const { container, settle } = mount(() => <Feedback onSubmit={fn} />);
    container.querySelector("form")!.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    await settle();
    expect(fn).not.toHaveBeenCalled();
    expect(container.querySelector("[role=status]")).toBeNull();
  });
  it("prevents default form submission and applies class/attrs", () => {
    const { container } = mount(() => <Feedback class="c" data-x="1" />);
    const f = container.querySelector("form")!;
    expect(f.classList.contains("ds-feedback")).toBe(true);
    expect(f.classList.contains("c")).toBe(true);
    expect(f.getAttribute("data-x")).toBe("1");
    const ev = new Event("submit", { cancelable: true, bubbles: true });
    f.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
  });
  it("works without onSubmit and adds no stray classes or attributes", async () => {
    const { container, user, settle } = mount(() => <Feedback label="L" placeholder="P" />);
    const f = container.querySelector("form")!;
    for (const a of ["label", "placeholder", "onsubmit"]) expect(f.hasAttribute(a)).toBe(false);
    expect(f.className.trim()).toBe("ds-feedback");
    const r = container.querySelectorAll("[role=radio]");
    expect(r[0].className).toBe("ds-feedback__rating");
    await user.click(r[0]);
    await user.click(container.querySelector("button[type=submit]")!); await settle();
    expect(container.querySelector("[role=status]")).toBeTruthy();
  });
  it("radiogroup uses roving tabindex and arrow keys select", async () => {
    const { container, user, settle } = mount(() => <Feedback />);
    const radios = () => Array.from(container.querySelectorAll<HTMLElement>("[role=radio]"));
    expect(radios().map((r) => r.tabIndex)).toEqual([0, -1, -1, -1, -1]);
    radios()[0].focus();
    await user.keyboard("{ArrowRight}"); await settle();
    expect(document.activeElement).toBe(radios()[1]);
    expect(radios()[1].getAttribute("aria-checked")).toBe("true");
    expect(radios().map((r) => r.tabIndex)).toEqual([-1, 0, -1, -1, -1]);
    await user.keyboard("{ArrowLeft}{ArrowLeft}"); await settle();
    expect(document.activeElement).toBe(radios()[4]);
  });
});
