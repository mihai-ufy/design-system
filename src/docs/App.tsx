import { Errored, For, Loading, Show, createMemo } from "solid-js";
import { Dynamic } from "@solidjs/web";
import { NAV, ROUTES } from "./nav";
import { href, path } from "./router";
import { ThemeSwitcher } from "../components/ThemeSwitcher";
import { Home } from "./Home";
import "./docs.css";

export function App() {
  const current = createMemo(() => ROUTES.find((r) => r.path === path()));
  // ThemeSwitcher applies data-theme before onChange; persist the resolved value.
  const persistTheme = () => {
    try { localStorage.setItem("ds-theme", document.documentElement.dataset.theme ?? "light"); } catch {}
  };
  return (
    <div class="docs">
      <header class="docs-header">
        <a class="docs-header__brand" href="#/">Design System</a>
        <ThemeSwitcher onChange={persistTheme} />
      </header>
      <nav class="docs-nav" aria-label="Documentation">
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
      </nav>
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
