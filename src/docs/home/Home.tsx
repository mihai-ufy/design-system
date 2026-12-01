import { For, Show } from "solid-js";
import { NAV } from "../nav";
import { href } from "../router";
import { Badge } from "../../components/Badge";
import { Snippet } from "../../components/Snippet";
import { Button } from "../../components/Button";
import { Switch } from "../../components/Switch";
import { Slider } from "../../components/Slider";
import { Avatar, AvatarGroup } from "../../components/Avatar";
import { Progress } from "../../components/Progress";
import { KeyboardInput } from "../../components/KeyboardInput";
import { Terminal } from "../../components/ai/Terminal";
import { Playground } from "./Playground";
import { Gallery } from "./Gallery";
import "./Home.css";

const section = (id: string) => NAV.find((s) => s.id === id)!;

const CLI = [
  "\x1b[2m$ npm run ds -- docs suggest \"chat that streams answers and shows tool calls\"\x1b[0m",
  "\x1b[1mTool\x1b[0m        ai       Collapsible container for one tool call.",
  "\x1b[1mChat\x1b[0m        ai       Chat component for AI interfaces.",
  "\x1b[1mSubagent\x1b[0m    ai       Collapsible card showing a subagent run.",
  "",
  "\x1b[2m$ npm run ds -- docs lookup Reasoning\x1b[0m",
  "\x1b[1mReasoning\x1b[0m \x1b[32m(available, ai)\x1b[0m",
  "Collapsible panel that shows a model's thinking.",
  "\x1b[36mimport\x1b[0m { Reasoning } \x1b[36mfrom\x1b[0m \"design-system\";",
  "  streaming   boolean   Opens while the model thinks.",
  "  duration    number    Seconds spent thinking.",
].join("\n");

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="home-arrow"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
);

