export type FontId = "sans" | "serif" | "mono" | "pixel";

/** One open-source family, shown as a choice on its category page. */
export interface FontFamily {
  /** Google Fonts / Fontsource family name, also the CSS family name. */
  name: string;
  /** Company or designer that made it. */
  by: string;
  /** One line about where the family comes from. */
  note: string;
  /** Vertical metrics per 1000 units, top to bottom: cap height, x-height, baseline, descender. */
  metrics: [number, number, number, number];
  /** Weights the family ships; one entry means it has no weight axis. */
  weights: number[];
  /** True when the weights come from a variable weight axis rather than separate files. */
  variable: boolean;
  italic: boolean;
}

/** A Fonts page: one category with several families from different makers. */
export interface FontSpec {
  id: FontId;
  name: string;
  path: string;
  /** Generic CSS fallback appended to every family stack. */
  fallback: string;
  /** Theme token a family from this category would replace. */
  token: string;
  tagline: string;
  use: string;
  families: FontFamily[];
}

const range = (lo: number, hi: number) => Array.from({ length: (hi - lo) / 100 + 1 }, (_, i) => lo + i * 100);

export const FONTS: FontSpec[] = [
  {
    id: "sans", name: "Sans", path: "/fonts/sans", fallback: "system-ui, sans-serif", token: "--ds-font",
    tagline: "Interface and body text.",
    use: "Clean and neutral sans serifs, tuned for dense product UI and long reading alike.",
    families: [
      { name: "Inter", by: "Rasmus Andersson", note: "Drawn for computer screens, with a tall x-height that stays clear at small UI sizes.", metrics: [728, 546, 0, -204], weights: range(100, 900), variable: true, italic: true },
      { name: "IBM Plex Sans", by: "IBM", note: "IBM’s corporate typeface, released as open source in 2017.", metrics: [698, 506, 0, -200], weights: range(100, 700), variable: true, italic: true },
      { name: "Roboto", by: "Google", note: "The typeface of Android and Material Design.", metrics: [711, 529, 0, -203], weights: range(100, 900), variable: true, italic: true },
      { name: "Source Sans 3", by: "Adobe", note: "Adobe’s first open-source type family, made for user interfaces.", metrics: [660, 478, 0, -222], weights: range(200, 900), variable: true, italic: true },
    ],
  },
  {
    id: "serif", name: "Serif", path: "/fonts/serif", fallback: "Georgia, serif", token: "--ds-font-display",
    tagline: "Headlines and editorial text.",
    use: "Serifs for headlines and long-form reading that need warmth next to a sans.",
    families: [
      { name: "Source Serif 4", by: "Adobe", note: "The serif companion to Source Sans, rooted in Fournier-style transitional type.", metrics: [676, 498, 0, -242], weights: range(200, 900), variable: true, italic: true },
      { name: "IBM Plex Serif", by: "IBM", note: "The serif member of IBM Plex, for editorial and long-form text.", metrics: [698, 518, 0, -200], weights: range(100, 700), variable: false, italic: true },
      { name: "Noto Serif", by: "Google", note: "Part of Google’s Noto project, which aims to cover every script in Unicode.", metrics: [714, 536, 0, -240], weights: range(100, 900), variable: true, italic: true },
      { name: "Literata", by: "TypeTogether for Google", note: "Commissioned as the reading typeface of Google Play Books.", metrics: [701, 517, 0, -227], weights: range(200, 900), variable: true, italic: true },
    ],
  },
  {
    id: "mono", name: "Mono", path: "/fonts/mono", fallback: "ui-monospace, monospace", token: "--ds-font-mono",
    tagline: "Code and tabular content.",
    use: "Even rhythm and unambiguous glyphs for editors, terminals, logs and numbers.",
    families: [
      { name: "JetBrains Mono", by: "JetBrains", note: "Made for reading code, with a tall x-height and coding ligatures.", metrics: [730, 550, 0, -180], weights: range(100, 800), variable: true, italic: true },
      { name: "IBM Plex Mono", by: "IBM", note: "The monospace member of IBM Plex.", metrics: [698, 528, 0, -200], weights: range(100, 700), variable: false, italic: true },
      { name: "Source Code Pro", by: "Adobe", note: "The monospace companion to Source Sans, made for coding environments.", metrics: [660, 478, 0, -222], weights: range(200, 900), variable: true, italic: true },
      { name: "Roboto Mono", by: "Google", note: "The monospace companion to Roboto.", metrics: [711, 529, 0, -203], weights: range(100, 700), variable: true, italic: true },
    ],
  },
  {
    id: "pixel", name: "Pixel", path: "/fonts/pixel", fallback: "monospace", token: "--ds-font-display",
    tagline: "Display text built from a pixel grid.",
    use: "Bitmap-style faces for logos, banners and anything that should feel digital.",
    families: [
      { name: "Pixelify Sans", by: "Stefie Justprince", note: "A pixel sans with a variable weight axis.", metrics: [631, 450, 0, -188], weights: range(400, 700), variable: true, italic: false },
      { name: "Silkscreen", by: "Jason Kottke", note: "A bitmap face made for very small text on screen.", metrics: [625, 625, 0, 0], weights: [400, 700], variable: false, italic: false },
      { name: "Press Start 2P", by: "CodeMan38", note: "Inspired by the lettering of 1980s arcade games.", metrics: [1000, 750, 0, 0], weights: [400], variable: false, italic: false },
      { name: "VT323", by: "Peter Hull", note: "Drawn from the glyphs of the DEC VT320 text terminal.", metrics: [560, 400, 0, -160], weights: [400], variable: false, italic: false },
    ],
  },
];

