import { For, createSignal } from "solid-js";
import type { Example } from "./Examples";
import { Button, Stack, Text } from "../../../../packages/core/src/index";
import { Icon } from "../../../../packages/icons/src/icons/index";;
import { Chat, ChatMessage, ChatInput } from "../../../../packages/core/src/components/ai/Chat";
import { Message, MessageContent, MessageActions, MessageAction, MessageBranch } from "../../../../packages/core/src/components/ai/Message";
import { PromptInput } from "../../../../packages/core/src/components/ai/PromptInput";
import { Suggestions, Suggestion } from "../../../../packages/core/src/components/ai/Suggestion";
import { Reasoning } from "../../../../packages/core/src/components/ai/Reasoning";
import { ChainOfThought, ChainOfThoughtStep, ChainOfThoughtSearchResults } from "../../../../packages/core/src/components/ai/ChainOfThought";
import { Plan, type PlanStep } from "../../../../packages/core/src/components/ai/Plan";
import { Queue, type QueueItemData } from "../../../../packages/core/src/components/ai/Queue";
import { Task, TaskTrigger, TaskContent, TaskItem, TaskItemFile } from "../../../../packages/core/src/components/ai/Task";
import { Tool, ToolHeader, ToolContent, ToolInput, ToolOutput } from "../../../../packages/core/src/components/ai/Tool";
import { Confirmation, ConfirmationTitle, ConfirmationRequest, ConfirmationAccepted, ConfirmationRejected, ConfirmationActions, ConfirmationAction, type ConfirmationState } from "../../../../packages/core/src/components/ai/Confirmation";
import { Terminal } from "../../../../packages/core/src/components/ai/Terminal";
import { StackTrace } from "../../../../packages/core/src/components/ai/StackTrace";
import { TestResults, type TestSuite } from "../../../../packages/core/src/components/ai/TestResults";
import { FileTree, type FileChange } from "../../../../packages/core/src/components/ai/FileTree";
import { Sources, SourcesTrigger, SourcesContent, Source } from "../../../../packages/core/src/components/ai/Sources";
import { InlineCitation, InlineCitationText, InlineCitationCard, type CitationSource } from "../../../../packages/core/src/components/ai/InlineCitation";
import { ModelSelector, ModelSelectorBar, ReasoningEffortSelector, type ModelOption, type ReasoningEffort } from "../../../../packages/core/src/components/ai/ModelSelector";
import { AiContext, AiContextContent } from "../../../../packages/core/src/components/ai/AiContext";
import { Subagent } from "../../../../packages/core/src/components/ai/Subagent";
import { Checkpoint, CheckpointIcon, CheckpointLabel, CheckpointTrigger } from "../../../../packages/core/src/components/ai/Checkpoint";
import { Trace, TraceLine, TraceIcon, TraceTitle, TraceDescription, TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent } from "../../../../packages/core/src/components/ai/Trace";

const models: ModelOption[] = [
  { id: "opus", name: "Opus", provider: "Anthropic", description: "Most capable", context: "1M", efforts: ["low", "medium", "high"] },
  { id: "sonnet", name: "Sonnet", provider: "Anthropic", description: "Fast and balanced", context: "200K", efforts: ["low", "medium", "high"] },
  { id: "haiku", name: "Haiku", provider: "Anthropic", description: "Low latency", context: "200K", efforts: ["low", "medium"] },
];
const planSteps: PlanStep[] = [
  { id: "a", status: "done", title: "Audit the auth flow", detail: "Sessions live in 4 files." },
  { id: "b", status: "active", title: "Move tokens to cookies", detail: "Updating login and refresh." },
  { id: "c", status: "pending", title: "Update tests" },
];
const queueItems: QueueItemData[] = [
  { id: "1", title: "Audit token usage", description: "Find hardcoded colours" },
  { id: "2", title: "Write docs" },
  { id: "3", title: "Set up CI", completed: true },
];
const suites: TestSuite[] = [{ name: "auth/session.test.ts", tests: [
  { name: "creates a session", status: "passed", duration: 42 },
  { name: "rejects an expired token", status: "passed", duration: 18 },
  { name: "refreshes the token", status: "failed", duration: 230, error: "expected 'stale' to equal 'fresh'" },
  { name: "revokes on logout", status: "skipped" },
] }];
const files: FileChange[] = [
  { path: "src/components/Button.tsx", status: "modified" },
  { path: "src/components/IconButton.tsx", status: "added" },
  { path: "src/components/Legacy.tsx", status: "deleted" },
  { path: "package.json", status: "modified" },
];
const TRACE = `TypeError: Cannot read properties of undefined (reading 'id')
    at resolveCustomer (/app/src/tools/billing.ts:42:18)
    at runTool (/app/src/agent/runner.ts:118:24)
    at next (/app/node_modules/express/lib/router/route.js:149:13)`;
