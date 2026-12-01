import { For } from "solid-js";
import { NAV } from "./nav";
import { href } from "./router";
import { Button, Badge, Card, Switch, TextField, Avatar, AvatarGroup } from "../index";
import "./Home.css";

const colors = ["primary", "success", "danger", "text", "text-muted", "border", "surface", "bg"];

export function Home() {
  const resources = NAV.find((s) => s.id === "resources")!;
  const sections = NAV.filter((s) => s.id !== "resources");
  return (
    <div class="home">
      <section class="home-hero">
        <Badge tone="neutral">v0.1 · SolidJS 2.0</Badge>
        <h1 class="home-hero__title">Build interfaces with a small, sharp design system.</h1>
        <p class="home-hero__lead">
          Design tokens and accessible components for SolidJS, a docs site, and a CLI that helps coding agents pick the right component.
        </p>
        <div class="home-hero__actions">
          <a class="home-link" href={href("/getting-started/installation")}><Button>Get started</Button></a>
          <a class="home-link" href={href("/components/button")}><Button variant="secondary">Browse components</Button></a>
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
        <For each={sections}>
          {(s) => (
            <Card title={s.title} interactive>
              <p class="home-muted">{s.items.length} pages</p>
              <ul class="home-list">
                <For each={s.items.slice(0, 5)}>
                  {(i) => <li><a href={href(i.path)}>{i.title}</a></li>}
                </For>
              </ul>
              <a class="home-more" href={href(s.items[0].path)}>View all {s.title.toLowerCase()} →</a>
            </Card>
          )}
        </For>
        <Card title={resources.title} interactive>
          <p class="home-muted">{resources.items.length} pages</p>
          <ul class="home-list">
            <For each={resources.items}>{(i) => <li><a href={href(i.path)}>{i.title}</a></li>}</For>
          </ul>
        </Card>
      </section>
    </div>
  );
}
