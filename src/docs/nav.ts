import { lazy, type Component } from "solid-js";

export interface NavItem { title: string; path: string; component: Component }
export interface NavSection { id: string; title: string; items: NavItem[] }

export const NAV: NavSection[] = [
  {
    id: "getting-started",
    title: "Getting started",
    items: [
      { title: "Introduction", path: "/getting-started/introduction", component: lazy(() => import("./pages/getting-started/Introduction")) },
      { title: "Installation", path: "/getting-started/installation", component: lazy(() => import("./pages/getting-started/Installation")) },
      { title: "Solid 2.0 support", path: "/getting-started/solid-2.0-support", component: lazy(() => import("./pages/getting-started/Solid2Support")) },
      { title: "Theming", path: "/getting-started/theming", component: lazy(() => import("./pages/getting-started/Theming")) },
    ],
  },
  {
    id: "foundations",
    title: "Foundations",
    items: [
      { title: "Colors", path: "/foundations/colors", component: lazy(() => import("./pages/foundations/Colors")) },
      { title: "Typography", path: "/foundations/typography", component: lazy(() => import("./pages/foundations/Typography")) },
      { title: "Spacing", path: "/foundations/spacing", component: lazy(() => import("./pages/foundations/Spacing")) },
      { title: "Radius", path: "/foundations/radius", component: lazy(() => import("./pages/foundations/Radius")) },
      { title: "Materials", path: "/foundations/materials", component: lazy(() => import("./pages/foundations/Materials")) },
      { title: "Icons", path: "/foundations/icons", component: lazy(() => import("./pages/foundations/Icons")) },
      { title: "Grid", path: "/foundations/grid", component: lazy(() => import("./pages/foundations/Grid")) },
      { title: "Motion", path: "/foundations/motion", component: lazy(() => import("./pages/foundations/Motion")) },
    ],
  },
  {
    id: "fonts",
    title: "Fonts",
    items: [
      { title: "Geist Sans", path: "/fonts/geist-sans", component: lazy(() => import("./pages/fonts/GeistSans")) },
      { title: "Geist Serif", path: "/fonts/geist-serif", component: lazy(() => import("./pages/fonts/GeistSerif")) },
      { title: "Geist Mono", path: "/fonts/geist-mono", component: lazy(() => import("./pages/fonts/GeistMono")) },
      { title: "Geist Pixel", path: "/fonts/geist-pixel", component: lazy(() => import("./pages/fonts/GeistPixel")) },
    ],
  },
  {
    id: "components",
    title: "Components",
    items: [
      { title: "Alert dialog", path: "/components/alert-dialog", component: lazy(() => import("./pages/components/AlertDialog")) },
      { title: "Aspect ratio", path: "/components/aspect-ratio", component: lazy(() => import("./pages/components/AspectRatio")) },
      { title: "Avatar", path: "/components/avatar", component: lazy(() => import("./pages/components/Avatar")) },
      { title: "Badge", path: "/components/badge", component: lazy(() => import("./pages/components/Badge")) },
      { title: "Book", path: "/components/book", component: lazy(() => import("./pages/components/Book")) },
      { title: "Breadcrumb", path: "/components/breadcrumb", component: lazy(() => import("./pages/components/Breadcrumb")) },
      { title: "Browser", path: "/components/browser", component: lazy(() => import("./pages/components/Browser")) },
      { title: "Button", path: "/components/button", component: lazy(() => import("./pages/components/Button")) },
      { title: "Button group", path: "/components/button-group", component: lazy(() => import("./pages/components/ButtonGroup")) },
      { title: "Calendar", path: "/components/calendar", component: lazy(() => import("./pages/components/Calendar")) },
      { title: "Capacity", path: "/components/capacity", component: lazy(() => import("./pages/components/Capacity")) },
      { title: "Card", path: "/components/card", component: lazy(() => import("./pages/components/Card")) },
      { title: "Checkbox", path: "/components/checkbox", component: lazy(() => import("./pages/components/Checkbox")) },
      { title: "Choicebox", path: "/components/choicebox", component: lazy(() => import("./pages/components/Choicebox")) },
      { title: "Code block", path: "/components/code-block", component: lazy(() => import("./pages/components/CodeBlock")) },
      { title: "Collapse", path: "/components/collapse", component: lazy(() => import("./pages/components/Collapse")) },
      { title: "Combobox", path: "/components/combobox", component: lazy(() => import("./pages/components/Combobox")) },
      { title: "Command menu", path: "/components/command-menu", component: lazy(() => import("./pages/components/CommandMenu")) },
      { title: "Context card", path: "/components/context-card", component: lazy(() => import("./pages/components/ContextCard")) },
      { title: "Context menu", path: "/components/context-menu", component: lazy(() => import("./pages/components/ContextMenu")) },
      { title: "Description", path: "/components/description", component: lazy(() => import("./pages/components/Description")) },
      { title: "Drawer", path: "/components/drawer", component: lazy(() => import("./pages/components/Drawer")) },
      { title: "Empty state", path: "/components/empty-state", component: lazy(() => import("./pages/components/EmptyState")) },
      { title: "Entity", path: "/components/entity", component: lazy(() => import("./pages/components/Entity")) },
      { title: "Error", path: "/components/error", component: lazy(() => import("./pages/components/ErrorMessage")) },
      { title: "Feedback", path: "/components/feedback", component: lazy(() => import("./pages/components/Feedback")) },
      { title: "Field", path: "/components/field", component: lazy(() => import("./pages/components/Field")) },
      { title: "Gauge", path: "/components/gauge", component: lazy(() => import("./pages/components/Gauge")) },
      { title: "Input OTP", path: "/components/input-otp", component: lazy(() => import("./pages/components/InputOtp")) },
      { title: "Keyboard input", path: "/components/keyboard-input", component: lazy(() => import("./pages/components/KeyboardInput")) },
      { title: "Loading dots", path: "/components/loading-dots", component: lazy(() => import("./pages/components/LoadingDots")) },
      { title: "Menu", path: "/components/menu", component: lazy(() => import("./pages/components/Menu")) },
      { title: "Modal", path: "/components/modal", component: lazy(() => import("./pages/components/Modal")) },
      { title: "Multi select", path: "/components/multi-select", component: lazy(() => import("./pages/components/MultiSelect")) },
      { title: "Native select", path: "/components/native-select", component: lazy(() => import("./pages/components/NativeSelect")) },
      { title: "Note", path: "/components/note", component: lazy(() => import("./pages/components/Note")) },
      { title: "Pagination", path: "/components/pagination", component: lazy(() => import("./pages/components/Pagination")) },
      { title: "Phone", path: "/components/phone", component: lazy(() => import("./pages/components/Phone")) },
      { title: "Popover", path: "/components/popover", component: lazy(() => import("./pages/components/Popover")) },
      { title: "Progress", path: "/components/progress", component: lazy(() => import("./pages/components/Progress")) },
      { title: "Radio", path: "/components/radio", component: lazy(() => import("./pages/components/Radio")) },
      { title: "Relative time card", path: "/components/relative-time-card", component: lazy(() => import("./pages/components/RelativeTimeCard")) },
      { title: "Scroller", path: "/components/scroller", component: lazy(() => import("./pages/components/Scroller")) },
      { title: "Select", path: "/components/select", component: lazy(() => import("./pages/components/Select")) },
      { title: "Separator", path: "/components/separator", component: lazy(() => import("./pages/components/Separator")) },
      { title: "Show more", path: "/components/show-more", component: lazy(() => import("./pages/components/ShowMore")) },
      { title: "Skeleton", path: "/components/skeleton", component: lazy(() => import("./pages/components/Skeleton")) },
      { title: "Slider", path: "/components/slider", component: lazy(() => import("./pages/components/Slider")) },
      { title: "Snippet", path: "/components/snippet", component: lazy(() => import("./pages/components/Snippet")) },
      { title: "Spinner", path: "/components/spinner", component: lazy(() => import("./pages/components/Spinner")) },
      { title: "Split button", path: "/components/split-button", component: lazy(() => import("./pages/components/SplitButton")) },
      { title: "Stack", path: "/components/stack", component: lazy(() => import("./pages/components/Stack")) },
      { title: "Status dot", path: "/components/status-dot", component: lazy(() => import("./pages/components/StatusDot")) },
      { title: "Switch", path: "/components/switch", component: lazy(() => import("./pages/components/Switch")) },
      { title: "Table", path: "/components/table", component: lazy(() => import("./pages/components/Table")) },
      { title: "Tabs", path: "/components/tabs", component: lazy(() => import("./pages/components/Tabs")) },
      { title: "Text", path: "/components/text", component: lazy(() => import("./pages/components/Text")) },
      { title: "Text field", path: "/components/text-field", component: lazy(() => import("./pages/components/TextField")) },
      { title: "Textarea", path: "/components/textarea", component: lazy(() => import("./pages/components/Textarea")) },
      { title: "Theme switcher", path: "/components/theme-switcher", component: lazy(() => import("./pages/components/ThemeSwitcher")) },
      { title: "Toast", path: "/components/toast", component: lazy(() => import("./pages/components/Toast")) },
      { title: "Toggle", path: "/components/toggle", component: lazy(() => import("./pages/components/Toggle")) },
      { title: "Toggle group", path: "/components/toggle-group", component: lazy(() => import("./pages/components/ToggleGroup")) },
      { title: "Tooltip", path: "/components/tooltip", component: lazy(() => import("./pages/components/Tooltip")) },
      { title: "Tree view", path: "/components/tree-view", component: lazy(() => import("./pages/components/TreeView")) },
    ],
  },
  {
    id: "resources",
    title: "Resources",
    items: [
      { title: "Accessibility", path: "/resources/accessibility", component: lazy(() => import("./pages/resources/Accessibility")) },
      { title: "Changelog", path: "/resources/changelog", component: lazy(() => import("./pages/resources/Changelog")) },
      { title: "Contributing", path: "/resources/contributing", component: lazy(() => import("./pages/resources/Contributing")) },
    ],
  },
];

export const CREATE_PATH = "/create";
const CREATE_ROUTE: NavItem = { title: "Create", path: CREATE_PATH, component: lazy(() => import("./pages/create/Create")) };

/** Top-bar pages that are not part of the sidebar. */
export const TOP_NAV: NavItem[] = [CREATE_ROUTE];
export const ROUTES: NavItem[] = [...NAV.flatMap((s) => s.items), ...TOP_NAV];
export const HOME_PATH = NAV[0].items[0].path;