export function Home(props: { onSearch?: () => void }) {
  const ai = section("ai");
  const components = section("components");
  return (
    <div class="home">
      <section class="home-hero" aria-labelledby="home-title">
        <div class="home-hero__copy">
          <a class="home-pill" href={href("/ai/chat")}>
            <Badge tone="info" size="sm">New</Badge>
            <span>{ai.items.length} AI Elements for SolidJS 2.0</span>
            <Arrow />
          </a>
          <h1 id="home-title" class="home-hero__title">Build AI interfaces that <span class="home-hero__accent">think out loud.</span></h1>
          <p class="home-hero__lead">
            Messages, reasoning, tool calls, plans, citations and approvals as composable, accessible components, on top of {components.items.length} core
            components and one set of design tokens.
          </p>
          <div class="home-hero__actions">
            {/* Links styled as buttons: a <button> nested in <a> is invalid interactive content. */}
            <a class="home-btn ds-btn ds-btn--primary ds-btn--lg ds-btn--square" href={href("/ai/chat")}><span class="ds-btn__label">Explore AI Elements</span></a>
            <a class="home-btn ds-btn ds-btn--secondary ds-btn--lg ds-btn--square" href={href("/getting-started/installation")}><span class="ds-btn__label">Get started</span></a>
          </div>
          <Snippet class="home-hero__snippet" text="npm install solid-js @solidjs/web @kobalte/core" />
          <ul class="home-hero__facts">
            <li><strong>Streaming-first</strong> states for every element</li>
            <li><strong>Accessible</strong> keyboard and screen-reader support</li>
            <li><strong>Themeable</strong> light, dark and RTL from tokens</li>
          </ul>
        </div>
        <div class="home-hero__demo">
          <div class="home-hero__glow" aria-hidden="true" />
          <Playground />
        </div>
      </section>

      <section class="home-band" aria-labelledby="home-elements">
        <div class="home-head">
          <p class="home-eyebrow">The full agent loop</p>
          <h2 id="home-elements" class="home-head__title">Every part of an agent run, as a component.</h2>
          <p class="home-head__lead">Not just a chat box. Plans, approvals, terminals, test runs and diffs: the pieces you need once the model starts doing work. All of these are live.</p>
        </div>
        <Gallery />
        <nav class="home-chips" aria-label="All AI Elements">
          <For each={ai.items}>
            {(item) => <a class="home-chip" href={href(item.path)}>{item.title}</a>}
          </For>
        </nav>
      </section>

      <section class="home-band home-split" aria-labelledby="home-agents">
        <div class="home-split__copy">
          <p class="home-eyebrow">Made for coding agents</p>
          <h2 id="home-agents" class="home-head__title">Docs your agent can read.</h2>
          <p class="home-head__lead">The same registry that powers this site answers your coding agent: which component fits a task, its props, and what to avoid.</p>
          <ul class="home-list">
            <li><a href={href("/getting-started/llms-txt")}><strong>llms.txt</strong><span>Every page and prop in one plain-text file.</span><Arrow /></a></li>
            <li><a href={href("/getting-started/introduction")}><strong>ds CLI</strong><span>suggest, search, lookup and validate, with no dependencies.</span><Arrow /></a></li>
            <li><a href={href("/resources/accessibility")}><strong>Accessibility notes</strong><span>Keyboard maps and ARIA for each component.</span><Arrow /></a></li>
          </ul>
        </div>
        <Terminal class="home-split__term" title="ds" output={CLI} />
      </section>

      <section class="home-band home-split home-split--flip" aria-labelledby="home-core">
        <div class="home-core" aria-label="Core component preview">
          <div class="home-core__card">
            <div class="home-core__row">
              <Button>Deploy</Button>
              <Button variant="secondary">Preview</Button>
              <Button variant="ghost">Cancel</Button>
            </div>
            <div class="home-core__row">
              <Badge tone="success">Passing</Badge>
              <Badge tone="warning">Review</Badge>
              <Badge tone="outline">v0.2</Badge>
              <AvatarGroup>
                <Avatar name="Ada Lovelace" size="sm" />
                <Avatar name="Grace Hopper" size="sm" />
                <Avatar name="Alan Turing" size="sm" />
              </AvatarGroup>
            </div>
            <Slider label="Temperature" defaultValue={0.7} min={0} max={1} step={0.1} showValue />
            <Progress value={68} label="Context used" />
            <div class="home-core__row home-core__row--between">
              <Switch label="Stream responses" defaultChecked />
              <span class="home-core__kbd">Search <KeyboardInput keys={["⌘", "K"]} size="sm" /></span>
            </div>
          </div>
        </div>
        <div class="home-split__copy">
          <p class="home-eyebrow">Underneath</p>
          <h2 id="home-core" class="home-head__title">A complete system, not a chat widget.</h2>
          <p class="home-head__lead">
            The AI Elements are built from the same {components.items.length} components you use for the rest of your product: buttons, menus,
            tables, date pickers and overlays, all driven by one set of tokens.
          </p>
          <div class="home-split__actions">
            <a class="home-btn ds-btn ds-btn--secondary ds-btn--md ds-btn--square" href={href("/components/button")}><span class="ds-btn__label">Browse components</span></a>
            <a class="home-btn ds-btn ds-btn--ghost ds-btn--md ds-btn--square" href={href("/create")}><span class="ds-btn__label">Make a theme</span></a>
            <button type="button" class="home-btn ds-btn ds-btn--ghost ds-btn--md ds-btn--square" onClick={() => props.onSearch?.()}><span class="ds-btn__label">Search the docs</span></button>
          </div>
        </div>
      </section>

      <footer class="home-map" aria-label="All documentation">
        <For each={NAV}>
          {(s) => (
            <div class="home-map__col">
              <h2 class="home-map__title">{s.title}</h2>
              <ul>
                <For each={s.id === "components" || s.id === "ai" ? s.items.slice(0, 8) : s.items}>
                  {(i) => <li><a href={href(i.path)}>{i.title}</a></li>}
                </For>
                <Show when={s.items.length > 8}>
                  <li><a class="home-map__more" href={href(s.items[8].path)}>{s.items.length - 8} more</a></li>
                </Show>
              </ul>
            </div>
          )}
        </For>
      </footer>
    </div>
  );
}
