import { createEffect, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { check, x } from "../../icons/glyphs";
import { Button, type ButtonProps } from "../Button";
import { callHandler } from "../callHandler";
import { createLastFocus } from "../lastFocus";
import "./Confirmation.css";

export type ConfirmationState = "approval-requested" | "approved" | "denied";

export interface ConfirmationProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Current approval state; parts show or hide themselves accordingly. */
  state?: ConfirmationState;
}

/** The part each state shows (the stylesheet hides the others). */
const SHOWN: Record<ConfirmationState, string> = {
  "approval-requested": ".ds-confirmation__request, .ds-confirmation__actions",
  approved: ".ds-confirmation__accepted",
  denied: ".ds-confirmation__rejected",
};

/**
 * Root: asks the user to approve or deny a tool call. Parts react to `state` via CSS. When the state changes under
 * focus (Approve or Deny hides itself; a Reset button goes away), focus moves to the part now shown: the outcome, or the
 * request.
 */
export function Confirmation(props: ConfirmationProps) {
  const rest = omit(props, "state", "class", "children", "ref", "onFocusIn", "onFocusOut");
  const state = () => props.state ?? "approval-requested";
  let root!: HTMLDivElement;
  const focus = createLastFocus();
  createEffect(state, (s) => {
    const a = document.activeElement, last = focus.get();
    const hidden = !!a && root.contains(a) && !a.closest(SHOWN[s]) && !!a.closest(".ds-confirmation__body, .ds-confirmation__actions");
    const removed = (!a || a === document.body) && !!last && !last.isConnected;
    // The part now shown, or the group itself when the consumer left that part out.
    if (hidden || removed) (root.querySelector<HTMLElement>(SHOWN[s].split(",")[0]) ?? root).focus();
  }, { defer: true });
  return (
    <div role="group" tabindex={-1} {...rest} ref={[(el: HTMLDivElement) => { root = el; }, props.ref]}
      class={["ds-confirmation", props.class]} data-state={state()}
      // The caller's own focus handlers run too, after the tracking.
      onFocusIn={(e) => { focus.onFocusIn(e); callHandler(props.onFocusIn, e); }}
      onFocusOut={(e) => { focus.onFocusOut(e); callHandler(props.onFocusOut, e); }}>
      {props.children}
    </div>
  );
}

export function ConfirmationTitle(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={["ds-confirmation__title", props.class]}>{props.children}</div>;
}

/** Shown only while approval is requested. */
export function ConfirmationRequest(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div tabindex={-1} {...rest} class={["ds-confirmation__body", "ds-confirmation__request", props.class]}>{props.children}</div>;
}

/** Status line with a leading icon, shared by the accepted and rejected parts. */
function ConfirmationOutcome(props: JSX.HTMLAttributes<HTMLDivElement> & { kind: "accepted" | "rejected" }) {
  const rest = omit(props, "kind", "class", "children");
  return (
    <div tabindex={-1} {...rest} role="status" class={["ds-confirmation__body", `ds-confirmation__${props.kind}`, props.class]}>
      <Icon name={props.kind === "accepted" ? "check" : "x"} fallback={props.kind === "accepted" ? check : x} size="xs" />
      <span>{props.children}</span>
    </div>
  );
}

/** Shown only after approval. */
export function ConfirmationAccepted(props: JSX.HTMLAttributes<HTMLDivElement>) {
  return <ConfirmationOutcome {...props} kind="accepted" />;
}

/** Shown only after denial. */
export function ConfirmationRejected(props: JSX.HTMLAttributes<HTMLDivElement>) {
  return <ConfirmationOutcome {...props} kind="rejected" />;
}

/** Button row; only shown while approval is requested. */
export function ConfirmationActions(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={["ds-confirmation__actions", props.class]}>{props.children}</div>;
}

export function ConfirmationAction(props: ButtonProps) {
  return <Button size="sm" {...props} />;
}
