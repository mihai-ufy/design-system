import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Checkpoint, CheckpointIcon, CheckpointLabel, CheckpointTrigger } from "../src/components/ai/Checkpoint";

describe("Checkpoint", () => {
  it("renders parts and a decorative rule; clean class", () => {
    const { container } = mount(() => (
      <Checkpoint><CheckpointIcon /><CheckpointLabel>Saved</CheckpointLabel></Checkpoint>
    ));
    const el = container.querySelector(".ds-checkpoint")!;
    expect(el.getAttribute("class")).toBe("ds-checkpoint");
    expect(el.querySelector(".ds-checkpoint__icon svg")).not.toBeNull();
    expect(el.querySelector(".ds-checkpoint__label")!.textContent).toBe("Saved");
    expect(el.querySelector(".ds-checkpoint__rule")!.getAttribute("aria-hidden")).toBe("true");
  });
  it("active modifier and custom class", () => {
    const { container } = mount(() => <Checkpoint active class="x" />);
    expect(container.querySelector(".ds-checkpoint")!.getAttribute("class")).toBe("ds-checkpoint ds-checkpoint--active x");
  });
  it("does not use role=separator (its children would be presentational, hiding the trigger)", () => {
    const { container } = mount(() => <Checkpoint><CheckpointTrigger>Restore</CheckpointTrigger></Checkpoint>);
    expect(container.querySelector(".ds-checkpoint")!.getAttribute("role")).not.toBe("separator");
  });
  it("custom icon replaces the default", () => {
    const { container } = mount(() => <Checkpoint><CheckpointIcon><b id="c">!</b></CheckpointIcon></Checkpoint>);
    expect(container.querySelector(".ds-checkpoint__icon #c")).not.toBeNull();
    expect(container.querySelector(".ds-checkpoint__icon svg")).toBeNull();
  });
  it("trigger is a button that fires onClick, with optional tooltip", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Checkpoint><CheckpointTrigger onClick={fn} tooltip="Restore">R</CheckpointTrigger></Checkpoint>);
    const b = container.querySelector("button")!;
    expect(b.getAttribute("type")).toBe("button");
    await user.click(b);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
