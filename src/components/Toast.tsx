import { Toast as KToast, toaster } from "@kobalte/core/toast";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { x } from "../icons/glyphs";
import { Button } from "./Button";
import { useOverlayDir } from "./overlayDir";
import "./Toast.css";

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
      class={["ds-toast", `ds-toast--${props.type ?? "default"}`]}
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
      <KToast.CloseButton class="ds-toast__close" aria-label="Dismiss"><Icon name="x" fallback={x} size="xs" /></KToast.CloseButton>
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

const toProps = (o: ToastProps | string): ToastProps => (typeof o === "string" ? { title: o } : o);

function show(options: ToastProps | string): number {
  const p = toProps(options);
  return toaster.show((t) => <ToastView toastId={t.toastId} {...p} />);
}

const typed = (type: ToastType) => (o: ToastProps | string) => show({ ...toProps(o), type });

/** Imperative helper: `toast.show("Saved")`, `toast.success(...)`, `toast.dismiss(id)`. */
export const toast = {
  show,
  success: typed("success"),
  error: typed("error"),
  info: typed("info"),
  warning: typed("warning"),
  dismiss: (id: number) => toaster.dismiss(id),
  clear: () => toaster.clear(),
};
