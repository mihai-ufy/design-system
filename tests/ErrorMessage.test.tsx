import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { ErrorMessage, type ErrorMessageProps } from "../packages/core/src/components/ErrorMessage";

/** The <p> as drawn (or null when blank children draw nothing): alert role, size class, forwarded id/class, hidden icon. */
const look = (c: HTMLElement) => {
  const p = c.querySelector("p");
  if (!p) return null;
  return {
    role: p.getAttribute("role"),
    text: p.querySelector(".ds-error-message__text")!.textContent,
    className: p.className.trim(),
    id: p.id || null,
    hasSize: p.hasAttribute("size"),
    iconHidden: p.querySelector("svg")!.getAttribute("aria-hidden"),
  };
};

describe("ErrorMessage", () => {
  it.each<[Partial<ErrorMessageProps>, ReturnType<typeof look>]>([
    // Default size, announced as an alert, icon hidden from assistive tech.
    [{ children: "Required" }, { role: "alert", text: "Required", className: "ds-error-message ds-error-message--sm", id: null, hasSize: false, iconHidden: "true" }],
    [{ size: "md", children: "x" }, { role: "alert", text: "x", className: "ds-error-message ds-error-message--md", id: null, hasSize: false, iconHidden: "true" }],
    // An unknown size has no stylesheet; it reads as sm instead of drawing unstyled.
    [{ size: "lg" as ErrorMessageProps["size"], children: "x" }, { role: "alert", text: "x", className: "ds-error-message ds-error-message--sm", id: null, hasSize: false, iconHidden: "true" }],
    // An explicit role is kept; class and id merge through.
    [{ role: "status", id: "err", class: "c", children: "Bad" }, { role: "status", text: "Bad", className: "ds-error-message ds-error-message--sm c", id: "err", hasSize: false, iconHidden: "true" }],
    // Blank children draw nothing, not an empty alert with a lone icon.
    [{ children: "" }, null],
    [{ children: "   " }, null],
    [{}, null],
  ])("renders %j", (props, expected) => {
    expect(look(mount(() => <ErrorMessage {...props} />).container)).toEqual(expected);
  });

  it("id works for aria-describedby linking", () => {
    const { container } = mount(() => (
      <div><input aria-describedby="err" /><ErrorMessage id="err">Bad</ErrorMessage></div>
    ));
    const input = container.querySelector("input")!;
    expect(document.getElementById(input.getAttribute("aria-describedby")!)!.textContent).toBe("Bad");
  });

  it("danger-text color and breaking text in a narrow host", () => {
    useStyles("packages/core/src/components/ErrorMessage.css");
    const { container } = mount(() => <ErrorMessage>Bad</ErrorMessage>);
    // --ds-danger-text (6.5:1 on white), where --ds-danger itself is 3.8:1 and fails AA.
    expect(getComputedStyle(container.querySelector("p")!).color).toBe("rgb(185, 28, 28)");
    // The text is the flex item that gives up width, so a long word breaks instead of overflowing.
    const text = getComputedStyle(container.querySelector(".ds-error-message__text")!);
    expect([text.minWidth, text.overflowWrap]).toEqual(["0px", "anywhere"]);
  });
});
