import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { htmlTheme, useTheme, type Theme } from "./ThemeSwitcher";
import "./ThemeToggle.css";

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
