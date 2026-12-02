import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Tool, ToolHeader, ToolContent, ToolInput, ToolOutput, ToolStatus } from "../src/components/ai/Tool";

const trigger = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-tool__trigger")!;
const titles = (c: HTMLElement) => [...c.querySelectorAll(".ds-codeblock__title")].map((t) => t.textContent);

describe("Tool", () => {
  it("shows name, status and duration in a collapsed header that expands on click", async () => {
    const onOpenChange = vi.fn();
    const { container, user, settle } = mount(() => (
      <Tool onOpenChange={onOpenChange} class="x">
        <ToolHeader name="web_search" state="output-available" duration="1.2s" />
        <ToolContent><ToolInput input={{ q: "solid" }} /></ToolContent>
      </Tool>
    ));
    expect(container.firstElementChild!.classList.value).toMatch(/^ds-tool x$/);
    expect(trigger(container).textContent).toBe("web_searchCompleted1.2s");
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    await user.click(trigger(container));
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(container.querySelector(".ds-tool__heading")!.textContent).toBe("Parameters");
    expect(container.querySelector("pre")!.textContent).toContain('"q": "solid"');
  });

  it("shows what the call does after the name, with the full text as a tooltip", () => {
    const { container } = mount(() => <Tool><ToolHeader name="bash" detail="ls -la src" state="output-available" /></Tool>);
    const detail = container.querySelector(".ds-tool__detail")!;
    expect(detail.textContent).toBe("ls -la src");
    expect(detail.getAttribute("title")).toBe("ls -la src");
    expect(container.querySelector(".ds-tool__name")!.nextElementSibling).toBe(detail);
    expect(trigger(container).textContent).toBe("bashls -la srcCompleted");
  });

  it("renders no detail element without a detail", () => {
    const { container } = mount(() => <Tool><ToolHeader name="bash" state="output-available" /></Tool>);
    expect(container.querySelector(".ds-tool__detail")).toBeNull();
  });

  it("only a running call spins", () => {
    const running = mount(() => <ToolStatus state="input-available" />).container;
    expect(running.querySelector("[role=status]")!.getAttribute("aria-label")).toBe("Running");
    expect(running.textContent).toBe("Running");
    const done = mount(() => <ToolStatus state="output-available" />).container;
    expect(done.querySelector("[role=status]")).toBeNull();
  });

  it("an interrupted call says so and does not spin", () => {
    const { container } = mount(() => <ToolStatus state="interrupted" />);
    expect(container.textContent).toBe("Interrupted");
    expect(container.querySelector("[role=status]")).toBeNull();
    expect(container.querySelector(".ds-tool__status")!.getAttribute("data-state")).toBe("interrupted");
  });

  it("labels structured output as json and plain text as text", () => {
    const { container } = mount(() => (
      <>
        <ToolOutput output={{ ok: true }} />
        <ToolOutput output="total 0" />
      </>
    ));
    expect(titles(container)).toEqual(["json", "text"]);
    expect(container.querySelectorAll("pre")[0].textContent).toContain('"ok": true');
    expect(container.querySelectorAll("pre")[1].textContent).toBe("total 0\n");
  });

  it("a language prop overrides the output label", () => {
    const { container } = mount(() => <ToolOutput output="const a = 1;" language="ts" />);
    expect(titles(container)).toEqual(["ts"]);
  });

  it("shows an error instead of output, and nothing without either", () => {
    const { container } = mount(() => <ToolOutput output="x" errorText="Boom" />);
    expect(container.querySelector(".ds-tool__heading")!.textContent).toBe("Error");
    expect(container.querySelector("[role=alert]")!.textContent).toBe("Boom");
    expect(container.querySelector("pre")).toBeNull();
    expect(mount(() => <ToolOutput />).container.innerHTML).toBe("");
    expect(mount(() => <ToolOutput output={0} />).container.querySelector(".ds-tool__heading")!.textContent).toBe("Result");
  });
});
