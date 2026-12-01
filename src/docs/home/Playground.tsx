import { For, Show, createSignal, onCleanup, onSettled, type Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Switch } from "../../components/Switch";
import { StatusDot } from "../../components/StatusDot";
import { href } from "../router";
import { Message, MessageContent, MessageActions, MessageAction } from "../../components/ai/Message";
import { MessageScroller } from "../../components/ai/MessageScroller";
import { PromptInput, type PromptInputStatus } from "../../components/ai/PromptInput";
import { Suggestions, Suggestion } from "../../components/ai/Suggestion";
import { Reasoning } from "../../components/ai/Reasoning";
import { Tool, ToolHeader, ToolContent, ToolInput, ToolOutput, type ToolState } from "../../components/ai/Tool";
import { Plan, type PlanStep } from "../../components/ai/Plan";
import { Sources, SourcesTrigger, SourcesContent, Source } from "../../components/ai/Sources";
import { InlineCitation, InlineCitationText, InlineCitationCard, type CitationSource } from "../../components/ai/InlineCitation";
import { ModelSelector, type ModelOption } from "../../components/ai/ModelSelector";
import { AiContext } from "../../components/ai/AiContext";

/** One scripted agent reply: what it thinks, which tool (or plan) it uses, and what it answers. */
interface Scenario {
  prompt: string;
  reasoning: string;
  tool?: { name: string; input: unknown; output: unknown; duration: string };
  plan?: PlanStep[];
  answer: string;
  cite?: { text: string; sources: CitationSource[] };
  tokens: number;
}

const solid: CitationSource = { title: "Solid 2.0 release notes", url: "https://github.com/solidjs/solid/releases", description: "Async-first reactivity, Loading and Errored boundaries, omit() and onSettled().", meta: "github.com" };
const docs: CitationSource = { title: "Solid 2.0 support", url: "#/getting-started/solid-2.0-support", description: "What changed for this library when moving to Solid 2.0.", meta: "This site" };

const SCENARIOS: Scenario[] = [
  {
    prompt: "What's new in Solid 2.0?",
    reasoning: "The user wants a short summary. I'll search the release notes, keep the three changes that affect component code and cite where they come from.",
    tool: { name: "web_search", input: { query: "solid 2.0 release notes", max_results: 3 }, output: { results: 3, top: "Solid 2.0 release notes" }, duration: "1.1s" },
    answer: "Three things matter most: async is first class, so Loading and Errored boundaries replace Suspense and ErrorBoundary; splitProps gives way to omit(); and effects split into a tracking half and a side-effect half.",
    cite: { text: "This library already uses all three", sources: [solid, docs] },
    tokens: 18_400,
  },
  {
    prompt: "Why do auth tests fail?",
    reasoning: "Don't guess. Run the auth suite, read the failing assertion, then trace it back to the refresh handler.",
    tool: { name: "run_tests", input: { path: "tests/auth", reporter: "summary" }, output: { passed: 11, failed: 1, failing: "refreshes the token" }, duration: "3.4s" },
    answer: "One of twelve fails: \"refreshes the token\". The handler returns the cached session before the new token arrives, so the assertion reads 'stale'. Awaiting refresh() before reading the session fixes it, and I can open that change for you.",
    tokens: 24_100,
  },
  {
    prompt: "Plan dark mode",
    reasoning: "Dark mode is mostly a token problem. Audit hard-coded colours first, then ship the overrides behind the theme switcher, then check contrast.",
    plan: [
      { id: "a", status: "done", title: "Audit hard-coded colours", detail: "Replace them with --ds-* tokens." },
      { id: "b", status: "active", title: "Add [data-theme=\"dark\"] overrides", detail: "One block in tokens.css." },
      { id: "c", status: "pending", title: "Check contrast in both themes" },
    ],
    answer: "Here's a three-step plan. Approve it and I'll start on the token overrides; the audit is already done.",
    tokens: 15_800,
  },
];

const custom = (text: string): Scenario => ({
  prompt: text,
  reasoning: "Find the components that fit this request, then point at the ones on this page so the reader can see them working.",
  tool: { name: "search_components", input: { query: text }, output: ["Message", "Reasoning", "Tool", "PromptInput"], duration: "0.4s" },
  answer: "Start with Message, Reasoning, Tool and PromptInput: they are all running in this window. Turn on \"Show elements\" to see where each one lives, then open its page for the props.",
  tokens: 9_600,
});

const MODELS: ModelOption[] = [
  { id: "opus", name: "Opus", provider: "Anthropic", description: "Most capable", context: "1M" },
  { id: "sonnet", name: "Sonnet", provider: "Anthropic", description: "Fast and balanced", context: "200K" },
  { id: "haiku", name: "Haiku", provider: "Anthropic", description: "Lowest latency", context: "200K" },
];

interface UserTurn { id: number; kind: "user"; text: string }
interface AgentTurn {
  id: number; kind: "agent"; s: Scenario;
  reasoning: Accessor<string>; thinking: Accessor<boolean>; thought: Accessor<number | undefined>;
  tool: Accessor<ToolState | undefined>; plan: Accessor<boolean>;
  text: Accessor<string>; done: Accessor<boolean>; stopped: Accessor<boolean>;
}
type Turn = UserTurn | AgentTurn;

