import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Button } from "../packages/core/src/components/Button";
import { TextField } from "../packages/core/src/components/TextField";
import { NativeSelect } from "../packages/core/src/components/NativeSelect";

/**
 * Buttons and single-line fields share the `--ds-control-height-*` tokens, so a Button sits level with the field
 * beside it in a form. jsdom does no layout: this checks the declared heights, not rendered boxes.
 */
describe("control heights", () => {
  const sizes = ["sm", "md", "lg"] as const;
  const expected = { sm: "32px", md: "40px", lg: "48px" };
  it.each(sizes)("%s: Button min-height = TextField and NativeSelect min-height", (size) => {
    useStyles("packages/core/src/components/Button.css", "packages/core/src/components/input-base.css", "packages/core/src/components/TextField.css", "packages/core/src/components/NativeSelect.css");
    const { container } = mount(() => <>
      <Button size={size}>Save</Button>
      <TextField label="Name" size={size} />
      <NativeSelect aria-label="Plan" size={size} options={[{ value: "a", label: "A" }]} />
    </>);
    // min-height, not height: a single-line button still renders at the control height, and a label that
    // wraps in a narrow host grows the button instead of clipping (see Button styles).
    expect(getComputedStyle(container.querySelector(".ds-btn")!).minHeight).toBe(expected[size]);
    expect(getComputedStyle(container.querySelector(".ds-btn")!).height).toBe("auto");
    expect(getComputedStyle(container.querySelector(".ds-btn")!).boxSizing).toBe("border-box");
    expect(getComputedStyle(container.querySelector(".ds-textfield__control")!).minHeight).toBe(expected[size]);
    expect(getComputedStyle(container.querySelector(".ds-native-select__select")!).minHeight).toBe(expected[size]);
  });
  it("the TextField input fills the control instead of adding its own vertical padding", () => {
    useStyles("packages/core/src/components/input-base.css", "packages/core/src/components/TextField.css");
    const { container } = mount(() => <TextField label="Name" />);
    const s = getComputedStyle(container.querySelector("input")!);
    expect(s.paddingTop).toBe("0px");
    expect(s.minHeight).toBe("0px");
    expect(s.alignSelf).toBe("stretch");
  });
});
