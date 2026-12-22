import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Feedback } from "../packages/core/src/components/Feedback";

const attrs = (el: Element) => [...el.attributes].map((a) => a.name).sort();

describe("Feedback", () => {
  it("renders a titled radiogroup of five unchecked ratings, a Comment field and a disabled Send; label, placeholder, class and form attributes apply, its own props and children don't reach the DOM", () => {
    const { container } = mount(() => <>
      <Feedback />
      <Feedback label="Rate us" placeholder="Say" class="c" data-x="1" onSubmit={() => {}}>Ignored</Feedback>
    </>);
    const [a, b] = container.querySelectorAll("form");
    expect(a.textContent).toContain("How was your experience?");
    const radios = a.querySelectorAll("[role=radio]");
    expect(radios.length).toBe(5);
    expect(Array.from(radios).map((r) => r.getAttribute("aria-label"))).toEqual(["Very unhappy", "Unhappy", "Neutral", "Happy", "Very happy"]);
    radios.forEach((r) => expect(r.getAttribute("aria-checked")).toBe("false"));
    expect(radios[0].className).toBe("ds-feedback__rating");
    const ga = a.querySelector("[role=radiogroup]")!;
    expect(document.getElementById(ga.getAttribute("aria-labelledby")!)!.textContent).toBe("How was your experience?");
    const ta = a.querySelector("textarea")!;
    expect(ta.getAttribute("aria-label")).toBe("Comment");
    expect(ta.placeholder).toBe("Tell us more (optional)");
    const send = a.querySelector<HTMLButtonElement>("button[type=submit]")!;
    expect(send.disabled).toBe(true);
    expect(send.textContent).toBe("Send feedback");
    expect(a.className).toBe("ds-feedback");
    expect(attrs(a)).toEqual(["class"]);

    const gb = b.querySelector("[role=radiogroup]")!;
    expect(document.getElementById(gb.getAttribute("aria-labelledby")!)!.textContent).toBe("Rate us");
    expect(gb.getAttribute("aria-labelledby")).not.toBe(ga.getAttribute("aria-labelledby"));
    expect(b.querySelector("textarea")!.placeholder).toBe("Say");
    expect(b.className).toBe("ds-feedback c");
    expect(attrs(b)).toEqual(["class", "data-x"]);
    expect(b.getAttribute("data-x")).toBe("1");
    expect(b.textContent).not.toContain("Ignored");
  });

  it("picks one rating at a time and only then sends: onSubmit gets the rating and the comment, and a status message replaces the form", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Feedback onSubmit={fn} />);
    const radios = () => Array.from(container.querySelectorAll("[role=radio]"));
    const early = new Event("submit", { cancelable: true, bubbles: true });
    container.querySelector("form")!.dispatchEvent(early);
    await settle();
    expect(early.defaultPrevented).toBe(true);
    expect(fn).not.toHaveBeenCalled();
    expect(container.querySelector("[role=status]")).toBeNull();
    await user.click(radios()[3]); await settle();
    expect(radios().map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "false", "false", "true", "false"]);
    expect(radios()[3].classList.contains("ds-feedback__rating--on")).toBe(true);
    expect(radios()[0].classList.contains("ds-feedback__rating--on")).toBe(false);
    await user.click(radios()[1]); await settle();
    expect(radios().map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "true", "false", "false", "false"]);
    expect(container.querySelector<HTMLButtonElement>("button[type=submit]")!.disabled).toBe(false);
    await user.click(radios()[4]);
    await user.type(container.querySelector("textarea")!, "Great");
    await user.click(container.querySelector("button[type=submit]")!); await settle();
    expect(fn).toHaveBeenCalledExactlyOnceWith(5, "Great");
    expect(container.querySelector("[role=status]")!.textContent).toBe("Thanks for your feedback!");
    // Sending unmounts the focused Send button, so focus moves to the thanks status instead of <body>.
    expect(document.activeElement).toBe(container.querySelector("[role=status]"));
    expect(container.querySelector("textarea")).toBeNull();
    expect(container.querySelector("[role=radiogroup]")).toBeNull();

    // An empty comment is sent as "".
    const empty = vi.fn();
    const e = mount(() => <Feedback onSubmit={empty} />);
    await e.user.click(e.container.querySelectorAll("[role=radio]")[0]);
    await e.user.click(e.container.querySelector("button[type=submit]")!);
    expect(empty).toHaveBeenCalledWith(1, "");
    // Without onSubmit it still sends.
    const n = mount(() => <Feedback />);
    await n.user.click(n.container.querySelectorAll("[role=radio]")[0]);
    await n.user.click(n.container.querySelector("button[type=submit]")!); await settle();
    expect(n.container.querySelector("[role=status]")).toBeTruthy();
  });

  it.each([
    { dir: "ltr", fwd: "ArrowRight", back: "ArrowLeft" },
    { dir: "rtl", fwd: "ArrowLeft", back: "ArrowRight" },
  ])("$dir: only the picked rating (or the first) is a Tab stop; arrows move the rating and focus, wrapping; Up/Down aren't mirrored", async ({ dir, fwd, back }) => {
    const { container, user, settle } = mount(() => <div dir={dir} style={{ direction: dir }}><Feedback /></div>);
    const radios = () => Array.from(container.querySelectorAll<HTMLElement>("[role=radio]"));
    const checked = () => radios().findIndex((r) => r.getAttribute("aria-checked") === "true");
    expect(radios().map((r) => r.tabIndex)).toEqual([0, -1, -1, -1, -1]);
    radios()[0].focus();
    await user.keyboard(`{${fwd}}`); await settle();
    expect(document.activeElement).toBe(radios()[1]);
    expect(radios()[1].getAttribute("aria-checked")).toBe("true");
    expect(radios().map((r) => r.tabIndex)).toEqual([-1, 0, -1, -1, -1]);
    await user.keyboard(`{${back}}{${back}}`); await settle();
    expect(document.activeElement).toBe(radios()[4]);
    expect(checked()).toBe(4);
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(radios()[0]);
    expect(checked()).toBe(0);
    await user.keyboard("{ArrowUp}{ArrowUp}"); await settle();
    expect(document.activeElement).toBe(radios()[3]);
    expect(checked()).toBe(3);
    await user.keyboard("{Home}"); await settle();
    expect(document.activeElement).toBe(radios()[0]);
    expect(checked()).toBe(0);
    await user.keyboard("{End}"); await settle();
    expect(document.activeElement).toBe(radios()[4]);
    expect(checked()).toBe(4);
    // Other keys are left alone: Tab leaves the group for the comment field.
    await user.tab();
    expect(document.activeElement).toBe(container.querySelector("textarea"));
    expect(checked()).toBe(4);
  });
});

