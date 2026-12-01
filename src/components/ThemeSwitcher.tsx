import { createSignal, omit, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./ThemeSwitcher.css";

export type Theme = "light" | "system" | "dark";

export interface ThemeSwitcherProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Initial theme (uncontrolled). Defaults to the current `data-theme` on <html>, else "system". */
  defaultValue?: Theme;
  onChange?: (theme: Theme) => void;
}

const OPTIONS: { value: Theme; label: string; icon: string }[] = [
  { value: "light", label: "Light", icon: "☀" },
  { value: "system", label: "System", icon: "◐" },
  { value: "dark", label: "Dark", icon: "☾" },
];

/** Applies the theme to <html data-theme>. "system" follows prefers-color-scheme. */
function apply(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

/** Mounted switchers, so that picking a theme in one (e.g. a docs demo) updates the others (e.g. the header). */
const mounted = new Set<(theme: Theme) => void>();

/** Three-way theme picker (light / system / dark) that sets `data-theme` on the document. */
export function ThemeSwitcher(props: ThemeSwitcherProps) {
  const rest = omit(props, "defaultValue", "onChange", "class");
  const [value, setValue] = createSignal<Theme>(props.defaultValue ?? ((document.documentElement.dataset.theme as Theme | undefined) === "dark" || document.documentElement.dataset.theme === "light" ? (document.documentElement.dataset.theme as Theme) : "system"));
  const sync = (v: Theme) => { if (v !== value()) { setValue(v); props.onChange?.(v); } };
  mounted.add(sync);
  onCleanup(() => mounted.delete(sync));
  const select = (v: Theme) => {
    setValue(v);
    apply(v);
    props.onChange?.(v);
    for (const other of mounted) if (other !== sync) other(v);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl";
    const step = (rtl ? e.key === "ArrowLeft" : e.key === "ArrowRight") || e.key === "ArrowDown" ? 1 : (rtl ? e.key === "ArrowRight" : e.key === "ArrowLeft") || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = OPTIONS[(OPTIONS.findIndex((o) => o.value === value()) + step + OPTIONS.length) % OPTIONS.length].value;
    select(next);
    ((e.currentTarget as HTMLElement).querySelector(`[data-value="${next}"]`) as HTMLElement).focus();
  };
  return (
    <div {...rest} role="radiogroup" aria-label={props["aria-label"] ?? "Theme"} class={["ds-theme", props.class]} onKeyDown={onKeyDown}>
      {OPTIONS.map((o) => (
        <button type="button" role="radio" data-value={o.value} aria-checked={value() === o.value ? "true" : "false"} aria-label={o.label} title={o.label}
          tabindex={value() === o.value ? 0 : -1} class="ds-theme__option" onClick={() => select(o.value)}>
          <span aria-hidden="true">{o.icon}</span>
        </button>
      ))}
    </div>
  );
}
