import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Stepper } from "../packages/core/src/components/Stepper";

const STEPS = [{ label: "Cart" }, { label: "Payment" }, { label: "Done" }];
const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-stepper")!;
const buttons = (c: HTMLElement) => [...root(c).querySelectorAll<HTMLButtonElement>(".ds-stepper__step")];
const markers = (c: HTMLElement) => [...root(c).querySelectorAll<HTMLElement>(".ds-stepper__marker")];
const connectors = (c: HTMLElement) => [...root(c).querySelectorAll<HTMLElement>(".ds-stepper__connector")];
const labels = (c: HTMLElement) => [...root(c).querySelectorAll(".ds-stepper__label")].map((el) => el.textContent);

describe("Stepper", () => {
  it("is a horizontal ordered list, first step active, numbered markers, connectors between steps", () => {
    const { container } = mount(() => <Stepper steps={STEPS} />);
    expect(root(container).tagName).toBe("OL");
    expect(root(container).className).toBe("ds-stepper ds-stepper--horizontal");
    expect(labels(container)).toEqual(["Cart", "Payment", "Done"]);
    expect(markers(container).map((m) => m.textContent)).toEqual(["1", "2", "3"]);
    expect(buttons(container).map((b) => b.getAttribute("aria-current"))).toEqual(["step", null, null]);
    expect(connectors(container)).toHaveLength(2);
    expect(connectors(container).every((c) => !c.classList.contains("ds-stepper__connector--done"))).toBe(true);
  });

  it("marks steps before the active one completed with a check and a done connector", () => {
    const { container } = mount(() => <Stepper steps={STEPS} defaultActiveStep={1} />);
    expect(markers(container)[0].querySelector("svg[data-icon='check']")).not.toBeNull();
    expect(markers(container)[1].textContent).toBe("2");
    expect(buttons(container).map((b) => b.getAttribute("aria-current"))).toEqual([null, "step", null]);
    expect(connectors(container)[0].classList.contains("ds-stepper__connector--done")).toBe(true);
    expect(connectors(container)[1].classList.contains("ds-stepper__connector--done")).toBe(false);
    expect(root(container).querySelectorAll(".ds-stepper__item--completed")).toHaveLength(1);
  });

  it("drops steps without a usable label and reads a non-array as no steps", () => {
    const { container } = mount(() => <Stepper steps={[{ label: "  " }, { label: "Only" } as never, null as never]} />);
    expect(labels(container)).toEqual(["Only"]);
    expect(buttons(container)).toHaveLength(1);
    const empty = mount(() => <Stepper steps={"nope" as never} />);
    expect(buttons(empty.container)).toHaveLength(0);
  });

  it("linear by default: the next step is selectable, a step two ahead is not, a completed step is", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <Stepper steps={STEPS} defaultActiveStep={1} onChange={onChange} />);
    await user.click(buttons(container)[2]); // already the next step
    expect(onChange).toHaveBeenCalledWith(2);
    await user.click(buttons(container)[0]); // completed step
    expect(onChange).toHaveBeenCalledWith(0);
    const fresh = mount(() => <Stepper steps={STEPS} onChange={onChange} />);
    await fresh.user.click(buttons(fresh.container)[2]); // two ahead of 0
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("nonLinear makes every enabled step selectable", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <Stepper steps={STEPS} nonLinear onChange={onChange} />);
    await user.click(buttons(container)[2]);
    expect(onChange).toHaveBeenCalledWith(2);
    expect(buttons(container)[2].getAttribute("aria-current")).toBe("step");
  });

  it("only boolean true disables a step, and a disabled step cannot be selected", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <Stepper steps={[{ label: "A", disabled: "yes" as never }, { label: "B", disabled: true }]} nonLinear onChange={onChange} />);
    expect(buttons(container)[0].disabled).toBe(false);
    expect(buttons(container)[1].disabled).toBe(true);
    await user.click(buttons(container)[1]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("controlled activeStep wins and a click only reports", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <Stepper steps={STEPS} activeStep={0} onChange={onChange} />);
    await user.click(buttons(container)[1]);
    expect(onChange).toHaveBeenCalledWith(1);
    expect(buttons(container)[0].getAttribute("aria-current")).toBe("step");
  });

  it("non-number and out-of-range active steps clean to 0 or the ends", () => {
    expect(buttons(mount(() => <Stepper steps={STEPS} defaultActiveStep={99} />).container)[2].getAttribute("aria-current")).toBe("step");
    expect(buttons(mount(() => <Stepper steps={STEPS} defaultActiveStep={-2} />).container)[0].getAttribute("aria-current")).toBe("step");
    expect(buttons(mount(() => <Stepper steps={STEPS} defaultActiveStep={"1" as never} />).container)[0].getAttribute("aria-current")).toBe("step");
    expect(buttons(mount(() => <Stepper steps={STEPS} defaultActiveStep={1.9} />).container)[1].getAttribute("aria-current")).toBe("step");
  });

  it("vertical drops the horizontal connectors and only boolean true alternativeLabel applies, horizontally", () => {
    const vertical = mount(() => <Stepper steps={STEPS} orientation="vertical" alternativeLabel />);
    expect(root(vertical.container).className).toBe("ds-stepper ds-stepper--vertical");
    expect(connectors(vertical.container)).toHaveLength(0);
    const alt = mount(() => <Stepper steps={STEPS} alternativeLabel />);
    expect(root(alt.container).className).toBe("ds-stepper ds-stepper--horizontal ds-stepper--alternative");
    const stringAlt = mount(() => <Stepper steps={STEPS} alternativeLabel={"yes" as never} />);
    expect(root(stringAlt.container).className).toBe("ds-stepper ds-stepper--horizontal");
    const bad = mount(() => <Stepper steps={STEPS} orientation={"diagonal" as never} />);
    expect(root(bad.container).className).toBe("ds-stepper ds-stepper--horizontal");
  });

  it("shows content and descriptions only where they belong, and follows the active step", async () => {
    const { container, user } = mount(() => (
      <Stepper steps={[
        { label: "Cart", description: "3 items", content: <p>Cart body</p> },
        { label: "Payment", content: <p>Pay body</p> },
      ]} />
    ));
    expect(container.querySelector(".ds-stepper__description")?.textContent).toBe("3 items");
    expect(container.textContent).toContain("Cart body");
    expect(container.textContent).not.toContain("Pay body");
    await user.click(buttons(container)[1]);
    expect(container.textContent).not.toContain("Cart body");
    expect(container.textContent).toContain("Pay body");
  });

  it("a custom icon replaces the number and survives completion; completed forces a check", () => {
    const { container } = mount(() => (
      <Stepper steps={[
        { label: "Start", icon: <span class="custom-icon">S</span> },
        { label: "Mid", icon: <span class="custom-icon">M</span> },
        { label: "End", completed: true },
      ]} defaultActiveStep={1} />
    ));
    expect(markers(container)[0].textContent).toBe("S");
    expect(markers(container)[1].textContent).toBe("M");
    expect(markers(container)[2].querySelector("svg[data-icon='check']")).not.toBeNull();
    expect(root(container).querySelectorAll(".ds-stepper__item--completed")).toHaveLength(2);
  });

  it("forwards id and data-* but not its own props, and takes a custom class", () => {
    const { container } = mount(() => <Stepper steps={STEPS} id="flow" class="extra" data-x="1" aria-label="Checkout" />);
    expect(root(container).className).toBe("ds-stepper ds-stepper--horizontal extra");
    expect([...root(container).attributes].map((a) => a.name).sort()).toEqual(["aria-label", "class", "data-x", "id"]);
  });
});