export const fontById = (id: FontId) => FONTS.find((f) => f.id === id)!;

export const WEIGHT_NAMES: Record<number, string> = {
  100: "Thin", 200: "ExtraLight", 300: "Light", 400: "Regular", 500: "Medium",
  600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black",
};

/** CSS font-family stack for a family on a category page. */
export const familyStack = (font: FontSpec, f: FontFamily) => `"${f.name}", ${font.fallback}`;

/** npm package name on Fontsource, e.g. "IBM Plex Sans" -> "@fontsource/ibm-plex-sans". */
export const fontsourcePackage = (f: FontFamily) => `@fontsource/${f.name.toLowerCase().replace(/ /g, "-")}`;

/** The `family=` value of a Google Fonts CSS2 URL, covering every weight and italic the family ships. */
export function googleFamilyParam(f: FontFamily): string {
  const name = f.name.replace(/ /g, "+");
  if (f.weights.length === 1) return name;
  const lo = f.weights[0], hi = f.weights[f.weights.length - 1];
  const list = (ital?: number) => f.variable
    ? [`${ital === undefined ? "" : `${ital},`}${lo}..${hi}`]
    : f.weights.map((w) => `${ital === undefined ? "" : `${ital},`}${w}`);
  return f.italic
    ? `${name}:ital,wght@${[...list(0), ...list(1)].join(";")}`
    : `${name}:wght@${list().join(";")}`;
}

export const googleFontsUrl = (families: FontFamily[]) =>
  `https://fonts.googleapis.com/css2?${families.map((f) => `family=${googleFamilyParam(f)}`).join("&")}&display=swap`;

export const GLYPH_GROUPS: [string, string][] = [
  ["Uppercase", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
  ["Lowercase", "abcdefghijklmnopqrstuvwxyz"],
  ["Accents", "ÁĂǍÂÄÀĀĄÅÃÇČĆĎÉĚÊËÈĒĘÍÎÏÌĪÑŃŇÓÔÖÒŌØÕŘŚŠŞÚÛÜÙŪŮÝŸŽŹŻáăǎâäàāąåãçčćďéěêëèēęíîïìīñńňóôöòōøõřśšşúûüùūůýÿžźż"],
  ["Figures", "0123456789"],
  ["Punctuation", "!?&@%$()[]{}<>/\\|_-+=*#.,:;'\"~^`"],
  ["Symbols", "©®™§¶†‡•°±×÷≠≤≥∞→←↑↓▲"],
];
