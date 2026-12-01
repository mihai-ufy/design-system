export type FontId = "sans" | "serif" | "mono" | "pixel";

export interface FontVariant { value: string; label: string; family: string }

export interface FontSpec {
  id: FontId;
  name: string;
  path: string;
  /** CSS font-family used for the specimen. */
  family: string;
  tagline: string;
  use: string;
  stats: [label: string, value: string][];
  /** Vertical metrics in font units, top to bottom: cap height, x-height, baseline, descender. */
  metrics: [number, number, number, number];
  weights: [name: string, value: number][];
  /** Weight axis range; null when the family has no weight axis. */
  weightRange: [number, number] | null;
  variants?: FontVariant[];
  npm: string;
  isNew?: boolean;
}

const w9: [string, number][] = [
  ["Thin", 100], ["UltraLight", 200], ["Light", 300], ["Regular", 400], ["Medium", 500],
  ["SemiBold", 600], ["Bold", 700], ["Black", 800], ["UltraBlack", 900],
];

export const FONTS: FontSpec[] = [
  {
    id: "sans", name: "Geist Sans", path: "/fonts/geist-sans", family: '"Geist Sans", system-ui, sans-serif',
    tagline: "Interface and body text.",
    use: "Clean and neutral, tuned for dense product UI and long reading alike.",
    stats: [["Weights", "9"], ["Glyphs", "652"], ["Stylistic sets", "9"], ["Latin languages", "387"], ["Cyrillic languages", "39"]],
    metrics: [710, 530, 0, -150], weights: w9, weightRange: [100, 900],
    npm: "geist/font/sans",
  },
  {
    id: "serif", name: "Geist Serif", path: "/fonts/geist-serif", family: '"Geist Serif", Georgia, serif',
    tagline: "A display serif with a sharp point of view.",
    use: "For headlines and editorial moments that need warmth next to Geist Sans.",
    stats: [["Variants", "4"], ["Glyphs", "854"], ["Stylistic sets", "5"], ["Latin languages", "352"]],
    metrics: [710, 530, 0, -200], weights: [["Regular", 400]], weightRange: null,
    variants: [
      { value: "regular", label: "Regular", family: '"Geist Serif Regular"' },
      { value: "square", label: "Square", family: '"Geist Serif Square"' },
      { value: "triangle", label: "Triangle", family: '"Geist Serif Triangle"' },
      { value: "heart", label: "Heart", family: '"Geist Serif Heart"' },
    ],
    npm: "geist/font/serif", isNew: true,
  },
  {
    id: "mono", name: "Geist Mono", path: "/fonts/geist-mono", family: '"Geist Mono", ui-monospace, monospace',
    tagline: "Code and tabular content.",
    use: "Even rhythm and unambiguous glyphs for editors, terminals, logs and numbers.",
    stats: [["Weights", "9"], ["Glyphs", "669"], ["Stylistic sets", "9"], ["Latin languages", "386"], ["Cyrillic languages", "40"]],
    metrics: [710, 530, 0, -150], weights: w9, weightRange: [100, 900],
    npm: "geist/font/mono",
  },
  {
    id: "pixel", name: "Geist Pixel", path: "/fonts/geist-pixel", family: '"Geist Pixel Square", monospace',
    tagline: "Display text built from a pixel grid.",
    use: "Five shapes of pixel for logos, banners and anything that should feel digital.",
    stats: [["Variants", "5"], ["Glyphs", "480"], ["Stylistic sets", "7"], ["Latin languages", "343"]],
    metrics: [722, 532, 0, -152], weights: [["Regular", 400]], weightRange: null,
    variants: [
      { value: "square", label: "Square", family: '"Geist Pixel Square"' },
      { value: "grid", label: "Grid", family: '"Geist Pixel Grid"' },
      { value: "circle", label: "Circle", family: '"Geist Pixel Circle"' },
      { value: "triangle", label: "Triangle", family: '"Geist Pixel Triangle"' },
      { value: "line", label: "Line", family: '"Geist Pixel Line"' },
    ],
    npm: "geist/font/pixel", isNew: true,
  },
];

export const fontById = (id: FontId) => FONTS.find((f) => f.id === id)!;

export const GLYPH_GROUPS: [string, string][] = [
  ["Uppercase", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
  ["Lowercase", "abcdefghijklmnopqrstuvwxyz"],
  ["Accents", "ÁĂǍÂÄÀĀĄÅÃÇČĆĎÉĚÊËÈĒĘÍÎÏÌĪÑŃŇÓÔÖÒŌØÕŘŚŠŞÚÛÜÙŪŮÝŸŽŹŻáăǎâäàāąåãçčćďéěêëèēęíîïìīñńňóôöòōøõřśšşúûüùūůýÿžźż"],
  ["Figures", "0123456789"],
  ["Punctuation", "!?&@%$()[]{}<>/\\|_-+=*#.,:;'\"~^`"],
  ["Symbols", "©®™§¶†‡•°±×÷≠≤≥∞→←↑↓▲"],
];
