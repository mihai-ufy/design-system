import { createSignal, omit, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import { syncThemeColor } from "../theme/theme";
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

/**
 * Applies the theme to <html data-theme>. "system" follows prefers-color-scheme.
 * Transitions are paused for one frame so every surface flips at once instead of fading at
 * different speeds, and `<meta name="theme-color">` (if the page has one) follows the surface
 * colour so the phone's browser bar matches the page.
 */
function apply(theme: Theme) {
  const root = document.documentElement;
  const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const pause = document.createElement("style");
  pause.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(pause);
  root.dataset.theme = dark ? "dark" : "light";
  syncThemeColor();
  void getComputedStyle(document.body).opacity; // flush styles while transitions are off
  requestAnimationFrame(() => pause.remove());
}

/** Mounted switchers and toggles, so that picking a theme in one (e.g. a docs demo) updates the others (e.g. the header). */
const mounted = new Set<(theme: Theme) => void>();

function useTheme(initial: Theme, onChange?: (theme: Theme) => void) {
  const [value, setValue] = createSignal<Theme>(initial);
  const sync = (v: Theme) => { if (v !== value()) { setValue(v); onChange?.(v); } };
  mounted.add(sync);
  onCleanup(() => mounted.delete(sync));
  const select = (v: Theme) => {
    setValue(v);
    apply(v);
    onChange?.(v);
    for (const other of mounted) if (other !== sync) other(v);
  };
  return [value, select] as const;
}

const htmlTheme = () => {
  const t = document.documentElement.dataset.theme;
  return t === "dark" || t === "light" ? t : undefined;
};

/** Three-way theme picker (light / system / dark) that sets `data-theme` on the document. */
export function ThemeSwitcher(props: ThemeSwitcherProps) {
  const rest = omit(props, "defaultValue", "onChange", "class");
  const [value, select] = useTheme(props.defaultValue ?? htmlTheme() ?? "system", (v) => props.onChange?.(v));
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

export interface ThemeToggleProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "onClick"> {
  /** Called with the new theme ("light" or "dark") after each toggle, also when another mounted switcher changes it. */
  onChange?: (theme: Theme) => void;
}

/**
 * One-tap light/dark toggle: a single icon button for tight headers (phones). Flips the theme
 * that is showing now, so from "system" it goes to the opposite of what the OS shows.
 */
export function ThemeToggle(props: ThemeToggleProps) {
  const rest = omit(props, "onChange", "class");
  const [value, select] = useTheme(htmlTheme() ?? "system", (v) => props.onChange?.(v));
  // `value` tracks other switchers; the html attribute is the truth for what is on screen.
  const isDark = () => (value(), document.documentElement.dataset.theme === "dark");
  const label = () => (isDark() ? "Switch to light theme" : "Switch to dark theme");
  return (
    <button {...rest} type="button" class={["ds-theme-toggle", props.class]} aria-label={props["aria-label"] ?? label()} title={props.title ?? label()}
      onClick={() => select(isDark() ? "light" : "dark")}>
      <svg class="ds-theme-toggle__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3v18M12 9l4.65-4.65M12 14.3l7.37-7.37M12 19.6l8.85-8.85" />
      </svg>
    </button>
  );
}
