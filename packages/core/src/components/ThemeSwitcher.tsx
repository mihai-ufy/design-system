import { createSignal, omit, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import { syncThemeColor } from "../theme/theme";
import "./ThemeSwitcher.css";
import { Icon } from "@neaguio/design-system-icons/Icon";
import type { IconName } from "@neaguio/design-system-icons/types";
import { monitor, moon, sun } from "@neaguio/design-system-icons/glyphs";
import { isRtl } from "./roving";

export type Theme = "light" | "system" | "dark";

export interface ThemeSwitcherProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /**
   * Option checked at mount (uncontrolled). Defaults to the current `data-theme` on <html> when it is "light" or "dark",
   * else "system". An unknown value reads as unset, so it falls back the same way. Mounting doesn't apply it:
   * `data-theme` only changes when an option is picked.
   */
  defaultValue?: Theme;
  /** Called with the theme on each pick, also of the option already checked, and when another mounted switcher or toggle changes it. */
  onChange?: (theme: Theme) => void;
}

const OPTIONS: { value: Theme; label: string; icon: IconName; glyph: string }[] = [
  { value: "light", label: "Light", icon: "sun", glyph: sun },
  { value: "system", label: "System", icon: "monitor", glyph: monitor },
  { value: "dark", label: "Dark", icon: "moon", glyph: moon },
];

/**
 * Applies the theme to <html data-theme>. "system" reads prefers-color-scheme once, now; later OS changes are not followed.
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

/** Three-way theme picker (light / system / dark) that sets `data-theme` ("light" or "dark") on <html> when an option is picked. */
const isTheme = (v: unknown): v is Theme => v === "light" || v === "system" || v === "dark";
const nonBlank = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

export function ThemeSwitcher(props: ThemeSwitcherProps) {
  const rest = omit(props, "defaultValue", "onChange", "class");
  // An unknown defaultValue matches no option, leaving none checked or tabbable; read it as unset.
  const initial = () => (isTheme(props.defaultValue) ? props.defaultValue : htmlTheme() ?? "system");
  const [value, select] = useTheme(initial(), (v) => props.onChange?.(v));
  const onKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (e) => {
    const rtl = isRtl(e.currentTarget);
    const fwd = rtl ? "ArrowLeft" : "ArrowRight", back = rtl ? "ArrowRight" : "ArrowLeft";
    const step = e.key === fwd || e.key === "ArrowDown" ? 1 : e.key === back || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    // From the radio that has focus (it can be an unchecked one: the theme changed elsewhere while it had focus),
    // else from the checked one.
    const from = (e.target as HTMLElement).closest<HTMLElement>("[data-value]")?.dataset.value ?? value();
    const next = OPTIONS[(OPTIONS.findIndex((o) => o.value === from) + step + OPTIONS.length) % OPTIONS.length].value;
    select(next);
    e.currentTarget.querySelector<HTMLElement>(`[data-value="${next}"]`)?.focus();
  };
  return (
    <div {...rest} role="radiogroup" aria-label={nonBlank(props["aria-label"]) ? props["aria-label"] : "Theme"} class={["ds-theme", props.class]} onKeyDown={onKeyDown}>
      {OPTIONS.map((o) => (
        <button type="button" role="radio" data-value={o.value} aria-checked={value() === o.value ? "true" : "false"} aria-label={o.label} title={o.label}
          tabindex={value() === o.value ? 0 : -1} class="ds-theme__option" onClick={() => select(o.value)}>
          <Icon name={o.icon} fallback={o.glyph} size="sm" />
        </button>
      ))}
    </div>
  );
}

export interface ThemeToggleProps extends Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "onClick"> {
  /**
   * Called with the new theme ("light" or "dark") after each tap, and with another mounted switcher's pick (which can be
   * "system") when it changes the theme.
   */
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
  const ariaLabel = () => (nonBlank(props["aria-label"]) ? props["aria-label"] : label());
  return (
    <button {...rest} type="button" class={["ds-theme-toggle", props.class]} aria-label={ariaLabel()} title={nonBlank(props.title) ? props.title : ariaLabel()}
      onClick={() => select(isDark() ? "light" : "dark")}>
      {/* Shows the theme a tap switches to. */}
      <Icon name={isDark() ? "sun" : "moon"} fallback={isDark() ? sun : moon} size={18} class="ds-theme-toggle__icon" />
    </button>
  );
}
