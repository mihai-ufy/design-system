import { For, Show, createMemo, createSignal } from "solid-js";
import {
  AiContext, Badge, Button, Card, ChainOfThought, ChainOfThoughtSearchResults, ChainOfThoughtStep, Checkpoint,
  CheckpointIcon, CheckpointLabel, CheckpointTrigger, Collapse, CollapseGroup, ContextCard, FileTree,
  InlineCitation, InlineCitationCard, InlineCitationSource, InlineCitationText, Message, MessageAction, MessageActions,
  MessageContent, MessageScroller, ModelSelector, Note, Plan, PromptInput, Questionnaire, Reasoning,
  ReasoningEffortSelector, Sources, SourcesContent, SourcesTrigger, Source, Stack, Subagent, Switch, Task, TaskContent,
  TaskItem, TaskItemFile, TaskTrigger, Terminal, Text, Tool, ToolContent, ToolHeader, ToolInput, ToolOutput,
  Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceLine, TraceTitle,
  type CitationSource, type ModelOption,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Live run, pinned by the reviewer", category: "AI", description: "An agent run still streaming, with the reviewer owning the state: every disclosure is controlled by a switch, the model and effort start from saved defaults, the composer and questionnaire are busy, and the failed subagent, streaming terminal and busy transcript all report while they run.", height: 3400 };

const MODELS: ModelOption[] = [
  { id: "frontier-1", name: "Frontier 1", provider: "Acme", description: "Longest thinking, best quality.", context: "200K", efforts: ["low", "medium", "high", "max"], badge: "New" },
  { id: "frontier-mini", name: "Frontier Mini", provider: "Acme", description: "Fast, for routine edits.", context: "128K", efforts: ["low", "medium", "high"] },
  { id: "open-2", name: "Open 2", provider: "Open Collective", description: "Self-hosted weights.", context: "64K", efforts: ["low", "medium"] },
];

const FILES = [
  { path: "src/routes/token.ts", status: "modified" as const },
  { path: "src/routes/session.ts", status: "modified" as const },
  { path: "src/routes/token.test.ts", status: "added" as const },
  { path: "src/auth/guard.ts", status: "added" as const },
  { path: "docs/rotation.md", status: "added" as const },
];

const CITATIONS: CitationSource[] = [
  { title: "Expiry guard placement", url: "https://example.com/docs/refresh-token-expiry", description: "The guard must run before the session lookup, or an expired token reaches the handler.", meta: "Platform docs · updated Dec 2026" },
  { title: "Session route reference", url: "https://example.com/docs/session-route", description: "The session route already checks expiry first; the token route is the outlier.", meta: "Platform docs" },
];

const TERMINAL_OUTPUT = "$ npm test src/routes/token.test.ts\n\u001b[32m✓\u001b[0m issues a new token pair (9ms)\n\u001b[31m✗\u001b[0m rejects an expired refresh token (14ms)\n  Expected status 401, received 200\n\u001b[33m…\u001b[0m still running: 1 test left";

export default function Ai10() {
  const [cotOpen, setCotOpen] = createSignal(true);
  const [planOpen, setPlanOpen] = createSignal(true);
  const [reasoningOpen, setReasoningOpen] = createSignal(true);
  const [sourcesOpen, setSourcesOpen] = createSignal(false);
  const [taskOpen, setTaskOpen] = createSignal(true);
  const [toolOpen, setToolOpen] = createSignal(true);
  const [subagentOpen, setSubagentOpen] = createSignal(true);
  const [traceOpen, setTraceOpen] = createSignal(false);
  const [collapseOpen, setCollapseOpen] = createSignal(true);
  const [noteSections, setNoteSections] = createSignal<string[]>(["scope"]);
  const [model, setModel] = createSignal("frontier-1");
  const [selectedFile, setSelectedFile] = createSignal("");
  const [notice, setNotice] = createSignal("");
  const [queued, setQueued] = createSignal(0);

  const pinned = createMemo(() => [
    ["Chain of thought", cotOpen()], ["Plan", planOpen()], ["Reasoning", reasoningOpen()],
    ["Sources", sourcesOpen()], ["Task", taskOpen()], ["Tool", toolOpen()],
    ["Subagent", subagentOpen()], ["Trace detail", traceOpen()], ["Review notes", collapseOpen()],
  ]);

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box", "min-width": 0 }}>
        <Stack direction="row" justify="between" align="start" wrap style={{ "min-width": 0 }}>
          <div style={{ "min-width": 0 }}>
            <Text as="h3" weight="semibold">Live run, pinned by the reviewer</Text>
            <Text size="sm" color="muted">The agent is still working on the expired-token fix. Every panel below is controlled: the switches own the open state, so a header press reports back instead of deciding for itself.</Text>
          </div>
          <Badge tone="info" size="sm">Streaming</Badge>
        </Stack>
        <Show when={notice()}>
          <Text size="sm" role="status">{notice()}</Text>
        </Show>

        <Card title="Reviewer controls" padding="sm">
          <Stack gap={3} style={{ "min-width": 0 }}>
            <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fill, minmax(220px, 1fr))", gap: "var(--ds-space-3) var(--ds-space-6)", "min-width": 0 }}>
              <Switch label="Chain of thought" checked={cotOpen()} onChange={setCotOpen} />
              <Switch label="Plan" checked={planOpen()} onChange={setPlanOpen} />
              <Switch label="Reasoning" checked={reasoningOpen()} onChange={setReasoningOpen} />
              <Switch label="Sources" checked={sourcesOpen()} onChange={setSourcesOpen} />
              <Switch label="Task" checked={taskOpen()} onChange={setTaskOpen} />
              <Switch label="Tool call" checked={toolOpen()} onChange={setToolOpen} />
              <Switch label="Failed subagent" checked={subagentOpen()} onChange={setSubagentOpen} />
              <Switch label="Trace detail" checked={traceOpen()} onChange={setTraceOpen} />
              <Switch label="Review notes" checked={collapseOpen()} onChange={setCollapseOpen} />
            </div>
            <Text size="sm" color="muted">
              Open now: {pinned().filter(([, on]) => on).map(([name]) => name).join(", ") || "none — every panel is pinned shut"}.
            </Text>
            <Stack direction="row" align="center" wrap gap={3} style={{ "min-width": 0 }}>
              <ModelSelector models={MODELS} defaultValue="frontier-1" onChange={(id) => { setModel(id); setNotice(`Model defaulted to Frontier 1, now ${id}.`); }} />
              <ReasoningEffortSelector defaultValue="high" onChange={(effort) => setNotice(`Reasoning effort: ${effort}.`)} />
              <Text size="sm" color="muted">The run restarts from the saved model and effort, not from the first entry.</Text>
            </Stack>
          </Stack>
        </Card>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Reasoning, pinned open</Text>
          <Reasoning open={reasoningOpen()} onOpenChange={setReasoningOpen} duration={3} autoClose={false}
            label={<>Thinking — pinned by the reviewer, 3 seconds so far</>}>
            <Text size="sm">The guard runs after the session lookup, so an expired token reaches the handler. The session route checks expiry first — the token route should do the same.</Text>
          </Reasoning>
        </Stack>

        <ChainOfThought title="Chain of thought — reviewer pinned" open={cotOpen()} onOpenChange={setCotOpen}>
          <ChainOfThoughtStep label="Searched the token route" status="complete"
            icon={<Icon name="search" size="xs" />} description="Found the lookup above the expiry guard.">
            <ChainOfThoughtSearchResults results={["token route", "session route", "guard placement"]} />
          </ChainOfThoughtStep>
          <ChainOfThoughtStep label="Compared with the session route" status="complete" description="Expiry is checked before any lookup there." />
          <ChainOfThoughtStep label="Moving the guard" status="active" description="Editing src/routes/token.ts now." />
        </ChainOfThought>

        <Plan title="Fix plan — still being drafted" streaming open={planOpen()} onOpenChange={setPlanOpen}
          description="The agent proposes these steps before it touches code. The spinner marks that the list is not final yet."
          onStepToggle={(id, done) => setNotice(`Step ${id} marked ${done ? "done" : "pending"} by the reviewer.`)}
          steps={[
            { id: "guard", title: "Move the expiry guard above the session lookup", status: "active", detail: "One block in src/routes/token.ts." },
            { id: "tests", title: "Re-run the rotation suite", status: "pending" },
            { id: "report", title: "Report which key is live", status: "pending" },
          ]} />

        <Sources open={sourcesOpen()} onOpenChange={setSourcesOpen}>
          <SourcesTrigger count={2} />
          <SourcesContent>
            <For each={CITATIONS}>{(c) => <Source href={c.url} title={c.title} />}</For>
          </SourcesContent>
        </Sources>

        <Task open={taskOpen()} onOpenChange={setTaskOpen}>
          <TaskTrigger title="Rotate the refresh token" status="running" meta="2/4 steps" />
          <TaskContent>
            <TaskItem status="done">Read the failing test <TaskItemFile>src/routes/token.test.ts</TaskItemFile></TaskItem>
            <TaskItem status="done">Locate the guard <TaskItemFile>src/routes/token.ts</TaskItemFile></TaskItem>
            <TaskItem status="running">Move the guard above the lookup</TaskItem>
            <TaskItem status="pending">Re-run the suite</TaskItem>
          </TaskContent>
        </Task>

        <Tool open={toolOpen()} onOpenChange={setToolOpen}>
          <ToolHeader name="read_file" detail="src/routes/token.ts" state="output-available" duration="0.4s" />
          <ToolContent>
            <ToolInput input={{ path: "src/routes/token.ts", range: "lines 38–52" }} />
            <ToolOutput language="yaml" output={{ guard: "after lookup", session_lookup: "line 41", expiry_check: "line 47" }} />
          </ToolContent>
        </Tool>

        <Subagent name="rotation-checker" status="error" duration={31} open={subagentOpen()} onOpenChange={setSubagentOpen}
          error="The rotation suite still returned 200 for an expired token — the guard moved, but the session lookup cached the old result."
          task="Verify the guard move against the rotation suite."
          tools={[{ id: "t1", name: "run_tests", status: "error" }, { id: "t2", name: "read_file", status: "completed" }]}
          result="One test still fails; the fix is not safe to hand over yet." />

        <Card title="Evidence the reviewer asked for">
          <Stack gap={3} style={{ "min-width": 0 }}>
            <Trace aria-label="Evidence trail">
              <TraceLine status="error"><TraceTitle>Rotation test fails</TraceTitle><TraceDescription>Expected 401, received 200</TraceDescription></TraceLine>
              <TraceCollapsible open={traceOpen()} onOpenChange={setTraceOpen}>
                <TraceCollapsibleTrigger>
                  <TraceLine><TraceTitle>Compare the two routes</TraceTitle><TraceDescription>2 files</TraceDescription></TraceLine>
                </TraceCollapsibleTrigger>
                <TraceCollapsibleContent>
                  <TraceLine><TraceTitle>Session route checks expiry first</TraceTitle><TraceDescription>src/routes/session.ts:31</TraceDescription></TraceLine>
                  <TraceLine><TraceTitle>Token route does not</TraceTitle><TraceDescription>src/routes/token.ts:42</TraceDescription></TraceLine>
                </TraceCollapsibleContent>
              </TraceCollapsible>
            </Trace>
            <Text size="sm">
              The <ContextCard placement="top" openDelay={0} closeDelay={0} href="https://example.com/docs/refresh-token-expiry"
                content={<Text size="sm">The guard must run before the session lookup, or an expired token reaches the handler. This card opens above the trigger, immediately.</Text>}>
                refresh token
              </ContextCard> definition opens above the trigger and is itself a link to the docs.
            </Text>
            <Stack gap={1} style={{ "min-width": 0 }}>
              <Text size="sm">
                The answer cites <InlineCitation><InlineCitationText>expiry before lookup</InlineCitationText>
                <InlineCitationCard openDelay={0} sources={CITATIONS} /></InlineCitation> — the card opens at once on hover or focus.
              </Text>
              <InlineCitationSource title={CITATIONS[0].title} url={CITATIONS[0].url} description={CITATIONS[0].description} meta={CITATIONS[0].meta} />
            </Stack>
          </Stack>
        </Card>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Transcript — still arriving</Text>
          <div style={{ "max-height": "260px", overflow: "auto", "min-width": 0 }}>
            <MessageScroller autoScroll={false} threshold={48} buttonLabel="Jump to newest message" busy label="Live transcript">
              <Text size="sm" color="muted">09:12 — Agent started the rotation fix.</Text>
              <Text size="sm" color="muted">09:13 — Guard located below the session lookup.</Text>
              <Text size="sm">09:14 — Moving the guard above the lookup…</Text>
            </MessageScroller>
          </div>
          <Text size="sm" color="muted">Auto-follow is off and the log is marked busy: scrolling up keeps the reader where they are, and the jump button is named for the newest message.</Text>
        </Stack>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">The latest answer</Text>
          <Message from="assistant" name="Assistant" avatar="https://picsum.photos/seed/ai-10-assistant/80/80" showAvatar>
            <MessageContent>
              <p style={{ margin: 0 }}>The guard is moved. I am re-running the suite before I claim this is fixed — the last run still returned 200.</p>
            </MessageContent>
            <MessageActions label="Answer actions">
              <MessageAction label="Copy answer" onClick={() => setNotice("Answer copied (demo).")}><Icon name="copy" size="sm" /></MessageAction>
              <MessageAction label="Regenerate answer" disabled><Icon name="refresh-cw" size="sm" /></MessageAction>
            </MessageActions>
          </Message>
          <Text size="sm" color="muted">Regenerate stays disabled while the run streams; the avatar is the assistant's image, not initials.</Text>
        </Stack>

        <Card title="Changed files" padding="sm">
          <FileTree files={FILES} defaultExpanded={["src", "src/routes"]} selected={selectedFile()} onSelect={setSelectedFile} aria-label="Files changed in this session" />
          <Text size="sm" color="muted">Only <code>src</code> and <code>src/routes</code> start open. Selected: {selectedFile() || "none yet"}.</Text>
        </Card>

        <Card title="Run log">
          <Terminal title="Run log" command="npm test src/routes/token.test.ts" output={TERMINAL_OUTPUT} streaming maxHeight={200}
            onClear={() => setNotice("Run log cleared by the reviewer (demo).")} />
          <Text size="sm" color="muted">Streaming shows the spinner and blinking cursor while the last test still runs.</Text>
        </Card>

        <Card title="Reviewer notes">
          <Stack gap={3} style={{ "min-width": 0 }}>
            <Collapse open={collapseOpen()} onOpenChange={setCollapseOpen} title="What the reviewer already checked">
              <Text size="sm">The failing test name, the stack trace and the two route files. Nothing below this note is evidence the agent found on its own.</Text>
            </Collapse>
            <CollapseGroup type="multiple" size="lg" value={noteSections()} onChange={setNoteSections}
              items={[
                { value: "scope", title: "Scope", content: <Text size="sm">Only the token route. The session route is evidence, not a second edit.</Text> },
                { value: "risk", title: "Risk", content: <Text size="sm">A cached session lookup can still return the old result after the guard moves.</Text> },
              ]} />
            <Text size="sm" color="muted">Note sections (controlled, large): {noteSections().join(", ") || "none"}.</Text>
            <Collapse disabled title="Locked: sign-off notes" size="sm">
              <Text size="sm">This note unlocks after the suite passes.</Text>
            </Collapse>
          </Stack>
        </Card>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Follow-up composer</Text>
          <PromptInput defaultValue="Re-run the rotation suite and report which key is live." aria-label="Follow-up message"
            onSubmit={() => { setQueued((n) => n + 1); setNotice("Follow-up queued for the next turn."); return new Promise<void>((resolve) => setTimeout(resolve, 600)); }}
            actions={(api) => (
              <Button size="sm" variant="secondary" disabled={!api.canSend()} onClick={() => void api.submit()}>Queue send</Button>
            )} />
          <Text size="sm" color="muted">The composer starts with the reviewer's drafted follow-up, and the Queue send action sends through the same rules as the send button. Queued: {queued()}.</Text>
        </Stack>

        <Card title="Sign-off — sending">
          <Questionnaire busy label="Sign-off" items={[
            { name: "delivery", prompt: "When should the fix land?", required: true, choices: [
              { value: "now", label: "Now — before the next deploy" },
              { value: "release", label: "Next release" },
            ] },
          ]}
            actions={<Button size="sm" variant="ghost">Decline</Button>}
            onSubmit={(answers) => setNotice(`Sign-off submitted: ${JSON.stringify(answers)}.`)} />
          <Text size="sm" color="muted">Busy locks the questions and Submit, but the Decline action stays enabled — it is the reviewer's way out mid-send.</Text>
        </Card>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Checkpoints</Text>
          <Checkpoint>
            <CheckpointIcon />
            <CheckpointLabel>Before the guard moved</CheckpointLabel>
            <CheckpointTrigger onClick={() => setNotice("Restored to the pre-fix checkpoint (demo).")}>Restore</CheckpointTrigger>
          </Checkpoint>
          <Checkpoint active>
            <CheckpointIcon />
            <CheckpointLabel>Guard moved, suite not yet re-run</CheckpointLabel>
            <CheckpointTrigger onClick={() => setNotice("Already at the current checkpoint.")}>Current</CheckpointTrigger>
          </Checkpoint>
          <Text size="sm" color="muted">The active checkpoint is the one the run is sitting at; the earlier one is restorable.</Text>
        </Stack>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Context window</Text>
          <div style={{ display: "flex", "justify-content": "flex-end", "min-width": 0 }}>
            <AiContext placement="top-end" usedTokens={184000} maxTokens={200000} modelId={model()}
              usage={{ input: 121000, output: 34000, reasoning: 26000, cached: 9000 }} pricing={{ input: 3, output: 12 }} />
          </div>
          <Text size="sm" color="muted">The context popover opens at the top end of the trigger, not below it.</Text>
        </Stack>

        <Note tone="info" title="Host-owned throughout">
          The switches, the model and effort defaults and the composer draft are all host state. The block draws nothing the host did not decide — pin a panel shut and its header will not reopen it.
        </Note>
      </Stack>
    </div>
  );
}