const icon = (d: string) => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={d} /></svg>
);

/** Wraps an element so "Show elements" can outline it and link to its docs page. */
function Part(props: { name: string; path: string; xray: boolean; children: JSX.Element; class?: string }) {
  return (
    <div class={["home-part", props.class]} data-xray={props.xray ? "" : undefined}>
      <Show when={props.xray}>
        <a class="home-part__tag" href={href(props.path)}>{props.name}</a>
      </Show>
      {props.children}
    </div>
  );
}

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, reduced() ? 0 : ms));

/** A small, scripted agent built only from AI Elements. Nothing leaves the page. */
export function Playground() {
  const [turns, setTurns] = createSignal<Turn[]>([]);
  const [status, setStatus] = createSignal<PromptInputStatus>("ready");
  const [model, setModel] = createSignal("sonnet");
  const [used, setUsed] = createSignal(4_200);
  const [xray, setXray] = createSignal(false);
  let nextId = 0;
  let run = 0;
  let stop: (() => void) | undefined;
  let alive = true;
  onCleanup(() => { alive = false; run++; });

  const busy = () => status() !== "ready";

  const play = async (s: Scenario) => {
    if (busy()) return;
    const me = ++run;
    const live = () => alive && me === run;
    const [reasoning, setReasoning] = createSignal("");
    const [thinking, setThinking] = createSignal(false);
    const [thought, setThought] = createSignal<number | undefined>();
    const [tool, setTool] = createSignal<ToolState | undefined>();
    const [plan, setPlan] = createSignal(false);
    const [text, setText] = createSignal("");
    const [done, setDone] = createSignal(false);
    const [stopped, setStopped] = createSignal(false);
    const turn: AgentTurn = { id: ++nextId, kind: "agent", s, reasoning, thinking, thought, tool, plan, text, done, stopped };
    let toolState: ToolState | undefined;
    const finish = (wasStopped: boolean) => {
      setThinking(false);
      if (toolState === "input-available") setTool("output-error");
      setStopped(wasStopped);
      setDone(true);
      setStatus("ready");
      stop = undefined;
    };
    stop = () => { run++; finish(true); };

    setTurns((t) => [...t, { id: ++nextId, kind: "user", text: s.prompt }]);
    setStatus("submitted");
    await sleep(450);
    if (!live()) return;
    setTurns((t) => [...t, turn]);
    setStatus("streaming");
    setThinking(true);
    const started = Date.now();
    const thoughtWords = s.reasoning.split(" ");
    for (let i = 1; i <= thoughtWords.length; i++) {
      await sleep(28);
      if (!live()) return;
      setReasoning(thoughtWords.slice(0, i).join(" "));
    }
    await sleep(350);
    if (!live()) return;
    setThought(Math.max(1, Math.round((Date.now() - started) / 1000)));
    setThinking(false);
    if (s.tool) {
      toolState = "input-available";
      setTool(toolState);
      await sleep(1100);
      if (!live()) return;
      toolState = "output-available";
      setTool(toolState);
    }
    if (s.plan) setPlan(true);
    await sleep(250);
    const words = s.answer.split(" ");
    for (let i = 1; i <= words.length; i++) {
      await sleep(32);
      if (!live()) return;
      setText(words.slice(0, i).join(" "));
    }
    setUsed((u) => u + s.tokens);
    finish(false);
  };

  const submit = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const known = SCENARIOS.find((s) => s.prompt.toLowerCase() === t.toLowerCase());
    play(known ?? custom(t));
  };
  const reset = () => { stop?.(); run++; setTurns([]); setUsed(4_200); setStatus("ready"); };

  // Play the first conversation once the window is on screen, so the page opens on something moving.
  let root!: HTMLDivElement;
  onSettled(() => {
    if (typeof IntersectionObserver === "undefined") { play(SCENARIOS[0]); return; }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      setTimeout(() => { if (alive && turns().length === 0) play(SCENARIOS[0]); }, 400);
    }, { threshold: 0.3 });
    io.observe(root);
    return () => io.disconnect();
  });

  return (
    <div class="home-play" ref={root} data-xray={xray() ? "" : undefined}>
      <div class="home-play__bar">
        <Part name="Model Selector" path="/ai/model-selector" xray={xray()}>
          <ModelSelector models={MODELS} value={model()} onChange={setModel} />
        </Part>
        <div class="home-play__bar-end">
          <Part name="Context" path="/ai/context" xray={xray()}>
            <AiContext usedTokens={used()} maxTokens={200_000} placement="bottom-end"
              usage={{ input: Math.round(used() * 0.7), output: Math.round(used() * 0.3) }} pricing={{ input: 3, output: 15 }}
              modelId={MODELS.find((m) => m.id === model())?.name} />
          </Part>
          <button type="button" class="home-play__reset" onClick={reset} disabled={turns().length === 0} aria-label="Clear conversation">
            {icon("M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 2.5v3h3")}
          </button>
        </div>
      </div>

      <Part name="Message Scroller" path="/ai/message-scroller" xray={xray()} class="home-play__log">
        <MessageScroller label="Demo conversation" busy={status() === "streaming"} class="home-play__scroller">
          <Show when={turns().length > 0} fallback={
            <div class="home-play__empty">
              <StatusDot tone="success" pulse />
              <p>Pick a prompt below or type your own. Everything here runs in the page.</p>
            </div>
          }>
            <div class="home-play__turns">
              <For each={turns()}>
                {(turn) => turn.kind === "user" ? (
                  <Part name="Message" path="/ai/message" xray={xray()}>
                    <Message from="user"><MessageContent>{turn.text}</MessageContent></Message>
                  </Part>
                ) : <AgentReply turn={turn} xray={xray()} />}
              </For>
            </div>
          </Show>
        </MessageScroller>
      </Part>

      <div class="home-play__compose">
        <Part name="Suggestion" path="/ai/suggestion" xray={xray()}>
          <Suggestions label="Try a prompt">
            <For each={SCENARIOS}>
              {(s) => <Suggestion suggestion={s.prompt} size="sm" disabled={busy()} onSuggestionClick={submit} />}
            </For>
          </Suggestions>
        </Part>
        <Part name="Prompt Input" path="/ai/prompt-input" xray={xray()}>
          <PromptInput status={status()} onStop={() => stop?.()} onSubmit={(m) => submit(m.text)}
            placeholder="Ask the demo agent anything..." aria-label="Demo prompt" />
        </Part>
      </div>

      <div class="home-play__xray">
        <Switch size="sm" label="Show elements" checked={xray()} onChange={setXray} />
      </div>
    </div>
  );
}

