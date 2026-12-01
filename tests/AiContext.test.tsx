import { describe, it, expect } from "vitest";
import { mount, settle } from "./helpers";
import { AiContext, AiContextContent } from "../src/components/ai/AiContext";

describe("AiContext", () => {
  it("trigger button has an accessible name with the percentage", () => {
    const { container } = mount(() => <AiContext usedTokens={50} maxTokens={200} />);
    const b = container.querySelector("button")!;
    expect((b.textContent ?? "").replace(/\s+/g, " ")).toContain("Context window 25% used");
    expect(b.querySelector("[aria-label]")).toBeNull();
  });
  it("opens a popover with usage rows and cost", async () => {
    const { container, user } = mount(() => (
      <AiContext usedTokens={1500} maxTokens={3000} modelId="m-1"
        usage={{ input: 1000, output: 500 }} pricing={{ input: 3, output: 15 }} />
    ));
    await user.click(container.querySelector("button")!); await settle();
    const body = document.querySelector(".ds-aictx__content")!;
    expect(body.textContent).toContain("50.0%");
    expect(body.textContent).toContain("1.5K / 3K");
    expect(body.textContent).toContain("Input");
    expect(body.textContent).not.toContain("Reasoning");
    expect(body.textContent).toContain("$0.0105");
    expect(body.textContent).toContain("m-1");
  });
  it("clamps percent and picks tone", () => {
    const { container } = mount(() => <AiContextContent usedTokens={500} maxTokens={100} />);
    expect(container.textContent).toContain("100.0%");
    expect(container.querySelector("[role=progressbar]")!.getAttribute("aria-valuenow")).toBe("100");
  });
  it("handles zero max", () => {
    const { container } = mount(() => <AiContextContent usedTokens={5} maxTokens={0} />);
    expect(container.textContent).toContain("0.0%");
  });
});
