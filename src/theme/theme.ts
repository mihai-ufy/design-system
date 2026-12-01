/**
 * Theme engine: a small config -> CSS custom properties.
 * `themeToCss` returns a stylesheet you can paste into your app; `applyTheme` injects it live.
 */
export interface BasePalette {
  bg: string; bgAlt: string; surface: string; border: string; text: string; textSecondary: string; neutral: string;
}
export interface BaseColor { name: string; light: BasePalette; dark: BasePalette }

export const BASES: BaseColor[] = [
  { name: "Neutral",
    light: { bg: "#fafafa", bgAlt: "#f3f3f5", surface: "#ffffff", border: "#e8e8ec", text: "#0a0a0a", textSecondary: "#6b6b6b", neutral: "#9c9c9c" },
    dark: { bg: "#0a0a0b", bgAlt: "#1a1a1d", surface: "#131315", border: "#26262b", text: "#f4f4f5", textSecondary: "#a1a1aa", neutral: "#71717a" } },
  { name: "Slate",
    light: { bg: "#f8fafc", bgAlt: "#f1f5f9", surface: "#ffffff", border: "#e2e8f0", text: "#0f172a", textSecondary: "#64748b", neutral: "#94a3b8" },
    dark: { bg: "#0b1120", bgAlt: "#1e293b", surface: "#111827", border: "#263248", text: "#f1f5f9", textSecondary: "#94a3b8", neutral: "#64748b" } },
  { name: "Stone",
    light: { bg: "#fafaf9", bgAlt: "#f5f5f4", surface: "#ffffff", border: "#e7e5e4", text: "#1c1917", textSecondary: "#78716c", neutral: "#a8a29e" },
    dark: { bg: "#0c0a09", bgAlt: "#1c1917", surface: "#171413", border: "#292524", text: "#fafaf9", textSecondary: "#a8a29e", neutral: "#78716c" } },
  { name: "Zinc",
    light: { bg: "#fafafa", bgAlt: "#f4f4f5", surface: "#ffffff", border: "#e4e4e7", text: "#18181b", textSecondary: "#71717a", neutral: "#a1a1aa" },
    dark: { bg: "#09090b", bgAlt: "#1f1f23", surface: "#141416", border: "#27272a", text: "#fafafa", textSecondary: "#a1a1aa", neutral: "#71717a" } },
];

export const ACCENTS: { name: string; value: string }[] = [
  { name: "Indigo", value: "#6366f1" }, { name: "Blue", value: "#3b82f6" }, { name: "Violet", value: "#8b5cf6" },
  { name: "Pink", value: "#ec4899" }, { name: "Red", value: "#ef4444" }, { name: "Orange", value: "#f97316" },
  { name: "Green", value: "#16a34a" }, { name: "Teal", value: "#0d9488" }, { name: "Black", value: "#18181b" },
];