const mdn: CitationSource = { title: "Using the Fetch API", url: "https://developer.mozilla.org/docs/Web/API/Fetch_API/Using_Fetch", description: "Fetch provides an interface for accessing parts of the HTTP pipeline.", meta: "MDN Web Docs" };
const spec: CitationSource = { title: "Fetch Living Standard", url: "https://fetch.spec.whatwg.org/", description: "Defines requests, responses and the process that binds them.", meta: "WHATWG" };

function ModelDemo() {
  const [model, setModel] = createSignal("sonnet");
  const [effort, setEffort] = createSignal<ReasoningEffort>("medium");
  return (
    <ModelSelectorBar>
      <ModelSelector models={models} value={model()} onChange={setModel} />
      <ReasoningEffortSelector value={effort()} onChange={setEffort} efforts={models.find((m) => m.id === model())?.efforts ?? ["low"]} />
    </ModelSelectorBar>
  );
}
function ConfirmDemo() {
  const [state, setState] = createSignal<ConfirmationState>("approval-requested");
  return (
    <Confirmation state={state()} aria-label="Approval for delete_file">
      <ConfirmationTitle>delete_file</ConfirmationTitle>
      <ConfirmationRequest>The assistant wants to delete <code>/var/log/app.log</code>. Allow this action?</ConfirmationRequest>
      <ConfirmationAccepted>You approved this tool execution.</ConfirmationAccepted>
      <ConfirmationRejected>You denied this tool execution.</ConfirmationRejected>
      <ConfirmationActions>
        <ConfirmationAction variant="secondary" onClick={() => setState("denied")}>Deny</ConfirmationAction>
        <ConfirmationAction onClick={() => setState("approved")}>Approve</ConfirmationAction>
      </ConfirmationActions>
    </Confirmation>
  );
}
function MessageDemo() {
  const versions = ["A signal is a reactive value: reading it in an effect subscribes that effect.", "Think of a signal as a spreadsheet cell; readers recalculate when it changes."];
  const [idx, setIdx] = createSignal(0);
  return (
    <>
      <Message from="user" name="Ada" showAvatar><MessageContent>What is a signal?</MessageContent></Message>
      <Message from="assistant" name="Assistant" showAvatar>
        <MessageContent>{versions[idx()]}</MessageContent>
        <MessageActions>
          <MessageBranch count={versions.length} index={idx()} onIndexChange={setIdx} />
          <MessageAction label="Copy"><Icon name="copy" size="xs" /></MessageAction>
          <MessageAction label="Regenerate" onClick={() => setIdx((idx() + 1) % versions.length)}><Icon name="refresh-cw" size="xs" /></MessageAction>
        </MessageActions>
      </Message>
    </>
  );
}
function SubmitDemo() {
  return <PromptInput placeholder="Ask anything…" onSubmit={() => {}} />;
}

