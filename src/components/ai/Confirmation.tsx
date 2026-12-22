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
  /** Current approval state; parts show or hide themselves accordingly. Default "approval-requested"; any other value reads as "approval-requested". */
  state?: ConfirmationState;
}

const states = ["approval-requested", "approved", "denied"] as const;

/** Only a non-blank string counts as `class`, so `class={123}` draws nothing instead of a `123` class. */
const cleanClass = (value: unknown): string | undefined => (typeof value === "string" && value.trim() ? value : undefined);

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
  // An unknown state has no hiding rule for any part, so it would draw a blank card; read it as the default.
  const state = () => ((states as readonly string[]).includes(props.state ?? "") ? props.state : "approval-requested") as ConfirmationState;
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
      class={["ds-confirmation", cleanClass(props.class)]} data-state={state()}
      onFocusIn={(e) => { focus.onFocusIn(e); callHandler(props.onFocusIn, e); }}
      onFocusOut={(e) => { focus.onFocusOut(e); callHandler(props.onFocusOut, e); }}>
      {props.children}
    </div>
  );
}

export function ConfirmationTitle(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={["ds-confirmation__title", cleanClass(props.class)]}>{props.children}</div>;
}

/** Shown only while approval is requested. */
export function ConfirmationRequest(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div tabindex={-1} {...rest} class={["ds-confirmation__body", "ds-confirmation__request", cleanClass(props.class)]}>{props.children}</div>;
}

/** Status line with a leading icon, shared by the accepted and rejected parts. */
function ConfirmationOutcome(props: JSX.HTMLAttributes<HTMLDivElement> & { kind: "accepted" | "rejected" }) {
  const rest = omit(props, "kind", "class", "children");
  return (
    <div tabindex={-1} {...rest} role="status" class={["ds-confirmation__body", `ds-confirmation__${props.kind}`, cleanClass(props.class)]}>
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
  return <div {...rest} class={["ds-confirmation__actions", cleanClass(props.class)]}>{props.children}</div>;
}

export function ConfirmationAction(props: ButtonProps) {
  // Spread first, then the sanitized size/variant: a bogus value must read as the declared "sm"/"primary"
  // instead of falling through to Button's "md" default.
  const size = (["sm", "md", "lg"] as readonly string[]).includes(props.size ?? "") ? props.size : "sm";
  const variant = (["primary", "secondary", "ghost", "danger"] as readonly string[]).includes(props.variant ?? "") ? props.variant : "primary";
  return <Button {...props} size={size} variant={variant} />;
}
