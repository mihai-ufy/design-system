import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupTextarea, InputGroupText, InputGroupButton } from "../src/components/InputGroup";

describe("InputGroup", () => {
  it("renders a labelled group with merged class and attrs", () => {
    const { container } = mount(() => <InputGroup class="x" aria-label="Search" data-a="1"><InputGroupInput /></InputGroup>);
    const g = container.querySelector(".ds-input-group")!;
    expect(g.getAttribute("role")).toBe("group");
    expect(g.getAttribute("aria-label")).toBe("Search");
    expect(g.classList.contains("x")).toBe(true);
    expect(g.getAttribute("data-a")).toBe("1");
    expect(g.hasAttribute("disabled")).toBe(false);
    expect(g.hasAttribute("data-disabled")).toBe(false);
  });
  it("disabled propagates to input, textarea and button", () => {
    const { container } = mount(() => (
      <InputGroup disabled>
        <InputGroupInput /><InputGroupTextarea /><InputGroupButton>Go</InputGroupButton>
      </InputGroup>
    ));
    expect(container.querySelector(".ds-input-group")!.hasAttribute("data-disabled")).toBe(true);
    expect(container.querySelector("input")!.disabled).toBe(true);
    expect(container.querySelector("textarea")!.disabled).toBe(true);
    expect(container.querySelector("button")!.disabled).toBe(true);
  });
  it("invalid sets data-invalid and aria-invalid on controls", () => {
    const { container } = mount(() => <InputGroup invalid><InputGroupInput /><InputGroupTextarea /></InputGroup>);
    expect(container.querySelector(".ds-input-group")!.hasAttribute("data-invalid")).toBe(true);
    expect(container.querySelector("input")!.getAttribute("aria-invalid")).toBe("true");
    expect(container.querySelector("textarea")!.getAttribute("aria-invalid")).toBe("true");
  });
  it("not invalid leaves aria-invalid unset", () => {
    const { container } = mount(() => <InputGroup><InputGroupInput /></InputGroup>);
    expect(container.querySelector("input")!.hasAttribute("aria-invalid")).toBe(false);
  });
  it("input passes attributes and merges class", () => {
    const { container } = mount(() => <InputGroup><InputGroupInput class="y" placeholder="Search" type="email" /></InputGroup>);
    const i = container.querySelector("input")!;
    expect(i.className).toBe("ds-input-group__control y");
    expect(i.placeholder).toBe("Search");
    expect(i.type).toBe("email");
  });
  it("addon alignment classes and data-align", () => {
    const { container } = mount(() => (
      <InputGroup>
        <InputGroupAddon>S</InputGroupAddon><InputGroupInput /><InputGroupAddon align="end">E</InputGroupAddon>
      </InputGroup>
    ));
    const [s, e] = Array.from(container.querySelectorAll(".ds-input-group__addon"));
    expect(s.classList.contains("ds-input-group__addon--start")).toBe(true);
    expect(s.getAttribute("data-align")).toBe("start");
    expect(e.classList.contains("ds-input-group__addon--end")).toBe(true);
    expect(e.hasAttribute("align")).toBe(false);
  });
  it("clicking an addon focuses the input", async () => {
    const { container, user } = mount(() => <InputGroup><InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon><InputGroupInput /></InputGroup>);
    await user.click(container.querySelector(".ds-input-group__text")!);
    expect(document.activeElement).toBe(container.querySelector("input"));
  });
  it("addon button click works and calls handler", async () => {
    let n = 0;
    const { container, user } = mount(() => <InputGroup><InputGroupInput /><InputGroupAddon align="end"><InputGroupButton onClick={() => n++}>Copy</InputGroupButton></InputGroupAddon></InputGroup>);
    await user.click(container.querySelector("button")!);
    expect(n).toBe(1);
    expect(container.querySelector("button")!.className).toContain("ds-input-group__button");
  });
  it("addon onClick is forwarded", async () => {
    let n = 0;
    const { container, user } = mount(() => <InputGroup><InputGroupAddon onClick={() => n++}>x</InputGroupAddon><InputGroupInput /></InputGroup>);
    await user.click(container.querySelector(".ds-input-group__addon")!);
    expect(n).toBe(1);
  });
  it("text and textarea render with classes", () => {
    const { container } = mount(() => <InputGroup><InputGroupText class="t">kg</InputGroupText><InputGroupTextarea rows={3} /></InputGroup>);
    expect(container.querySelector(".ds-input-group__text.t")!.textContent).toBe("kg");
    expect(container.querySelector("textarea")!.classList.contains("ds-input-group__textarea")).toBe(true);
  });
  it("input is typeable", async () => {
    const { container, user } = mount(() => <InputGroup><InputGroupInput /></InputGroup>);
    await user.type(container.querySelector("input")!, "hi");
    expect(container.querySelector("input")!.value).toBe("hi");
  });
});
