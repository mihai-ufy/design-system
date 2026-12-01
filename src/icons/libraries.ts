import type { IconSet } from "./types";
import { lucide } from "./sets/lucide";

export interface IconLibrary {
  id: string;
  name: string;
  license: string;
  homepage: string;
  /** npm package users install to get the full library in their own app. */
  pkg: string;
  /** Iconify prefix, used by the docs gallery to load the full catalog. */
  prefix: string;
  /** Loads the semantic set (Lucide is bundled; the rest are split into their own chunks). */
  load: () => Promise<IconSet>;
}

export const ICON_LIBRARIES: IconLibrary[] = [
  { id: "lucide", name: "Lucide", license: "ISC", homepage: "https://lucide.dev", pkg: "lucide", prefix: "lucide", load: async () => lucide },
  { id: "tabler", name: "Tabler", license: "MIT", homepage: "https://tabler.io/icons", pkg: "@tabler/icons", prefix: "tabler", load: () => import("./sets/tabler").then((m) => m.tabler) },
  { id: "phosphor", name: "Phosphor", license: "MIT", homepage: "https://phosphoricons.com", pkg: "@phosphor-icons/core", prefix: "ph", load: () => import("./sets/phosphor").then((m) => m.phosphor) },
  { id: "remix", name: "Remix", license: "Apache-2.0", homepage: "https://remixicon.com", pkg: "remixicon", prefix: "ri", load: () => import("./sets/remix").then((m) => m.remix) },
  { id: "hugeicons", name: "Hugeicons", license: "MIT", homepage: "https://hugeicons.com", pkg: "@hugeicons/core-free-icons", prefix: "hugeicons", load: () => import("./sets/hugeicons").then((m) => m.hugeicons) },
];

export const DEFAULT_ICON_LIBRARY = "lucide";
