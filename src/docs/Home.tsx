import { For, Show } from "solid-js";
import { NAV } from "./nav";
import { href } from "./router";
import { Button, Badge, Card, Switch, TextField, Avatar, AvatarGroup, Icon } from "../index";
import "./Home.css";

const colors = ["primary", "success", "danger", "text", "text-muted", "border", "surface", "bg"];

export function Home() {
  return (
    <div class="home">
      <section class="home-hero">
        <Badge tone="neutral">v0.2 · SolidJS 2.0</Badge>
        <h1 class="home-hero__title">Build interfaces with a small, sharp design system.</h1>
        <p class="home-hero__lead">
          Design tokens and accessible components for SolidJS, a docs site, and a CLI that helps coding agents pick the right component.
        </p>
        <div class="home-hero__actions">
          {/* Links styled as buttons: a <button> nested in <a> is invalid interactive content. */}
          <a class="home-link ds-btn ds-btn--primary ds-btn--md ds-btn--square" href={href("/getting-started/installation")}><span class="ds-btn__label">Get started</span></a>
          <a class="home-link ds-btn ds-btn--secondary ds-btn--md ds-btn--square" href={href("/components/button")}><span class="ds-btn__label">Browse components</span></a>
        </div>
        <pre class="home-code"><code>npm run ds -- docs suggest "settings page with email field"</code></pre>
      </section>

      <section class="home-preview" aria-label="Component preview">
        <Card title="Live preview">
          <div class="home-preview__row">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </div>
          <div class="home-preview__row">
            <Badge tone="success">Success</Badge>
            <Badge tone="danger">Danger</Badge>
            <Badge tone="outline">Outline</Badge>
            <AvatarGroup>
              <Avatar name="Ada Lovelace" />
              <Avatar name="Grace Hopper" />
            </AvatarGroup>
            <Switch label="Notifications" />
          </div>
          <TextField label="Email" placeholder="you@example.com" />
        </Card>
        <Card title="Tokens">
          <div class="home-swatches">
            <For each={colors}>
              {(c) => (
                <div class="home-swatch">
                  <span class="home-swatch__chip" style={{ background: `var(--ds-${c})` }} />
                  <code>--ds-{c}</code>
                </div>
              )}
            </For>
          </div>
        </Card>
      </section>

      <section class="home-sections">
        <For each={NAV}>
          {(s) => (
            <Card title={s.title} interactive>
              <p class="home-muted">{s.items.length} pages</p>
              <ul class="home-list">
                <For each={s.items.slice(0, 5)}>
                  {(i) => <li><a href={href(i.path)}>{i.title}</a></li>}
                </For>
              </ul>
              <Show when={s.items.length > 5}>
                <a class="home-more" href={href(s.items[5].path)}>{s.items.length - 5} more <Icon name="arrow-right" size="xs" class="ds-icon--mirror-rtl" /></a>
              </Show>
            </Card>
          )}
        </For>
      </section>
    </div>
  );
}
