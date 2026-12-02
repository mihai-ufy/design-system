// Modules served by the `icon-catalog` plugin in vite.config.ts.
declare module "virtual:icon-catalog" {
  /** Icons shown per Iconify prefix (after the style filter), for the library switcher. */
  export const ICON_COUNTS: Record<string, number>;
}
declare module "virtual:icon-catalog/*" {
  const catalog: import("./catalog").Catalog;
  export default catalog;
}
