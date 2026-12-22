import { describe, it, expect, vi } from "vitest";
import type { JSX } from "@solidjs/web";
import { mount, useStyles } from "./helpers";
import { Checkpoint, CheckpointIcon, CheckpointLabel, CheckpointTrigger, type CheckpointProps } from "../packages/core/src/components/ai/Checkpoint";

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
  it("does not use role=separator (its children would be presentational, hiding the trigger)", () => {
    const { container } = mount(() => <Checkpoint><CheckpointTrigger>Restore</CheckpointTrigger></Checkpoint>);
    expect(container.querySelector(".ds-checkpoint")!.getAttribute("role")).not.toBe("separator");
  });
  it("trigger is a button that fires onClick, with optional tooltip", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Checkpoint><CheckpointTrigger onClick={fn} tooltip="Restore">R</CheckpointTrigger></Checkpoint>);
    const b = container.querySelector("button")!;
    expect(b.getAttribute("type")).toBe("button");
    await user.click(b);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  // Degenerate props fold into one table: only boolean true is active, a blank class adds nothing,
  // and a blank checkpoint draws no stray rule.
  it.each<[string, () => JSX.Element, string | null]>([
    ["active with a custom class", () => <Checkpoint active class="x"><CheckpointIcon /></Checkpoint>, "ds-checkpoint ds-checkpoint--active x"],
    ["non-boolean active reads as inactive", () => <Checkpoint active={"yes" as CheckpointProps["active"]} class="x"><CheckpointIcon /></Checkpoint>, "ds-checkpoint x"],
    ["numeric active reads as inactive", () => <Checkpoint active={1 as CheckpointProps["active"]} class="x"><CheckpointIcon /></Checkpoint>, "ds-checkpoint x"],
    ["blank class adds nothing", () => <Checkpoint class="   "><CheckpointIcon /></Checkpoint>, "ds-checkpoint"],
    ["padded class is trimmed", () => <Checkpoint class="  mine  "><CheckpointIcon /></Checkpoint>, "ds-checkpoint mine"],
    ["no children draw no checkpoint or rule", () => <Checkpoint />, null],
    ["blank children draw no checkpoint or rule", () => <Checkpoint>{"   "}</Checkpoint>, null],
  ])("%s", (_, ui, want) => {
    const { container } = mount(ui);
    const el = container.querySelector(".ds-checkpoint");
    expect(el?.getAttribute("class") ?? null).toBe(want);
  });

  // Blank sub-parts draw nothing (or fall back, for the icon); a blank tooltip opens nothing,
  // and a blank trigger with no name draws no empty button.
  it.each<[string, () => JSX.Element, (c: Element) => boolean]>([
    ["blank icon children draw the default bookmark", () => <Checkpoint><CheckpointIcon>{"   "}</CheckpointIcon></Checkpoint>, (c) => !!c.querySelector(".ds-checkpoint__icon svg")],
    ["custom icon replaces the default", () => <Checkpoint><CheckpointIcon><b id="c">!</b></CheckpointIcon></Checkpoint>, (c) => !!c.querySelector(".ds-checkpoint__icon #c") && !c.querySelector(".ds-checkpoint__icon svg")],
    ["blank label draws no label", () => <Checkpoint><CheckpointLabel>{"   "}</CheckpointLabel></Checkpoint>, (c) => !c.querySelector(".ds-checkpoint__label")],
    ["usable label draws its text", () => <Checkpoint><CheckpointLabel>10:02</CheckpointLabel></Checkpoint>, (c) => c.querySelector(".ds-checkpoint__label")!.textContent === "10:02"],
    ["blank tooltip draws no tooltip wrapper", () => <Checkpoint><CheckpointTrigger tooltip={"   "}>Restore</CheckpointTrigger></Checkpoint>, (c) => !!c.querySelector("button") && !c.querySelector(".ds-tooltip-trigger")],
    ["usable tooltip wraps the trigger", () => <Checkpoint><CheckpointTrigger tooltip="Restore">Restore</CheckpointTrigger></Checkpoint>, (c) => !!c.querySelector(".ds-tooltip-trigger button")],
    ["blank trigger with no name draws no button", () => <Checkpoint><CheckpointTrigger>{"   "}</CheckpointTrigger></Checkpoint>, (c) => !c.querySelector("button")],
    ["blank trigger named by aria-label draws a button", () => <Checkpoint><CheckpointTrigger aria-label="Restore">{"   "}</CheckpointTrigger></Checkpoint>, (c) => c.querySelector("button")?.getAttribute("aria-label") === "Restore"],
  ])("%s", (_, ui, check) => {
    const { container } = mount(ui);
    expect(check(container)).toBe(true);
  });

  it("label gives up width and breaks words; icon, trigger and rule stay inside a narrow host", () => {
    useStyles("packages/core/src/components/ai/Checkpoint.css");
    const { container } = mount(() => (
      <>
        <Checkpoint><CheckpointIcon /><CheckpointLabel>LongLabel</CheckpointLabel><CheckpointTrigger tooltip="Restore">Restore</CheckpointTrigger></Checkpoint>
        <Checkpoint><CheckpointIcon /><CheckpointLabel>LongLabel</CheckpointLabel><CheckpointTrigger>Restore</CheckpointTrigger></Checkpoint>
      </>
    ));
    const [withTip, bare] = container.querySelectorAll(".ds-checkpoint");
    const root = getComputedStyle(withTip);
    expect([root.maxWidth, root.minWidth]).toEqual(["100%", "0px"]);
    const label = getComputedStyle(withTip.querySelector(".ds-checkpoint__label")!);
    expect([label.flexShrink, label.minWidth, label.overflowWrap]).toEqual(["1", "0px", "anywhere"]);
    const trigger = getComputedStyle(withTip.querySelector(".ds-tooltip-trigger")!);
    expect([trigger.flexShrink, trigger.flexBasis]).toEqual(["0", "auto"]);
    expect(getComputedStyle(bare.querySelector("button")!).flexShrink).toBe("0");
    expect(getComputedStyle(withTip.querySelector(".ds-checkpoint__rule")!).minWidth).toBe("0px");
  });
});
