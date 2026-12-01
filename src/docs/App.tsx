import { Errored, For, Loading, Show, createMemo, createSignal, lazy } from "solid-js";
import { Dynamic } from "@solidjs/web";
import { NAV, ROUTES, TOP_NAV, CREATE_PATH, BLOCKS_PATH, ICONS_PATH } from "./nav";
import { href, path } from "./router";
import { ThemeSwitcher, ThemeToggle } from "../components/ThemeSwitcher";
import { CommandMenu } from "../components/CommandMenu";
import { PageLoading } from "./PageLoading";
import { Icon, IconProvider } from "../icons";
import { iconSet } from "./iconLibrary";
import "./docs.css";

// The homepage carries the live AI Elements demo; load it on its own so docs pages stay light.
const Home = lazy(() => import("./home/Home").then((m) => ({ default: m.Home })));

export function App() {
  const current = createMemo(() => ROUTES.find((r) => r.path === path()));
  const wide = () => path() === "/" || path() === CREATE_PATH || path() === BLOCKS_PATH || path() === ICONS_PATH;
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
  // Mobile menu: a full-screen panel under the header (shadcn-style) that the burger toggles.
  // The header stays usable; the page behind is inert and doesn't scroll.
  const [menuOpen, setMenuOpen] = createSignal(false);
  const [searchOpen, setSearchOpen] = createSignal(false);
  let menuButton: HTMLButtonElement | undefined;
  let menuPanel: HTMLElement | undefined;
  // Put focus on Search without scrolling, then centre the current page's link in the list.
  const focusMenu = () => {
    menuPanel?.querySelector<HTMLElement>(".docs-menu__search")?.focus({ preventScroll: true });
    const link = menuPanel?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!link || !menuPanel) return;
    const offset = link.getBoundingClientRect().top - menuPanel.getBoundingClientRect().top;
    menuPanel.scrollTop += offset - (menuPanel.clientHeight - link.offsetHeight) / 2;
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
  // Growing past the phone breakpoint hides the burger: don't leave the page locked behind it.
  window.matchMedia("(max-width: 768px)").addEventListener("change", (e) => { if (!e.matches) setMenu(false); });
  const openSearch = () => { setMenu(false); setSearchOpen(true); };
  const searchItems = [
    ...NAV.flatMap((s) => s.items.map((i) => ({ id: i.path, label: i.title, group: s.title, keywords: s.title, onSelect: () => { window.location.hash = href(i.path); } }))),
    ...TOP_NAV.map((i) => ({ id: i.path, label: i.title, group: "Pages", onSelect: () => { window.location.hash = href(i.path); } })),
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
                  <a href={href(item.path)} aria-current={path() === item.path ? "page" : undefined}>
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
    <IconProvider set={iconSet()}>
    <div class={wide() ? "docs docs--wide" : "docs"}>
      <header class="docs-header">
        <button type="button" class="docs-header__menu" ref={menuButton} aria-label={menuOpen() ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen() ? "true" : "false"} aria-controls="docs-menu" onClick={() => setMenu(!menuOpen())}>
          <span class="docs-header__burger" aria-hidden="true"><span /><span /></span>
        </button>
        <a class="docs-header__brand" href="#/">Design System</a>
        <nav class="docs-header__nav" aria-label="Primary">
          <For each={TOP_NAV}>
            {(item) => <a href={href(item.path)} aria-current={path() === item.path ? "page" : undefined}>{item.title}</a>}
          </For>
        </nav>
        <button type="button" class="docs-header__dir" aria-pressed={rtl() ? "true" : "false"} aria-label="Toggle right-to-left layout" onClick={toggleRtl}>{rtl() ? "RTL" : "LTR"}</button>
        <ThemeSwitcher class="docs-header__theme" onChange={persistTheme} />
        <ThemeToggle class="docs-header__toggle" onChange={persistTheme} />
      </header>
      <nav class="docs-nav" aria-label="Documentation">
        <NavLinks />
      </nav>
      <Show when={menuOpen()}>
        <nav id="docs-menu" class="docs-menu" aria-label="Documentation menu" ref={menuPanel}
          onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setMenu(false); }}>
          <button type="button" class="docs-menu__search" onClick={openSearch}>
            <Icon name="search" size="sm" />
            Search documentation
          </button>
          <div class="docs-menu__group">
            <h2 class="docs-menu__title">Menu</h2>
            <ul>
              <li><a href="#/" aria-current={path() === "/" ? "page" : undefined}>Home</a></li>
              <For each={TOP_NAV}>
                {(item) => <li><a href={href(item.path)} aria-current={path() === item.path ? "page" : undefined}>{item.title}</a></li>}
              </For>
            </ul>
          </div>
          <For each={NAV}>
            {(section) => (
              <div class="docs-menu__group">
                <h2 class="docs-menu__title">{section.title}</h2>
                <ul>
                  <For each={section.items}>
                    {(item) => <li><a href={href(item.path)} aria-current={path() === item.path ? "page" : undefined}>{item.title}</a></li>}
                  </For>
                </ul>
              </div>
            )}
          </For>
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
