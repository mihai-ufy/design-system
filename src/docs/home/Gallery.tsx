import { createSignal, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { href } from "../router";
import { Icon } from "../../../packages/icons/src/icons";
import { Button } from "../../../packages/core/src/components/Button";
import { Plan, type PlanStep } from "../../../packages/core/src/components/ai/Plan";
import { Task, TaskTrigger, TaskContent, TaskItem, TaskItemFile } from "../../../packages/core/src/components/ai/Task";
import { Confirmation, ConfirmationTitle, ConfirmationRequest, ConfirmationAccepted, ConfirmationRejected, ConfirmationActions, ConfirmationAction, type ConfirmationState } from "../../../packages/core/src/components/ai/Confirmation";
import { TestResults, type TestSuite } from "../../../packages/core/src/components/ai/TestResults";
import { FileTree, type FileChange } from "../../../packages/core/src/components/ai/FileTree";
import { ChainOfThought, ChainOfThoughtStep, ChainOfThoughtSearchResults } from "../../../packages/core/src/components/ai/ChainOfThought";
import { Subagent } from "../../../packages/core/src/components/ai/Subagent";
import { Terminal } from "../../../packages/core/src/components/ai/Terminal";
import { AiContextContent } from "../../../packages/core/src/components/ai/AiContext";
import { Questionnaire, type QuestionnaireItem } from "../../../packages/core/src/components/ai/Questionnaire";
import { Checkpoint, CheckpointIcon, CheckpointLabel, CheckpointTrigger } from "../../../packages/core/src/components/ai/Checkpoint";
import { Queue, type QueueItemData } from "../../../packages/core/src/components/ai/Queue";
import { StackTrace } from "../../../packages/core/src/components/ai/StackTrace";

function Tile(props: { name: string; path: string; blurb: string; class?: string; children: JSX.Element }) {
  return (
    <article class={["home-tile", props.class]}>
      <header class="home-tile__head">
        <div>
          <h3 class="home-tile__name">{props.name}</h3>
          <p class="home-tile__blurb">{props.blurb}</p>
        </div>
        <a class="home-tile__link" href={href(props.path)} aria-label={`${props.name} docs`}>
          <Icon name="arrow-up-right" size="sm" />
        </a>
      </header>
      <div class="home-tile__body">{props.children}</div>
    </article>
  );
}

const planSteps: PlanStep[] = [
  { id: "a", status: "done", title: "Audit the auth flow", detail: "Sessions live in 4 files." },
  { id: "b", status: "active", title: "Move tokens to cookies", detail: "Updating login and refresh." },
  { id: "c", status: "pending", title: "Update the tests" },
];
const suites: TestSuite[] = [{ name: "auth/session.test.ts", tests: [
  { name: "creates a session", status: "passed", duration: 42 },
  { name: "rejects an expired token", status: "passed", duration: 18 },
  { name: "refreshes the token", status: "failed", duration: 230, error: "expected 'stale' to equal 'fresh'" },
  { name: "revokes on logout", status: "skipped" },
] }];
const files: FileChange[] = [
  { path: "src/auth/session.ts", status: "modified" },
  { path: "src/auth/cookies.ts", status: "added" },
  { path: "src/auth/legacy-token.ts", status: "deleted" },
  { path: "tests/auth/session.test.ts", status: "modified" },
];
const questions: QuestionnaireItem[] = [
  { name: "scope", required: true, prompt: "Where should the session live?", choices: [
    { value: "cookie", label: "HTTP-only cookie" }, { value: "memory", label: "In memory" }, { value: "storage", label: "localStorage" },
  ] },
  { name: "notes", prompt: "Anything else?", input: { label: "Notes", placeholder: "Optional" } },
];
const queue: QueueItemData[] = [
  { id: "1", title: "Rotate signing keys", description: "After the cookie change ships" },
  { id: "2", title: "Write the migration note" },
  { id: "3", title: "Reproduce the refresh bug", completed: true },
];
const TRACE = `TypeError: Cannot read properties of undefined (reading 'token')
    at readSession (/app/src/auth/session.ts:42:18)
    at refresh (/app/src/auth/refresh.ts:17:9)
    at runTool (/app/src/agent/runner.ts:118:24)
    at next (/app/node_modules/express/lib/router/route.js:149:13)`;
const BUILD = "\x1b[2m$ vite build\x1b[0m\nvite v6 building for production...\n\x1b[32m✓\x1b[0m 412 modules transformed.\ndist/index.html     0.6 kB\ndist/assets/app.js  84.1 kB │ gzip: 27.9 kB\n\x1b[32m✓ built in 1.8s\x1b[0m";

function ConfirmTile() {
  const [state, setState] = createSignal<ConfirmationState>("approval-requested");
  return (
    <div class="home-tile__stack">
      <Confirmation state={state()} aria-label="Approval for delete_file">
        <ConfirmationTitle>delete_file</ConfirmationTitle>
        <ConfirmationRequest>The agent wants to delete <code>src/auth/legacy-token.ts</code>. Allow it?</ConfirmationRequest>
        <ConfirmationAccepted>You approved this tool call.</ConfirmationAccepted>
        <ConfirmationRejected>You denied this tool call.</ConfirmationRejected>
        <ConfirmationActions>
          <ConfirmationAction variant="secondary" onClick={() => setState("denied")}>Deny</ConfirmationAction>
          <ConfirmationAction onClick={() => setState("approved")}>Approve</ConfirmationAction>
        </ConfirmationActions>
      </Confirmation>
      <Show when={state() !== "approval-requested"}>
        <Button size="sm" variant="ghost" onClick={() => setState("approval-requested")}>Ask again</Button>
      </Show>
    </div>
  );
}

function QuestionTile() {
  const [sent, setSent] = createSignal(false);
  return (
    <Show when={!sent()} fallback={
      <div class="home-tile__done">
        <p>Answers sent back to the agent.</p>
        <Button size="sm" variant="secondary" onClick={() => setSent(false)}>Start over</Button>
      </div>
    }>
      <Questionnaire items={questions} label="Agent question" onSubmit={() => setSent(true)} />
    </Show>
  );
}

/** Bento of live AI Elements: the parts of an agent run beyond the chat itself. */
export function Gallery() {
  return (
    <div class="home-bento">
      <Tile name="Plan" path="/ai/plan" blurb="Steps the agent proposes, with live status." class="home-tile--wide">
        <Plan title="Migrate auth to cookies" description="3 steps · 1 in progress" steps={planSteps} defaultOpen
          actions={<Button size="sm">Approve plan</Button>} />
      </Tile>
      <Tile name="Confirmation" path="/ai/confirmation" blurb="Ask before a tool does something risky.">
        <ConfirmTile />
      </Tile>
      <Tile name="Chain of Thought" path="/ai/chain-of-thought" blurb="Visible steps, searches and results.">
        <ChainOfThought defaultOpen title="Answering: which tests regressed?">
          <ChainOfThoughtStep label="Read the CI log" description="Run #1842 failed" status="complete" />
          <ChainOfThoughtStep label="Search the suite" status="complete">
            <ChainOfThoughtSearchResults results={["session.test.ts", "refresh.ts"]} />
          </ChainOfThoughtStep>
          <ChainOfThoughtStep label="Compare with main" status="active" />
        </ChainOfThought>
      </Tile>
      <Tile name="Test Results" path="/ai/test-results" blurb="Suites, filters and failures at a glance.">
        <TestResults suites={suites} />
      </Tile>
      <Tile name="File Tree" path="/ai/file-tree" blurb="What the agent changed, as a tree.">
        <FileTree files={files} />
      </Tile>
      <Tile name="Terminal" path="/ai/terminal" blurb="ANSI colour, streaming cursor, copy." class="home-tile--wide">
        <Terminal title="build" output={BUILD} maxHeight={170} />
      </Tile>
      <Tile name="Task" path="/ai/task" blurb="Collapsible work items with file chips.">
        <Task>
          <TaskTrigger title="Fix token refresh" status="running" meta="2/3" />
          <TaskContent>
            <TaskItem status="done">Read <TaskItemFile>auth/session.ts</TaskItemFile></TaskItem>
            <TaskItem status="done">Await refresh() before reading</TaskItem>
            <TaskItem status="pending">Run the auth suite</TaskItem>
          </TaskContent>
        </Task>
      </Tile>
      <Tile name="Questionnaire" path="/ai/questionnaire" blurb="When the agent needs an answer from you.">
        <QuestionTile />
      </Tile>
      <Tile name="Subagent" path="/ai/subagent" blurb="Delegated work, with its own tool calls.">
        <Subagent name="researcher" status="completed" duration={12.4} defaultOpen task="Find how other apps store sessions" tools={[
          { id: "1", name: "web_search", status: "completed", input: { query: "session cookie best practice" }, output: "8 results" },
          { id: "2", name: "summarize", status: "completed", input: { maxWords: 80 }, output: "Summary ready" },
        ]} />
      </Tile>
      <Tile name="Context" path="/ai/context" blurb="Token budget, breakdown and cost.">
        <AiContextContent usedTokens={142_000} maxTokens={200_000} usage={{ input: 98_000, output: 31_000, reasoning: 9_000, cached: 61_000 }}
          pricing={{ input: 3, output: 15 }} modelId="claude-sonnet-5-5" />
      </Tile>
      <Tile name="Stack Trace" path="/ai/stack-trace" blurb="Parsed frames; your code first, libraries folded." class="home-tile--wide">
        <StackTrace trace={TRACE} />
      </Tile>
      <Tile name="Queue · Checkpoint" path="/ai/queue" blurb="Line up follow-ups; roll back to a safe point.">
        <div class="home-tile__stack">
          <Queue items={queue} />
          <Checkpoint>
            <CheckpointIcon /><CheckpointLabel>Before the cookie migration</CheckpointLabel>
            <CheckpointTrigger tooltip="Restore checkpoint" aria-label="Restore checkpoint">Restore</CheckpointTrigger>
          </Checkpoint>
        </div>
      </Tile>
    </div>
  );
}