export const AI_EXAMPLES: Example[] = [
  { title: "AI · Chat", padding: "none", render: () => (
    <Chat height="18rem" label="Support conversation" footer={<ChatInput onSend={() => {}} />}>
      <ChatMessage role="system">Today</ChatMessage>
      <ChatMessage role="user">How do I reset my password?</ChatMessage>
      <ChatMessage role="assistant">Open Settings, choose Security, then press Reset password. We will email you a link.</ChatMessage>
    </Chat>
  ) },
  { title: "AI · Message", padding: "md", render: () => <Stack><MessageDemo /></Stack> },
  { title: "AI · Prompt input", padding: "md", render: () => (
    <Stack>
      <Suggestions label="Suggestions">
        <For each={["Summarize this", "Write tests", "Explain the error"]}>{(s) => <Suggestion suggestion={s} />}</For>
      </Suggestions>
      <SubmitDemo />
      <ModelDemo />
    </Stack>
  ) },
  { title: "AI · Reasoning", padding: "md", render: () => (
    <Stack>
      <Reasoning duration={12} defaultOpen>{"Compared three caching strategies and picked stale-while-revalidate for its simplicity."}</Reasoning>
      <ChainOfThought defaultOpen title="Thought for 6 seconds">
        <ChainOfThoughtStep label="Understand the question" description="Which regions declined in Q3?" status="complete" />
        <ChainOfThoughtStep label="Searching sources" status="complete">
          <ChainOfThoughtSearchResults results={["finance.q3.csv", "regions.json"]} />
        </ChainOfThoughtStep>
        <ChainOfThoughtStep label="Draft the answer" status="active" />
      </ChainOfThought>
    </Stack>
  ) },
  { title: "AI · Plan & queue", padding: "md", render: () => (
    <Stack>
      <Plan title="Migrate auth" steps={planSteps} actions={<Button size="sm">Approve plan</Button>} />
      <Queue items={queueItems} />
    </Stack>
  ) },
  { title: "AI · Task", padding: "md", render: () => (
    <Stack>
      <Task><TaskTrigger title="Fix token refresh bug" status="running" meta="2/3" />
        <TaskContent>
          <TaskItem status="done">Read <TaskItemFile>auth/session.ts</TaskItemFile></TaskItem>
          <TaskItem status="done">Patch refresh logic</TaskItem>
          <TaskItem status="pending">Run the test suite</TaskItem>
        </TaskContent></Task>
      <Task defaultOpen={false}><TaskTrigger title="Install dependencies" status="done" meta="2 steps" />
        <TaskContent><TaskItem>Resolved 214 packages</TaskItem></TaskContent></Task>
    </Stack>
  ) },
  { title: "AI · Tool call", padding: "md", render: () => (
    <Stack>
      <Tool defaultOpen>
        <ToolHeader name="web_search" state="output-available" duration="1.2s" />
        <ToolContent>
          <ToolInput input={{ query: "solidjs 2.0 release notes", max_results: 3 }} />
          <ToolOutput output={{ results: [{ title: "Solid 2.0", url: "https://solidjs.com" }] }} />
        </ToolContent>
      </Tool>
      <ConfirmDemo />
    </Stack>
  ) },
  { title: "AI · Subagent", padding: "md", render: () => (
    <Stack>
      <Subagent name="researcher" status="completed" duration={12.4} defaultOpen tools={[
        { id: "1", name: "web_search", status: "completed", input: { query: "solid 2.0" }, output: "12 results" },
        { id: "2", name: "summarize", status: "completed", input: { maxWords: 80 }, output: "Summary generated." },
      ]} />
      <Subagent name="deployer" status="error" error="Deployment timed out after 30s." />
    </Stack>
  ) },
  { title: "AI · Terminal", padding: "md", render: () => (
    <Stack>
      <Terminal title="Shell" command="npm run build" output={"vite v6 building for production...\n✓ 41 modules transformed.\ndist/index.js  18.2 kB\n"} maxHeight={160} />
      <StackTrace trace={TRACE} />
    </Stack>
  ) },
  { title: "AI · Test results", padding: "md", render: () => <TestResults suites={suites} /> },
  { title: "AI · Changes", padding: "md", render: () => <FileTree files={files} /> },
  { title: "AI · Sources", padding: "md", render: () => (
    <Stack>
      <Text>
        Requests can be cancelled{" "}
        <InlineCitation><InlineCitationText>with an AbortSignal</InlineCitationText><InlineCitationCard sources={[mdn, spec]} /></InlineCitation>.
      </Text>
      <Sources defaultOpen>
        <SourcesTrigger count={2} />
        <SourcesContent>
          <Source href={mdn.url} title={mdn.title} />
          <Source href={spec.url} title={spec.title} />
        </SourcesContent>
      </Sources>
    </Stack>
  ) },
  { title: "AI · Context & checkpoint", padding: "md", render: () => (
    <Stack>
      <AiContext usedTokens={42_000} maxTokens={200_000} usage={{ input: 29_000, output: 8_000, reasoning: 4_000, cached: 17_000 }} pricing={{ input: 3, output: 15 }} modelId="claude-sonnet-5-5" />
      <AiContextContent usedTokens={185_000} maxTokens={200_000} usage={{ input: 140_000, output: 45_000 }} modelId="near limit" />
      <Checkpoint>
        <CheckpointIcon /><CheckpointLabel>Before refactor</CheckpointLabel>
        <CheckpointTrigger tooltip="Restore checkpoint" aria-label="Restore checkpoint">Restore</CheckpointTrigger>
      </Checkpoint>
    </Stack>
  ) },
  { title: "AI · Trace", padding: "md", render: () => (
    <Trace>
      <TraceLine><TraceIcon><Icon name="search" size="xs" /></TraceIcon><TraceTitle>Searched for session refresh</TraceTitle><TraceDescription>12 results</TraceDescription></TraceLine>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine><TraceIcon><Icon name="terminal" size="xs" /></TraceIcon><TraceTitle>Ran pnpm test</TraceTitle><TraceDescription>3.5s</TraceDescription></TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>12 passed, 0 failed</TraceCollapsibleContent>
      </TraceCollapsible>
      <TraceLine><TraceIcon><Icon name="file" size="xs" /></TraceIcon><TraceTitle>Edited src/config.ts</TraceTitle><TraceIcon><Icon name="check" size="xs" /></TraceIcon></TraceLine>
    </Trace>
  ) },
];
