import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { ButtonGroup, ButtonGroupSeparator } from "../src/components/ButtonGroup";
import { Button } from "../src/components/Button";

const el = (c: HTMLElement) => c.querySelector(".ds-btn-group")!;
describe("ButtonGroup", () => {
  it("renders role=group with buttons inside", () => {
    const { container } = mount(() => <ButtonGroup><Button>A</Button><Button>B</Button></ButtonGroup>);
    expect(el(container).getAttribute("role")).toBe("group");
    expect(el(container).querySelectorAll("button.ds-btn").length).toBe(2);
  });
  it("defaults to horizontal", () => {
    const { container } = mount(() => <ButtonGroup><Button>A</Button></ButtonGroup>);
    expect(el(container).getAttribute("data-orientation")).toBe("horizontal");
    expect(el(container).className.trim()).toBe("ds-btn-group ds-btn-group--horizontal");
  });
  it("vertical orientation", () => {
    const { container } = mount(() => <ButtonGroup orientation="vertical"><Button>A</Button></ButtonGroup>);
    expect(el(container).getAttribute("data-orientation")).toBe("vertical");
    expect(el(container).classList.contains("ds-btn-group--vertical")).toBe(true);
  });
  it("label becomes aria-label and is not leaked as attribute", () => {
    const { container } = mount(() => <ButtonGroup label="Text style"><Button>A</Button></ButtonGroup>);
    expect(el(container).getAttribute("aria-label")).toBe("Text style");
    expect(el(container).hasAttribute("label")).toBe(false);
    expect(el(container).hasAttribute("orientation")).toBe(false);
  });
  it("merges class and attributes", () => {
    const { container } = mount(() => <ButtonGroup class="x" data-a="1"><Button>A</Button></ButtonGroup>);
    expect(el(container).classList.contains("x")).toBe(true);
    expect(el(container).getAttribute("data-a")).toBe("1");
  });
  it("separator is a decorative-free semantic separator with orientation", () => {
    const { container } = mount(() => <ButtonGroup><Button>A</Button><ButtonGroupSeparator /><Button>B</Button></ButtonGroup>);
    const s = container.querySelector(".ds-btn-group__separator")!;
    expect(s.getAttribute("role")).toBe("separator");
    expect(s.getAttribute("aria-orientation")).toBe("vertical");
  });
  it("separator inside vertical group is horizontal", () => {
    const { container } = mount(() => <ButtonGroup orientation="vertical"><Button>A</Button><ButtonGroupSeparator orientation="horizontal" /></ButtonGroup>);
    expect(container.querySelector(".ds-btn-group__separator")!.getAttribute("aria-orientation")).toBe("horizontal");
  });
  it("clicks on buttons still work", () => {
    let n = 0;
    const { container } = mount(() => <ButtonGroup><Button onClick={() => n++}>A</Button></ButtonGroup>);
    (container.querySelector("button") as HTMLButtonElement).click();
    expect(n).toBe(1);
  });
});
