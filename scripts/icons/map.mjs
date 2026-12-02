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
  "pencil", "trash-2", "filter", "log-out", "reply", "archive", "link",
  // status
  "info", "circle-alert", "triangle-alert", "circle-check", "circle-x", "circle-minus", "circle-help",
  "loader-circle", "circle", "bell",
  // faces (feedback ratings)
  "angry", "frown", "meh", "smile", "laugh",
  // objects
  "calendar", "clock", "file", "file-text", "folder", "folder-open", "image",
  "sun", "moon", "monitor", "contrast",
  "house", "layout-dashboard", "inbox", "user", "users", "credit-card", "receipt", "chart-line", "layers",
  "mail", "key-round", "lock", "message-square", "star", "heart", "bookmark", "book-open", "bot", "brain",
  "shopping-cart", "globe", "github", "zap", "shield",
  // solid variants (ratings, stop buttons)
  "star-filled", "square-filled",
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
  lucide: { filter: "funnel" },
  tabler: {
    zap: "bolt", reply: "arrow-back-up", "star-filled": "star-filled", "square-filled": "square-filled",
    "arrow-up-down": "arrows-up-down", "book-open": "book", "bot": "robot", "chevrons-up-down": "selector",
    "circle-alert": "alert-circle", "circle-help": "help-circle", "dices": "dice-5", "ellipsis": "dots",
    "ellipsis-vertical": "dots-vertical", "github": "brand-github", "house": "home", "image": "photo",
    "info": "info-circle", "key-round": "key", "layers": "stack-2", "loader-circle": "loader-2",
    "log-out": "logout", "message-square": "message", "monitor": "device-desktop", "panel-left": "layout-sidebar",
    "refresh-cw": "refresh", "shuffle": "arrows-shuffle", "thumbs-down": "thumb-down", "thumbs-up": "thumb-up",
    "trash-2": "trash", "triangle-alert": "alert-triangle", "wrench": "tool",
    angry: "mood-angry", frown: "mood-sad", meh: "mood-empty", smile: "mood-smile", laugh: "mood-happy",
  },
  phosphor: {
    zap: "lightning", reply: "arrow-bend-up-left", "star-filled": "star-fill", "square-filled": "square-fill",
    "upload": "upload-simple", "download": "download-simple", "calendar": "calendar-blank",
    "arrow-up-down": "arrows-down-up", "bot": "robot", "chevron-down": "caret-down", "chevron-left": "caret-left",
    "chevron-right": "caret-right", "chevron-up": "caret-up", "chevrons-left": "caret-double-left",
    "chevrons-right": "caret-double-right", "chevrons-up-down": "caret-up-down", "circle-alert": "warning-circle",
    "circle-check": "check-circle", "circle-help": "question", "circle-minus": "minus-circle", "circle-x": "x-circle",
    "contrast": "circle-half", "dices": "dice-five", "ellipsis": "dots-three", "ellipsis-vertical": "dots-three-vertical",
    "external-link": "arrow-square-out", "filter": "funnel", "github": "github-logo", "inbox": "tray",
    "key-round": "key", "layers": "stack", "layout-dashboard": "squares-four", "loader-circle": "circle-notch",
    "log-out": "sign-out", "mail": "envelope", "menu": "list", "message-square": "chat", "panel-left": "sidebar-simple",
    "refresh-cw": "arrows-clockwise", "search": "magnifying-glass", "settings": "gear", "trash-2": "trash",
    "triangle-alert": "warning",
    angry: "smiley-angry", frown: "smiley-sad", meh: "smiley-meh", smile: "smiley", laugh: "smiley-wink",
  },
  remix: {
    zap: "flashlight-line", link: "link", reply: "reply-line", "star-filled": "star-fill", "square-filled": "stop-fill",
    "bell": "notification-3-line", "settings": "settings-3-line",
    "arrow-up-right": "arrow-right-up-line", "bot": "robot-2-line", "chart-line": "line-chart-line",
    "chevron-down": "arrow-down-s-line", "chevron-left": "arrow-left-s-line", "chevron-right": "arrow-right-s-line",
    "chevron-up": "arrow-up-s-line", "chevrons-left": "arrow-left-double-line", "chevrons-right": "arrow-right-double-line",
    "chevrons-up-down": "expand-up-down-line", "circle-alert": "error-warning-line", "circle-check": "checkbox-circle-line",
    "circle-help": "question-line", "circle-minus": "indeterminate-circle-line", "circle-x": "close-circle-line",
    "clock": "time-line", "copy": "file-copy-line", "credit-card": "bank-card-line", "dices": "dice-line",
    "ellipsis": "more-line", "ellipsis-vertical": "more-2-line", "house": "home-line", "info": "information-line",
    "key-round": "key-2-line", "layers": "stack-line", "layout-dashboard": "layout-grid-line",
    "loader-circle": "loader-4-line", "log-out": "logout-box-r-line", "message-square": "chat-1-line",
    "minus": "subtract-line", "monitor": "computer-line", "panel-left": "layout-left-line", "paperclip": "attachment-line",
    "plus": "add-line", "refresh-cw": "refresh-line", "thumbs-down": "thumb-down-line", "thumbs-up": "thumb-up-line",
    "trash-2": "delete-bin-line", "triangle-alert": "alert-line", "users": "group-line", "x": "close-line",
    angry: "emotion-unhappy-line", frown: "emotion-sad-line", meh: "emotion-normal-line", smile: "emotion-line", laugh: "emotion-laugh-line",
  },
  hugeicons: {
    shield: "shield-01", link: "link-01", reply: "arrow-turn-backward",
    "menu": "menu-01", "moon": "moon-02", "globe": "globe-02", "house": "home-03", "pencil": "edit-02", "bot": "robot-01", "dices": "dice-faces-05", "lock": "locked", "key-round": "key-01", "receipt": "receipt-dollar",
    "arrow-down": "arrow-down-02", "arrow-left": "arrow-left-02", "arrow-right": "arrow-right-02", "arrow-up": "arrow-up-02",
    "arrow-up-right": "arrow-up-right-01", "book-open": "book-open-01", "bookmark": "bookmark-01", "calendar": "calendar-01",
    "chevrons-up-down": "unfold-more", "circle-alert": "alert-circle", "circle-help": "help-circle", "clock": "clock-01",
    "download": "download-01", "file": "file-01", "folder": "folder-01", "house": "home-01", "image": "image-01",
    "layers": "layers-01", "mail": "mail-01", "search": "search-01", "settings": "settings-01", "shopping-cart": "shopping-cart-01",
    "sun": "sun-01", "trash-2": "delete-02", "upload": "upload-01", "wrench": "wrench-01",
  },
};
