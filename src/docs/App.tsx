import { Errored, For, Loading, Show, createMemo, createSignal, lazy } from "solid-js";
import { Dynamic } from "@solidjs/web";
import { NAV, ROUTES, TOP_NAV } from "./nav";
import { href, path } from "./router";
import { ThemeSwitcher, ThemeToggle, type Theme } from "../../packages/core/src/components/ThemeSwitcher";
import { CommandMenu } from "../../packages/core/src/components/CommandMenu";
import { PageLoading } from "./PageLoading";
import { Icon, IconProvider } from "../../packages/icons/src/icons";
import { iconSet } from "./iconLibrary";
import "./docs.css";

// The homepage carries the live AI Elements demo; load it on its own so docs pages stay light.
const Home = lazy(() => import("./home/Home").then((m) => ({ default: m.Home })));

export function App() {
  const current = createMemo(() => ROUTES.find((r) => r.path === path()));
  // The homepage and the top-bar pages (Blocks, Icons, Create) use the full width, without the sidebar.
  const wide = () => path() === "/" || TOP_NAV.some((i) => i.path === path());
  const NavLink = (props: { path: string; title: string }) => (
    <a href={href(props.path)} aria-current={path() === props.path ? "page" : undefined}>{props.title}</a>
  );
  // one titled list of links, in the sidebar (`docs-nav`) or the site menu (`docs-menu`).
  const NavGroup = (props: { block: "docs-nav" | "docs-menu"; title: string; items: { path: string; title: string }[] }) => (
    <div class={`${props.block}__group`}>
      <h2 class={`${props.block}__title`}>{props.title}</h2>
      <ul>
        <For each={props.items}>{(item) => <li><NavLink path={item.path} title={item.title} /></li>}</For>
      </ul>
    </div>
  );
  // Persist the choice, "system" included: index.html resolves it to light or dark before the first paint.
  const persistTheme = (theme: Theme) => {
    try { localStorage.setItem("ds-theme", theme); } catch {}
  };
  const storedTheme = (): Theme | undefined => {
    try { const t = localStorage.getItem("ds-theme"); return t === "light" || t === "system" || t === "dark" ? t : undefined; } catch { return undefined; }
  };
  // Site menu: a full-screen panel under the header (shadcn-style) that the "Menu" button toggles at every width.
  // The header stays usable; the page behind is inert and doesn't scroll.
  const [menuOpen, setMenuOpen] = createSignal(false);
  const [searchOpen, setSearchOpen] = createSignal(false);
  let menuButton: HTMLButtonElement | undefined;
  let menuPanel: HTMLElement | undefined;
  // Centre the current page's link in the list when it is out of view, and put focus where the reader looks: on
  // Search when the list starts at the top, on the current page's link when the list had to scroll to it (Search is
  // then scrolled away, and focus on it would be invisible).
  const focusMenu = () => {
    if (!menuPanel) return;
    const search = menuPanel.querySelector<HTMLElement>(".docs-menu__search");
    const link = menuPanel.querySelector<HTMLElement>('[aria-current="page"]');
    const offset = link ? link.getBoundingClientRect().top - menuPanel.getBoundingClientRect().top : 0;
    // Wide screens often show the current page in the first fold.
    if (!link || (offset >= 0 && offset + link.offsetHeight <= menuPanel.clientHeight)) return search?.focus({ preventScroll: true });
    menuPanel.scrollTop += offset - (menuPanel.clientHeight - link.offsetHeight) / 2;
    (menuPanel.scrollTop > 0 ? link : search)?.focus({ preventScroll: true });
  };
  const setMenu = (open: boolean) => {
    if (open === menuOpen()) return;
    setMenuOpen(open);
    document.documentElement.classList.toggle("docs-menu-open", open);
    if (open) requestAnimationFrame(focusMenu);
  };
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !menuOpen() || searchOpen()) return;
    setMenu(false);
    menuButton?.focus();
  });
  const openSearch = () => { setMenu(false); setSearchOpen(true); };
  // The header and mobile menus both start with Home, then the top-bar pages.
  const menuItems = [{ path: "/", title: "Home" }, ...TOP_NAV];
  const go = (p: string) => () => { window.location.hash = href(p); };
  const searchItems = [
    ...NAV.flatMap((s) => s.items.map((i) => ({ id: i.path, label: i.title, group: s.title, keywords: s.title, onSelect: go(i.path) }))),
    ...menuItems.map((i) => ({ id: i.path, label: i.title, group: "Pages", onSelect: go(i.path) })),
  ];
  return (
    <IconProvider set={iconSet()}>
    <div class={["docs", wide() && "docs--wide"]}>
      <header class="docs-header">
        <button type="button" class="docs-header__menu" ref={menuButton}
          aria-expanded={menuOpen() ? "true" : "false"} aria-controls="docs-menu" onClick={() => setMenu(!menuOpen())}>
          <span class="docs-header__burger" aria-hidden="true"><span /><span /></span>
          <span class="docs-header__brand">Menu</span>
        </button>
        <nav class="docs-header__nav" aria-label="Primary">
          <For each={menuItems}>
            {(item) => <NavLink path={item.path} title={item.title} />}
          </For>
        </nav>
        <ThemeSwitcher class="docs-header__theme" defaultValue={storedTheme()} onChange={persistTheme} />
        <ThemeToggle class="docs-header__toggle" onChange={persistTheme} />
      </header>
      <nav class="docs-nav" aria-label="Documentation">
        <For each={NAV}>{(section) => <NavGroup block="docs-nav" title={section.title} items={section.items} />}</For>
      </nav>
      <Show when={menuOpen()}>
        <nav id="docs-menu" class="docs-menu" aria-label="Documentation menu" ref={menuPanel}
          onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setMenu(false); }}>
          <button type="button" class="docs-menu__search" onClick={openSearch}>
            <Icon name="search" size="sm" />
            Search documentation
          </button>
          <NavGroup block="docs-menu" title="Menu" items={menuItems} />
          <For each={NAV}>{(section) => <NavGroup block="docs-menu" title={section.title} items={section.items} />}</For>
        </nav>
      </Show>
      <CommandMenu items={searchItems} open={searchOpen()} onOpenChange={setSearchOpen} placeholder="Search components and pages..." emptyText="No matching pages." />
      <main class="docs-main" inert={menuOpen() || undefined}>
        <Show when={path() !== "/"} fallback={<Loading fallback={<div class="docs-loading" aria-hidden="true" />}><Home onSearch={openSearch} /></Loading>}>
          <Show when={current()} fallback={<p>Page not found.</p>}>
            {(route) => (
              <Errored fallback={<p>Failed to load this page. Try reloading.</p>}>
                <Loading fallback={<PageLoading route={route()} wide={wide()} />}>
                  <Dynamic component={route().component} />
                </Loading>
              </Errored>
            )}
          </Show>
        </Show>
      </main>
    </div>
    </IconProvider>
  );
}