export const FONTS: { name: string; value: string }[] = [
  { name: "DM Sans (default)", value: `"DM Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` },
  { name: "Inter", value: `"Inter", system-ui, sans-serif` },
  { name: "System", value: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` },
  { name: "Serif", value: `"Source Serif 4", Georgia, "Times New Roman", serif` },
  { name: "Mono", value: `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace` },
];

export interface ThemeConfig {
  base: string;      // BASES name
  accent: string;    // hex
  radius: number;    // px, the "md" radius; other radii scale from it
  font: string;      // FONTS value
  shadow: number;    // 0..2 elevation intensity multiplier
}

export const DEFAULT_THEME: ThemeConfig = { base: "Neutral", accent: "#6366f1", radius: 6, font: FONTS[0].value, shadow: 1 };

export const PRESETS: { name: string; theme: ThemeConfig }[] = [
  { name: "Default", theme: DEFAULT_THEME },
  { name: "Ocean", theme: { base: "Slate", accent: "#3b82f6", radius: 8, font: FONTS[1].value, shadow: 1 } },
  { name: "Forest", theme: { base: "Stone", accent: "#16a34a", radius: 4, font: FONTS[2].value, shadow: 0.6 } },
  { name: "Sunset", theme: { base: "Stone", accent: "#f97316", radius: 12, font: FONTS[0].value, shadow: 1.4 } },
  { name: "Mono", theme: { base: "Zinc", accent: "#18181b", radius: 0, font: FONTS[4].value, shadow: 0 } },
  { name: "Editorial", theme: { base: "Neutral", accent: "#ec4899", radius: 2, font: FONTS[3].value, shadow: 0.6 } },
];

const HEX = /^#[0-9a-f]{6}$/i;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Build a random theme. `rand` is injectable for tests. */
export function randomTheme(rand: () => number = Math.random): ThemeConfig {
  const pick = <T,>(a: T[]): T => a[Math.floor(rand() * a.length) % a.length];
  const hex = () => "#" + [0, 0, 0].map(() => Math.floor(rand() * 256).toString(16).padStart(2, "0")).join("");
  return {
    base: pick(BASES).name,
    accent: rand() < 0.5 ? pick(ACCENTS).value : hex(),
    radius: Math.floor(rand() * 21),
    font: pick(FONTS).value,
    shadow: Math.round(rand() * 10) / 5,
  };
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = HEX.test(hex) ? hex : DEFAULT_THEME.accent;
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

/** Black or white, whichever reads better on `hex` (WCAG relative luminance). */
export function onColor(hex: string): string {
  const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = hexToRgb(hex).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? "#000000" : "#ffffff";
}

function palette(p: BasePalette): string {
  return `--ds-bg: ${p.bg}; --ds-bg-alt: ${p.bgAlt}; --ds-surface: ${p.surface}; --ds-border: ${p.border};
  --ds-text: ${p.text}; --ds-text-secondary: ${p.textSecondary}; --ds-text-muted: ${p.textSecondary}; --ds-neutral: ${p.neutral};`;
}

/** Build the stylesheet for a theme. Light on :root, dark on [data-theme="dark"]. */
export function themeToCss(t: ThemeConfig): string {
  const base = BASES.find((b) => b.name === t.base) ?? BASES[0];
  const accent = HEX.test(t.accent) ? t.accent : DEFAULT_THEME.accent;
  const [r, g, b] = hexToRgb(accent);
  const rgb = `${r} ${g} ${b}`;
  const rad = clamp(Math.round(t.radius), 0, 24);
  const s = clamp(t.shadow, 0, 2);
  const a = (n: number) => +(n * s).toFixed(3);
  // Dark mode lifts very dark accents so they stay visible on dark surfaces.
  const darkPrimary = onColor(accent) === "#ffffff" && r + g + b < 150 ? "#e4e4e7" : accent;
  return `:root {
  --ds-primary: ${accent};
  --ds-primary-hover: color-mix(in srgb, ${accent} 85%, black);
  --ds-primary-soft: color-mix(in srgb, ${accent} 12%, white);
  --ds-focus: ${accent};
  --ds-on-primary: ${onColor(accent)};
  --ds-glow-primary: 0 4px 12px rgb(${rgb} / 0.35);
  --ds-ring: 0 0 0 3px rgb(${rgb} / 0.12);
  ${palette(base.light)}
  --ds-font: ${t.font};
  --ds-radius-xs: ${Math.round(rad / 3)}px; --ds-radius-sm: ${Math.round(rad * 0.67)}px; --ds-radius-md: ${rad}px;
  --ds-radius-panel: ${Math.round(rad * 1.33)}px; --ds-radius-lg: ${Math.round(rad * 2)}px; --ds-radius-xl: ${Math.round(rad * 2.67)}px;
  --ds-shadow-sm: 0 1px 2px rgb(0 0 0 / ${a(0.06)});
  --ds-shadow-md: 0 8px 30px rgb(0 0 0 / ${a(0.08)});
  --ds-shadow-lg: 0 12px 40px rgb(0 0 0 / ${a(0.14)});
}

[data-theme="dark"] {
  --ds-primary: ${darkPrimary};
  --ds-primary-hover: color-mix(in srgb, ${darkPrimary} 85%, white);
  --ds-primary-soft: color-mix(in srgb, ${darkPrimary} 16%, transparent);
  --ds-focus: ${darkPrimary};
  --ds-on-primary: ${onColor(darkPrimary)};
  --ds-ring: 0 0 0 3px rgb(${rgb} / 0.3);
  ${palette(base.dark)}
  --ds-shadow-sm: 0 1px 2px rgb(0 0 0 / ${a(0.4)});
  --ds-shadow-md: 0 8px 30px rgb(0 0 0 / ${a(0.45)});
  --ds-shadow-lg: 0 12px 40px rgb(0 0 0 / ${a(0.6)});
}
`;
}

const STYLE_ID = "ds-theme-overrides";

/** Inject the theme into the document (replaces any previous one). */
export function applyTheme(t: ThemeConfig): void {
  let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!el) { el = document.createElement("style"); el.id = STYLE_ID; document.head.appendChild(el); }
  el.textContent = themeToCss(t);
  syncThemeColor();
}

export function resetTheme(): void { document.getElementById(STYLE_ID)?.remove(); syncThemeColor(); }

/** Point `<meta name="theme-color">` (if present) at the current surface colour, so a phone's browser bar matches the page. */
export function syncThemeColor(): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const surface = getComputedStyle(document.documentElement).getPropertyValue("--ds-surface").trim();
  if (meta && surface) meta.content = surface;
}

const KEY = "ds-theme-config";
export function loadTheme(): ThemeConfig {
  try { return { ...DEFAULT_THEME, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return DEFAULT_THEME; }
}
export function saveTheme(t: ThemeConfig): void { try { localStorage.setItem(KEY, JSON.stringify(t)); } catch {} }
