import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import {
  Confirmation, ConfirmationTitle, ConfirmationRequest, ConfirmationAccepted, ConfirmationRejected,
  ConfirmationActions, ConfirmationAction,
} from "../src/components/ai/Confirmation";

const ui = (state?: any) => (
  <Confirmation state={state}>
    <ConfirmationTitle>Run?</ConfirmationTitle>
    <ConfirmationRequest>Asking</ConfirmationRequest>
    <ConfirmationAccepted>Yes</ConfirmationAccepted>
    <ConfirmationRejected>No</ConfirmationRejected>
    <ConfirmationActions><ConfirmationAction>Approve</ConfirmationAction></ConfirmationActions>
  </Confirmation>
);

describe("Confirmation", () => {
  it("defaults to approval-requested, a group, clean class", () => {
    const { container } = mount(() => ui());
    const el = container.querySelector(".ds-confirmation")!;
    expect(el.getAttribute("data-state")).toBe("approval-requested");
    expect(el.getAttribute("role")).toBe("group");
    expect(el.getAttribute("class")).toBe("ds-confirmation");
  });
  it("state is reactive and reflected in data-state", async () => {
    const [s, setS] = createSignal<"approved" | "denied">("approved");
    const { container } = mount(() => <Confirmation state={s()} />);
    const el = container.querySelector(".ds-confirmation")!;
    expect(el.getAttribute("data-state")).toBe("approved");
    setS("denied");
    await settle();
    expect(el.getAttribute("data-state")).toBe("denied");
  });
  it("accepted/rejected are status regions; icons hidden", () => {
    const { container } = mount(() => ui("approved"));
    for (const c of [".ds-confirmation__accepted", ".ds-confirmation__rejected"]) {
      const e = container.querySelector(c)!;
      expect(e.getAttribute("role")).toBe("status");
      expect(e.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    }
  });
  it("action is a small button wired to onClick", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ConfirmationAction onClick={fn}>Go</ConfirmationAction>);
    await user.click(container.querySelector("button")!);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