describe("Feedback degenerate props", () => {
  it.each([
    // A blank or non-string label/placeholder reads as the default (an empty title would leave the radiogroup nameless).
    { props: { label: "" }, title: "How was your experience?", placeholder: "Tell us more (optional)" },
    { props: { label: "   " }, title: "How was your experience?", placeholder: "Tell us more (optional)" },
    { props: { label: 42 as unknown as string }, title: "How was your experience?", placeholder: "Tell us more (optional)" },
    { props: { placeholder: "" }, title: "How was your experience?", placeholder: "Tell us more (optional)" },
    { props: { placeholder: 42 as unknown as string }, title: "How was your experience?", placeholder: "Tell us more (optional)" },
    { props: { label: "Rate us", placeholder: "Say" }, title: "Rate us", placeholder: "Say" },
  ])("label/placeholder $props -> $title / $placeholder", ({ props, title, placeholder }) => {
    const { container } = mount(() => <Feedback {...props} />);
    expect(container.querySelector(".ds-feedback__title")!.textContent).toBe(title);
    expect(container.querySelector("textarea")!.placeholder).toBe(placeholder);
  });

  it("a non-function onSubmit still sends, and the comment is trimmed before it is sent", async () => {
    const bad = mount(() => <Feedback onSubmit={"nope" as unknown as () => void} />);
    await bad.user.click(bad.container.querySelectorAll("[role=radio]")[0]);
    await bad.user.click(bad.container.querySelector("button[type=submit]")!); await bad.settle();
    expect(bad.container.querySelector("[role=status]")!.textContent).toBe("Thanks for your feedback!");

    const fn = vi.fn();
    const { container, user, settle } = mount(() => <Feedback onSubmit={fn} />);
    await user.click(container.querySelectorAll("[role=radio]")[1]);
    await user.type(container.querySelector("textarea")!, "  Great  ");
    await user.click(container.querySelector("button[type=submit]")!); await settle();
    expect(fn).toHaveBeenCalledExactlyOnceWith(2, "Great");
  });

  it("fits a narrow host: border-box capped at 100%, ratings wrap, faces stay 40px", async () => {
    useStyles("packages/core/src/components/Feedback.css");
    const { container, settle } = mount(() => <Feedback />);
    await settle();
    const form = getComputedStyle(container.querySelector(".ds-feedback")!);
    expect([form.boxSizing, form.minWidth, form.maxWidth]).toEqual(["border-box", "0px", "min(360px, 100%)"]);
    const ratings = getComputedStyle(container.querySelector(".ds-feedback__ratings")!);
    expect([ratings.flexWrap, ratings.maxWidth]).toEqual(["wrap", "100%"]);
    const face = getComputedStyle(container.querySelector(".ds-feedback__rating")!);
    expect([face.boxSizing, face.flexShrink, face.width, face.height]).toEqual(["border-box", "0", "40px", "40px"]);
    const title = getComputedStyle(container.querySelector(".ds-feedback__title")!);
    expect([title.minWidth, title.overflowWrap]).toEqual(["0px", "anywhere"]);
  });
});
