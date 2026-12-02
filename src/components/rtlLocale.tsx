import { I18nProvider } from "@kobalte/core/i18n";
import type { JSX } from "@solidjs/web";
import { useOverlayDir } from "./overlayDir";

/**
 * Tells Kobalte primitives (submenu placement, arrow keys, popper alignment) to use RTL when needed.
 * Kept out of overlayDir so the components that only need direction helpers never load Kobalte.
 */
export function RtlLocale(props: { children?: JSX.Element }) {
  const dir = useOverlayDir();
  return <I18nProvider locale={dir() === "rtl" ? "ar" : undefined}>{props.children}</I18nProvider>;
}
