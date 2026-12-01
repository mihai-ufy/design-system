/**
 * Semantic icon vocabulary + per-library name mapping for scripts/icons/gen.mjs.
 * Names are Lucide's (the default set). MAP only lists names that differ in another library.
 */

export const NAMES = [
  // navigation
  "chevron-left", "chevron-right", "chevron-up", "chevron-down",
  "chevrons-left", "chevrons-right", "chevrons-up-down",
  "arrow-left", "arrow-right", "arrow-up", "arrow-down", "arrow-up-down", "arrow-up-right",
  "external-link", "menu", "ellipsis", "ellipsis-vertical", "panel-left",
  // actions
  "x", "check", "plus", "minus", "search", "copy", "settings", "shuffle", "dices", "refresh-cw",
  "upload", "download", "paperclip", "thumbs-up", "thumbs-down", "square", "command", "terminal", "wrench",
  "pencil", "trash-2", "filter", "log-out",
  // status
  "info", "circle-alert", "triangle-alert", "circle-check", "circle-x", "circle-minus", "circle-help",
  "loader-circle", "circle", "bell",
  // objects
  "calendar", "clock", "file", "file-text", "folder", "folder-open", "image",
  "sun", "moon", "monitor", "contrast",
  "house", "layout-dashboard", "inbox", "user", "users", "credit-card", "receipt", "chart-line", "layers",
  "mail", "key-round", "lock", "message-square", "star", "heart", "bookmark", "book-open", "bot", "brain",
  "shopping-cart", "globe", "github",
];

/** Library metadata; `defaultName` maps a Lucide name to the library's name when MAP has no entry. */
export const LIBRARIES = [
  { id: "lucide", prefix: "lucide", name: "Lucide", license: "ISC", homepage: "https://lucide.dev", stroke: true, defaultName: (n) => n },
  { id: "tabler", prefix: "tabler", name: "Tabler", license: "MIT", homepage: "https://tabler.io/icons", stroke: true, defaultName: (n) => n },
  { id: "phosphor", prefix: "ph", name: "Phosphor", license: "MIT", homepage: "https://phosphoricons.com", stroke: false, defaultName: (n) => n },
  { id: "remix", prefix: "ri", name: "Remix", license: "Apache-2.0", homepage: "https://remixicon.com", stroke: false, defaultName: (n) => `${n}-line` },
  { id: "hugeicons", prefix: "hugeicons", name: "Hugeicons", license: "MIT", homepage: "https://hugeicons.com", stroke: true, defaultName: (n) => n },
];

export const MAP = {
  lucide: {},
  tabler: {},
  phosphor: {},
  remix: {},
  hugeicons: {},
};
