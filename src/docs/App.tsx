import { Errored, For, Loading, Show, createMemo, createSignal } from "solid-js";
import { Dynamic } from "@solidjs/web";
import { NAV, ROUTES, TOP_NAV, CREATE_PATH, BLOCKS_PATH } from "./nav";
import { href, path } from "./router";
import { ThemeSwitcher } from "../components/ThemeSwitcher";
import { CommandMenu } from "../components/CommandMenu";
import { Drawer } from "../components/Drawer";
import { Home } from "./Home";
import "./docs.css";

export function App() {
  const current = createMemo(() => ROUTES.find((r) => r.path === path()));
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
    <div class={path() === CREATE_PATH || path() === BLOCKS_PATH ? "docs docs--wide" : "docs"}>
      <header class="docs-header">
        <button type="button" class="docs-header__menu" aria-label="Open menu" aria-haspopup="dialog" onClick={() => setMenuOpen(true)}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" /></svg>
        </button>
        <a class="docs-header__brand" href="#/">Design System</a>
        <nav class="docs-header__nav" aria-label="Primary">
          <For each={TOP_NAV}>
            {(item) => <a href={href(item.path)} aria-current={path() === item.path ? "page" : undefined}>{item.title}</a>}
          </For>
        </nav>
        <button type="button" class="docs-header__dir" aria-pressed={rtl() ? "true" : "false"} aria-label="Toggle right-to-left layout" onClick={toggleRtl}>{rtl() ? "RTL" : "LTR"}</button>
        <ThemeSwitcher onChange={persistTheme} />
      </header>
      <nav class="docs-nav" aria-label="Documentation">
        <NavLinks />
      </nav>
      <Drawer side={rtl() ? "right" : "left"} title="Menu" open={menuOpen()} onOpenChange={setMenuOpen}>
        <nav class="docs-nav docs-nav--drawer" aria-label="Documentation menu" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setMenuOpen(false); }}>
          <For each={TOP_NAV}>
            {(item) => <ul class="docs-nav__top"><li><a href={href(item.path)} aria-current={path() === item.path ? "page" : undefined}>{item.title}</a></li></ul>}
          </For>
          <NavLinks />
        </nav>
      </Drawer>
      <CommandMenu items={searchItems} placeholder="Search components and pages..." emptyText="No matching pages." />
      <main class="docs-main">
        <Show when={path() !== "/"} fallback={<Home />}>
          <Show when={current()} fallback={<p>Page not found.</p>}>
            {(route) => (
              <Errored fallback={<p>Failed to load this page. Try reloading.</p>}>
                <Loading fallback={<p>Loading…</p>}>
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
