import { Toast as KToast, toaster } from "@kobalte/core/toast";
import type { JSX } from "@solidjs/web";
import "./Toast.css";
import { Icon } from "../icons";
import { Button } from "./Button";
import { useOverlayDir } from "./overlayDir";

export type ToastType = "default" | "success" | "error" | "info" | "warning";

export interface ToastProps {
  title?: JSX.Element;
  description?: JSX.Element;
  type?: ToastType;
  /** Optional action button label. */
  action?: string;
  onAction?: () => void;
  /** Auto-dismiss delay in ms (default 5000). */
  duration?: number;
}

interface ToastViewProps extends ToastProps {
  toastId: number;
}

function ToastView(props: ToastViewProps) {
  return (
    <KToast
      toastId={props.toastId}
      duration={props.duration}
      class={`ds-toast ds-toast--${props.type ?? "default"}`}
    >
      <div class="ds-toast__body">
        {props.title && <KToast.Title class="ds-toast__title">{props.title}</KToast.Title>}
        {props.description && <KToast.Description class="ds-toast__description">{props.description}</KToast.Description>}
      </div>
      {props.action && (
        <Button
          variant="secondary"
          size="sm"
          class="ds-toast__action"
          onClick={() => {
            props.onAction?.();
            toaster.dismiss(props.toastId);
          }}
        >
          {props.action}
        </Button>
      )}
      <KToast.CloseButton class="ds-toast__close" aria-label="Dismiss"><Icon name="x" size="xs" /></KToast.CloseButton>
    </KToast>
  );
}

/** Mount once near the app root. Renders toasts created via `toast.show`. */
export function Toaster(props: { class?: string }) {
  const dir = useOverlayDir();
  return (
    <KToast.Region class={["ds-toast-region", props.class]} limit={5} dir={dir()} swipeDirection={dir() === "rtl" ? "left" : "right"}>
      <KToast.List class="ds-toast-list" />
    </KToast.Region>
  );
}

function show(options: ToastProps | string): number {
  const p: ToastProps = typeof options === "string" ? { title: options } : options;
  return toaster.show((t) => <ToastView toastId={t.toastId} {...p} />);
}

/** Imperative helper: `toast.show("Saved")`, `toast.success(...)`, `toast.dismiss(id)`. */
export const toast = {
  show,
  success: (o: ToastProps | string) => show({ ...(typeof o === "string" ? { title: o } : o), type: "success" }),
  error: (o: ToastProps | string) => show({ ...(typeof o === "string" ? { title: o } : o), type: "error" }),
  info: (o: ToastProps | string) => show({ ...(typeof o === "string" ? { title: o } : o), type: "info" }),
  warning: (o: ToastProps | string) => show({ ...(typeof o === "string" ? { title: o } : o), type: "warning" }),
  dismiss: (id: number) => toaster.dismiss(id),
  clear: () => toaster.clear(),
};
