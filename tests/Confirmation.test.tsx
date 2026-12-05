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
  // Found by Bombadil (focusNotDropped in tests/bombadil/shared.ts): the pressed action was hidden with focus on it.
  it("Approve or Deny moves focus to the outcome; back to a request, focus goes to the request", async () => {
    const [s, setS] = createSignal<"approval-requested" | "approved" | "denied">("approval-requested");
    const { container, user } = mount(() => (
      <Confirmation state={s()}>
        <ConfirmationRequest>Asking</ConfirmationRequest>
        <ConfirmationAccepted>Yes</ConfirmationAccepted>
        <ConfirmationRejected>No</ConfirmationRejected>
        <ConfirmationActions>
          <ConfirmationAction onClick={() => setS("denied")}>Deny</ConfirmationAction>
          <ConfirmationAction onClick={() => setS("approved")}>Approve</ConfirmationAction>
        </ConfirmationActions>
        {s() !== "approval-requested" && <button onClick={() => setS("approval-requested")}>Reset</button>}
      </Confirmation>
    ));
    const button = (t: string) => [...container.querySelectorAll("button")].find((b) => b.textContent === t)!;
    await user.click(button("Approve"));
    await settle();
    expect(document.activeElement).toBe(container.querySelector(".ds-confirmation__accepted"));
    await user.click(button("Reset"));
    await settle();
    expect(document.activeElement).toBe(container.querySelector(".ds-confirmation__request"));
    await user.click(button("Deny"));
    await settle();
    expect(document.activeElement).toBe(container.querySelector(".ds-confirmation__rejected"));
  });
  it("a state change from outside leaves focus alone", async () => {
    const [s, setS] = createSignal<"approval-requested" | "approved">("approval-requested");
    const { container } = mount(() => (
      <><input aria-label="Elsewhere" /><Confirmation state={s()}><ConfirmationAccepted>Yes</ConfirmationAccepted></Confirmation></>
    ));
    const input = container.querySelector("input")!;
    input.focus();
    setS("approved");
    await settle();
    expect(document.activeElement).toBe(input);
  });
  it("passes ref through, also as an array", () => {
    let a: HTMLDivElement | undefined, b: HTMLDivElement | undefined;
    mount(() => <Confirmation ref={[(el: HTMLDivElement) => { a = el; }, (el: HTMLDivElement) => { b = el; }]} />);
    expect(a?.classList.contains("ds-confirmation")).toBe(true);
    expect(b).toBe(a);
  });
  it("calls the caller's own onFocusIn and onFocusOut", async () => {
    const onIn = vi.fn(), onOut = vi.fn();
    const { container, user } = mount(() => (
      <><Confirmation onFocusIn={onIn} onFocusOut={onOut}><ConfirmationActions><ConfirmationAction>Approve</ConfirmationAction></ConfirmationActions></Confirmation><button>After</button></>
    ));
    await user.click(container.querySelector<HTMLButtonElement>(".ds-confirmation button")!);
    await user.click([...container.querySelectorAll("button")].find((b) => b.textContent === "After")!);
    expect(onIn).toHaveBeenCalledTimes(1);
    expect(onOut).toHaveBeenCalledTimes(1);
  });
});
