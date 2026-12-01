import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons";
import { Button, type ButtonProps } from "../Button";
import "./Confirmation.css";

export type ConfirmationState = "approval-requested" | "approved" | "denied";

export interface ConfirmationProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Current approval state; parts show or hide themselves accordingly. */
  state?: ConfirmationState;
}

/** Root: asks the user to approve or deny a tool call. Parts react to `state` via CSS. */
export function Confirmation(props: ConfirmationProps) {
  const rest = omit(props, "state", "class", "children");
  return (
    <div role="group" {...rest} class={["ds-confirmation", props.class]}
      data-state={props.state ?? "approval-requested"}>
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
  return <div {...rest} class={["ds-confirmation__body", "ds-confirmation__request", props.class]}>{props.children}</div>;
}

/** Shown only after approval. */
export function ConfirmationAccepted(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} role="status" class={["ds-confirmation__body", "ds-confirmation__accepted", props.class]}>
      <Icon name="check" size="xs" />
      <span>{props.children}</span>
    </div>
  );
}

/** Shown only after denial. */
export function ConfirmationRejected(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} role="status" class={["ds-confirmation__body", "ds-confirmation__rejected", props.class]}>
      <Icon name="x" size="xs" />
      <span>{props.children}</span>
    </div>
  );
}

/** Button row; only shown while approval is requested. */
export function ConfirmationActions(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={["ds-confirmation__actions", props.class]}>{props.children}</div>;
}

export function ConfirmationAction(props: ButtonProps) {
  return <Button size="sm" {...props} />;
}
