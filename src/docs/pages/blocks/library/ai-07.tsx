import { For, Show, createSignal, onCleanup } from "solid-js";
import {
  AiContext, Attachment, Badge, Bubble, BubbleContent, BubbleGroup, BubbleReactions, Button, Card, Chat,
  ChatInput, ChatMessage, Checkpoint, CheckpointIcon, CheckpointLabel, CheckpointTrigger, Confirmation,
  ConfirmationAccepted, ConfirmationAction, ConfirmationActions, ConfirmationRejected, ConfirmationRequest,
  ConfirmationTitle, ContextCard, FileTree, Feedback, Link, Marker, MarkerContent, MarkerIcon, MessageScroller,
  ModelSelector, Questionnaire, ReasoningEffortSelector, RelativeTimeCard, Separator, Stack, StackTrace, Subagent, Text, Trace,
  TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine,
  TraceLink, TraceTitle, type ConfirmationState, type ModelOption, type QuestionnaireAnswers, type ReasoningEffort,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Agent session", category: "AI", description: "A coding agent fixing an expired refresh token: a Chat thread with attachments, a model and context picker, a confirmation before tests run, and the files, trace and stack it touched.", height: 1180 };

const MODELS: ModelOption[] = [
  { id: "atlas-large", name: "Atlas Large", provider: "Atlas", description: "Best for complex work", context: "200K", efforts: ["low", "medium", "high", "max"], badge: "New" },
  { id: "atlas-fast", name: "Atlas Fast", provider: "Atlas", description: "Quick everyday answers", context: "128K", efforts: ["low", "medium"] },
  { id: "nimbus-mini", name: "Nimbus Mini", provider: "Nimbus", description: "Cheapest, no reasoning", context: "32K" },
];
const STACK = [
  "TypeError: Cannot read properties of undefined (reading 'refreshToken')",
  "    at rotateRefreshToken (src/auth/session.ts:118:24)",
  "    at handleRefresh (src/auth/refresh.ts:42:18)",
  "    at runTest (node_modules/vitest/dist/chunk-runner.js:118:5)",
].join("\n");
const FILES = [
  { path: "src/auth/session.ts", status: "modified" as const },
  { path: "src/auth/refresh.ts", status: "modified" as const },
  { path: "src/auth/session.test.ts", status: "added" as const },
  { path: "src/routes/token.ts", status: "deleted" as const },
];
const TRACE_ROWS = [
  "session.log", "refresh.ts:42", "session.ts:118", "token route removed", "2 new tests",
];

export default function Ai07() {
  const [model, setModel] = createSignal("atlas-large");
  const [effort, setEffort] = createSignal<ReasoningEffort>("medium");
  const [thread, setThread] = createSignal<{ role: "user" | "assistant"; text: string }[]>([
    { role: "user", text: "Refresh tokens are expiring after the first rotation. Can you find why and fix it?" },
    { role: "assistant", text: "Found it: rotateRefreshToken reads the old token after the store has already replaced it, so the second rotation gets undefined. I will guard the rotation and add a regression test." },
  ]);
  const [busy, setBusy] = createSignal(false);
  const [attachment, setAttachment] = createSignal(true);
  const [approval, setApproval] = createSignal<ConfirmationState>("approval-requested");
  const [selected, setSelected] = createSignal("src/auth/session.ts");
  const [notice, setNotice] = createSignal("");
  const [answers, setAnswers] = createSignal<QuestionnaireAnswers | null>(null);
  const [feedbackSent, setFeedbackSent] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => { if (timer) clearTimeout(timer); });

  const current = () => MODELS.find((m) => m.id === model())!;
  const usedTokens = () => 8420 + thread().length * 1200;
  const send = (text: string) => {
    if (busy()) return;
    setThread((t) => [...t, { role: "user", text }]);
    setBusy(true);
    timer = setTimeout(() => {
      setThread((t) => [...t, { role: "assistant", text: "On it. I will check the rotation guard first, then run the auth tests before touching the token route." }]);
      setBusy(false);
    }, 900);
  };
  const restore = () => {
    setApproval("approval-requested");
    setNotice("Restored to the checkpoint after the session audit. The confirmation is open again.");
  };

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box" }}>
        <Stack direction="row" justify="between" align="start" wrap style={{ "min-width": 0 }}>
          <div style={{ "min-width": 0 }}>
            <Text weight="semibold" as="h3">Fix expired refresh tokens</Text>
            <Text size="sm" color="muted">Agent session · Atlas Large · started 2 hours ago</Text>
          </div>
          <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
            <ModelSelector models={MODELS} value={model()} onChange={setModel} />
            <Show when={current().efforts?.length}>
              <ReasoningEffortSelector value={effort()} onChange={setEffort} efforts={current().efforts} />
            </Show>
            <AiContext usedTokens={usedTokens()} maxTokens={200_000} modelId={current().name}
              usage={{ input: 6200, output: 2400, reasoning: 900, cached: 1800 }} pricing={{ input: 3, output: 12 }} />
          </Stack>
        </Stack>

        <Text size="sm">
          The agent is fixing the <ContextCard
            content={<Text size="sm">A short-lived token the client sends to mint a fresh access token. Rotating it replaces the stored value, so the old one must be read before the store changes.</Text>}
          >refresh token</ContextCard> expiry in the session store: first the failing rotation, then the tests that prove it.
        </Text>

        <Chat label="Refresh token session" height="340px"
          footer={<ChatInput onSend={send} busy={busy()} onStop={() => { if (timer) clearTimeout(timer); setBusy(false); }} placeholder="Ask the agent to keep going..." />}>
          <For each={thread()}>{(t, i) => (
            <ChatMessage role={t.role} meta={i() === 0 ? <span>Attached the failing run</span> : undefined}>
              {t.text}
              <Show when={i() === 0 && attachment()}>
                <div style={{ margin: "var(--ds-space-2) 0 0" }}>
                  <Attachment name="session.log" mediaType="text/plain" description="12 KB · failed run" onRemove={() => setAttachment(false)} />
                </div>
              </Show>
            </ChatMessage>
          )}</For>
          <Show when={busy()}><ChatMessage role="assistant" streaming /></Show>
        </Chat>

        <Marker variant="separator">
          <MarkerIcon><Icon name="bot" size="xs" /></MarkerIcon>
          <MarkerContent shimmer>Agent started · {current().name} · {effort()} effort</MarkerContent>
        </Marker>

        <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: "var(--ds-space-4)", "align-items": "start" }}>
          <Stack gap={3} style={{ "min-width": 0 }}>
            <Confirmation state={approval()}>
              <ConfirmationTitle>Run the integration suite?</ConfirmationTitle>
              <ConfirmationRequest>
                <Text size="sm">The agent wants to run <Badge size="sm" mono>npm run test</Badge> against the rotation guard before it edits the token route. Nothing is changed until you approve.</Text>
              </ConfirmationRequest>
              <ConfirmationAccepted>Approved — the suite is running.</ConfirmationAccepted>
              <ConfirmationRejected>Denied — no tests were run.</ConfirmationRejected>
              <ConfirmationActions>
                <ConfirmationAction variant="danger" onClick={() => setApproval("denied")}>Deny</ConfirmationAction>
                <ConfirmationAction onClick={() => setApproval("approved")}>Approve</ConfirmationAction>
              </ConfirmationActions>
            </Confirmation>
            <Show when={approval() !== "approval-requested"}>
              <Button size="sm" variant="secondary" onClick={() => setApproval("approval-requested")}>Ask again</Button>
            </Show>
            <Checkpoint>
              <CheckpointIcon><Icon name="bookmark" size="xs" /></CheckpointIcon>
              <CheckpointLabel>After session audit</CheckpointLabel>
              <CheckpointTrigger aria-label="Restore to checkpoint: after session audit" tooltip="Restore the conversation to this point" onClick={restore}>Restore</CheckpointTrigger>
            </Checkpoint>
            <StackTrace trace={STACK} defaultOpen={false} aria-label="Stack trace for the failed rotation"
              onFrameClick={(f) => setNotice(`Opened ${f.file ?? f.fn ?? "frame"}${f.line ? ` at line ${f.line}` : ""}.`)} />
            <Card title="Earlier tool output" padding="sm">
              <div style={{ height: "200px", overflow: "hidden", "box-sizing": "border-box" }}>
                <MessageScroller label="Earlier tool output" defaultScrollPosition="start">
                  <For each={TRACE_ROWS}>{(row) => (
                    <Text size="sm" color="muted">{row}</Text>
                  )}</For>
                  <Text size="sm">Rotation guard added; old token read before the store replaces it.</Text>
                </MessageScroller>
              </div>
            </Card>
          </Stack>

          <Stack gap={3} style={{ "min-width": 0 }}>
            <Card title="Changed files" padding="sm">
              <FileTree files={FILES} selected={selected()} onSelect={setSelected} aria-label="Files changed in this session" />
              <Show when={selected()}>
                <Text size="sm">Selected: <Badge size="sm" mono>{selected()}</Badge></Text>
              </Show>
              <Text size="sm" color="muted">Last run <RelativeTimeCard date={Date.now() - 2 * 3600_000} /></Text>
            </Card>
            <Subagent name="test-writer" status="completed" duration={42} task="Add a regression test for the second rotation."
              tools={[
                { id: "1", name: "read_file", status: "completed", input: { path: "src/auth/session.ts" }, output: "118 lines" },
                { id: "2", name: "write_file", status: "completed", input: { path: "src/auth/session.test.ts" }, output: "2 tests added" },
              ]}
              result="Second rotation now keeps the fresh token; both new tests pass." />
            <Card title="Run trace" padding="sm">
              <Trace aria-label="Agent steps">
                <TraceLine><TraceIcon><Icon name="file" size="xs" /></TraceIcon><TraceTitle>Read session store</TraceTitle><TraceDescription>3 files</TraceDescription></TraceLine>
                <TraceCollapsible>
                  <TraceCollapsibleTrigger>
                    <TraceLine status="running"><TraceTitle>Inspect session store</TraceTitle><TraceDescription>checking the rotation order</TraceDescription></TraceLine>
                  </TraceCollapsibleTrigger>
                  <TraceCollapsibleContent>
                    <TraceLine><TraceTitle>Read the old token first</TraceTitle></TraceLine>
                    <TraceLine><TraceTitle>Replace the stored value</TraceTitle></TraceLine>
                  </TraceCollapsibleContent>
                </TraceCollapsible>
                <TraceLink href="https://example.com/run/118" target="_blank">
                  <TraceLine><TraceTitle>Open the CI run</TraceTitle><TraceDescription>example.com</TraceDescription></TraceLine>
                </TraceLink>
              </Trace>
            </Card>
            <Card title="Summary" padding="sm">
              <BubbleGroup aria-label="Summary exchange">
                <Bubble>
                  <BubbleContent>Rotation fixed: the old token is read before the store replaces it, so the second rotation no longer gets undefined.</BubbleContent>
                  <BubbleReactions aria-label="Reactions">
                    <Icon name="thumbs-up" size="xs" label="Helpful" />
                    <Icon name="heart" size="xs" label="Heart" />
                  </BubbleReactions>
                </Bubble>
                <Bubble align="end" variant="secondary">
                  <BubbleContent>Good — now prove it with the integration suite.</BubbleContent>
                </Bubble>
              </BubbleGroup>
            </Card>
          </Stack>
        </div>

        <Card title="Confirm the scope" padding="sm">
          <Text size="sm" color="muted">Answer before the agent edits anything else.</Text>
          <Questionnaire label="Fix scope" onSubmit={(a) => { setAnswers(a); setNotice("Scope confirmed. The agent will follow it."); }} items={[
            { name: "scope", prompt: "How far should the fix reach?", required: true, choices: [
              { value: "session", label: "Session store only" },
              { value: "routes", label: "Session store and the token route" },
              { value: "auth", label: "The whole auth module" },
            ] },
            { name: "tests", prompt: "Which tests must pass?", multiple: true, choices: [
              { value: "unit", label: "Unit tests" },
              { value: "integration", label: "Integration tests" },
              { value: "e2e", label: "End-to-end" },
            ] },
            { name: "notes", prompt: "Anything to watch for?", input: { label: "Notes", placeholder: "e.g. keep the old token route until v2 ships" } },
          ]} />
          <Show when={answers()}>{(a) => { const tests = a().tests; return (
            <Text size="sm">Scope: {a().scope ?? "not answered"} · tests: {Array.isArray(tests) ? tests.join(", ") : "not answered"}</Text>
          ); }}</Show>
        </Card>

        <Separator />
        <Show when={notice()}>{(n) => <p role="status" style={{ margin: 0, color: "var(--ds-text)" }}>{n()}</p>}</Show>
        <Text size="sm" color="muted">
          How it went: <Link href="#/blocks" underline="always">see the other blocks</Link>.
        </Text>
        <Show when={!feedbackSent()} fallback={<Text size="sm" color="muted">Thanks — feedback recorded.</Text>}>
          <Feedback onSubmit={() => { setFeedbackSent(true); setNotice("Thanks for the feedback."); }} />
        </Show>
      </Stack>
    </div>
  );
}
