import { Errored, For, Loading, Show, createMemo, createSignal } from "solid-js";
import { Dynamic } from "@solidjs/web";
import { NAV, ROUTES, TOP_NAV, CREATE_PATH, BLOCKS_PATH } from "./nav";
import { href, path } from "./router";
import { ThemeSwitcher } from "../components/ThemeSwitcher";
import { ThemeToggle } from "../components/ThemeToggle";
import { CommandMenu } from "../components/CommandMenu";
import { Drawer } from "../components/Drawer";
import { Home } from "./Home";
import { PageLoading } from "./PageLoading";
import "./docs.css";

export function App() {
  const current = createMemo(() => ROUTES.find((r) => r.path === path()));
  const wide = () => path() === CREATE_PATH || path() === BLOCKS_PATH;
  // ThemeSwitcher applies data-theme before onChange; persist the resolved value.
  const persistTheme = () => {
    try { localStorage.setItem("ds-theme", document.documentElement.dataset.theme ?? "light"); } catch {}
  };
  const [rtl, setRtl] = createSignal(document.documentElement.dir === "rtl");
  const toggleRtl = () => {
    const next = !rtl();
    document.documentElement.dir = next ? "rtl" : "ltr";
    setRtl(next);
    try { localStorage.setItem("ds-dir", next ? "rtl" : "ltr"); } catch {}
  };
  const [menuOpen, setMenuOpen] = createSignal(false);
  const [searchOpen, setSearchOpen] = createSignal(false);
  const openSearch = () => { setMenuOpen(false); setSearchOpen(true); };
  // Keep focus on Search without scrolling, then centre the current page's link in the list.
  let drawerNav: HTMLElement | undefined;
  const focusMenu = (e: Event) => {
    e.preventDefault();
    drawerNav?.querySelector<HTMLElement>(".docs-nav__search")?.focus({ preventScroll: true });
    const link = drawerNav?.querySelector<HTMLElement>('[aria-current="page"]');
    const list = drawerNav?.closest<HTMLElement>(".ds-drawer__body");
    if (!link || !list) return;
    const offset = link.getBoundingClientRect().top - list.getBoundingClientRect().top;
    list.scrollTop += offset - (list.clientHeight - link.offsetHeight) / 2;
  };
  const ariaCurrent = (p: string) => (path() === p ? "page" : undefined);
  const go = (p: string) => () => { window.location.hash = href(p); };
  const searchItems = [
    ...NAV.flatMap((s) => s.items.map((i) => ({ id: i.path, label: i.title, group: s.title, keywords: s.title, onSelect: go(i.path) }))),
    ...TOP_NAV.map((i) => ({ id: i.path, label: i.title, group: "Pages", onSelect: go(i.path) })),
  ];
  const NavLinks = () => (
    <For each={NAV}>
      {(section) => (
        <div class="docs-nav__section">
          <h2 class="docs-nav__title">{section.title}</h2>
          <ul>
            <For each={section.items}>
              {(item) => (
                <li>
                  <a href={href(item.path)} aria-current={ariaCurrent(item.path)}>
                    {item.title}
                  </a>
                </li>
              )}
            </For>
          </ul>
        </div>
      )}
    </For>
  );
  return (
    <div class={wide() ? "docs docs--wide" : "docs"}>
      <header class="docs-header">
        <button type="button" class="docs-header__menu" aria-label="Open menu" aria-haspopup="dialog" onClick={() => setMenuOpen(true)}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" /></svg>
        </button>
        <a class="docs-header__brand" href="#/">Design System</a>
        <nav class="docs-header__nav" aria-label="Primary">
          <For each={TOP_NAV}>
            {(item) => <a href={href(item.path)} aria-current={ariaCurrent(item.path)}>{item.title}</a>}
          </For>
        </nav>
        <button type="button" class="docs-header__dir" aria-pressed={rtl() ? "true" : "false"} aria-label="Toggle right-to-left layout" onClick={toggleRtl}>{rtl() ? "RTL" : "LTR"}</button>
        <ThemeSwitcher class="docs-header__theme" onChange={persistTheme} />
        <ThemeToggle class="docs-header__toggle" onChange={persistTheme} />
      </header>
      <nav class="docs-nav" aria-label="Documentation">
        <NavLinks />
      </nav>
      <Drawer side="start" title="Menu" open={menuOpen()} onOpenChange={setMenuOpen} onOpenAutoFocus={focusMenu}>
        <nav class="docs-nav docs-nav--drawer" aria-label="Documentation menu" ref={drawerNav}
          onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setMenuOpen(false); }}>
          <ul class="docs-nav__top">
            <li>
              <button type="button" class="docs-nav__search" onClick={openSearch}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
                Search
              </button>
            </li>
            <For each={TOP_NAV}>
              {(item) => <li><a href={href(item.path)} aria-current={ariaCurrent(item.path)}>{item.title}</a></li>}
            </For>
          </ul>
          <NavLinks />
        </nav>
      </Drawer>
      <CommandMenu items={searchItems} open={searchOpen()} onOpenChange={setSearchOpen} placeholder="Search components and pages..." emptyText="No matching pages." />
      <main class="docs-main">
        <Show when={path() !== "/"} fallback={<Home />}>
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
  );
}