function AgentReply(props: { turn: AgentTurn; xray: boolean }) {
  const t = props.turn;
  const [liked, setLiked] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  return (
    <Message from="assistant">
      <div class="home-play__agent">
        <Part name="Reasoning" path="/ai/reasoning" xray={props.xray}>
          <Reasoning streaming={t.thinking()} duration={t.thought()}>{t.reasoning()}</Reasoning>
        </Part>
        <Show when={t.tool() && t.s.tool}>
          {(tool) => (
            <Part name="Tool" path="/ai/tool" xray={props.xray}>
              <Tool>
                <ToolHeader name={tool().name} state={t.tool()!} duration={t.tool() === "output-available" ? tool().duration : undefined} />
                <ToolContent>
                  <ToolInput input={tool().input} />
                  <Show when={t.tool() === "output-available"}><ToolOutput output={tool().output} /></Show>
                </ToolContent>
              </Tool>
            </Part>
          )}
        </Show>
        <Show when={t.plan() && t.s.plan}>
          {(steps) => (
            <Part name="Plan" path="/ai/plan" xray={props.xray}>
              <Plan title="Dark mode rollout" steps={steps()} streaming={!t.done()} defaultOpen />
            </Part>
          )}
        </Show>
        <Show when={t.text() || t.stopped()}>
          <Part name="Message" path="/ai/message" xray={props.xray}>
            <MessageContent>
              {t.text()}
              <Show when={t.done() && !t.stopped() && t.s.cite}>
                {(cite) => (
                  <>
                    {" "}
                    <Part name="Inline Citation" path="/ai/inline-citation" xray={props.xray} class="home-part--inline">
                      <InlineCitation>
                        <InlineCitationText>{cite().text}</InlineCitationText>
                        <InlineCitationCard sources={cite().sources} />
                      </InlineCitation>
                    </Part>.
                  </>
                )}
              </Show>
              <Show when={t.stopped()}><span class="home-play__stopped">{t.text() ? " (stopped)" : "Stopped before answering."}</span></Show>
            </MessageContent>
          </Part>
        </Show>
        <Show when={t.done() && !t.stopped()}>
          <Show when={t.s.cite}>
            {(cite) => (
              <Part name="Sources" path="/ai/sources" xray={props.xray}>
                <Sources>
                  <SourcesTrigger count={cite().sources.length} />
                  <SourcesContent>
                    <For each={cite().sources}>{(s) => <Source href={s.url} title={s.title} />}</For>
                  </SourcesContent>
                </Sources>
              </Part>
            )}
          </Show>
          <MessageActions>
            <MessageAction label={copied() ? "Copied" : "Copy"} onClick={() => {
              navigator.clipboard?.writeText(t.text()).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => {});
            }}>{icon("M5 5V2.5h8.5V11H11M2.5 5h8.5v8.5H2.5z")}</MessageAction>
            <MessageAction label="Good response" pressed={liked()} onClick={() => setLiked(!liked())}>
              {icon("M5 7v6.5H2.5V7zM5 7l2.5-5a1.5 1.5 0 0 1 1.5 1.5V6h3.6a1.4 1.4 0 0 1 1.4 1.6l-.8 4.6a1.6 1.6 0 0 1-1.6 1.3H5")}
            </MessageAction>
          </MessageActions>
        </Show>
      </div>
    </Message>
  );
}
