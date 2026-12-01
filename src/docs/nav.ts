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
    id: "components",
    title: "Components",
    items: [
      { title: "Avatar", path: "/components/avatar", component: lazy(() => import("./pages/components/Avatar")) },
      { title: "Badge", path: "/components/badge", component: lazy(() => import("./pages/components/Badge")) },
      { title: "Button", path: "/components/button", component: lazy(() => import("./pages/components/Button")) },
      { title: "Card", path: "/components/card", component: lazy(() => import("./pages/components/Card")) },
      { title: "Checkbox", path: "/components/checkbox", component: lazy(() => import("./pages/components/Checkbox")) },
      { title: "Collapse", path: "/components/collapse", component: lazy(() => import("./pages/components/Collapse")) },
      { title: "Menu", path: "/components/menu", component: lazy(() => import("./pages/components/Menu")) },
      { title: "Modal", path: "/components/modal", component: lazy(() => import("./pages/components/Modal")) },
      { title: "Select", path: "/components/select", component: lazy(() => import("./pages/components/Select")) },
      { title: "Skeleton", path: "/components/skeleton", component: lazy(() => import("./pages/components/Skeleton")) },
      { title: "Spinner", path: "/components/spinner", component: lazy(() => import("./pages/components/Spinner")) },
      { title: "Switch", path: "/components/switch", component: lazy(() => import("./pages/components/Switch")) },
      { title: "Table", path: "/components/table", component: lazy(() => import("./pages/components/Table")) },
      { title: "Tabs", path: "/components/tabs", component: lazy(() => import("./pages/components/Tabs")) },
      { title: "Text field", path: "/components/text-field", component: lazy(() => import("./pages/components/TextField")) },
      { title: "Toast", path: "/components/toast", component: lazy(() => import("./pages/components/Toast")) },
      { title: "Tooltip", path: "/components/tooltip", component: lazy(() => import("./pages/components/Tooltip")) },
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

export const ROUTES: NavItem[] = NAV.flatMap((s) => s.items);
export const HOME_PATH = ROUTES[0].path;
