import { Show, createSignal } from "solid-js";
import {
  Badge, Bubble, BubbleContent, BubbleGroup, Button, Card, Chat, ChatMessage, Checkbox, Grid, GridItem,
  Message, MessageActions, MessageBranch, MessageContent, Note, PromptInput, Queue, Radio, ShowMore,
  Stack, StackTrace, Switch, TestResults, Text, Trace, TraceCollapsible, TraceCollapsibleContent,
  TraceCollapsibleTrigger, TraceDescription, TraceLine, TraceTitle,
  type PromptInputAttachment, type PromptInputStatus, type QueueItemData, type TestSuite,
} from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Handoff review", category: "AI", description: "Reviewing an assistant's diagnosis of a failing rotation test before it edits code: a sticky chat with a file-attaching composer, the failing tests and stack trace, a trace that keeps its details mounted, a second-wording answer, and a handoff checklist with required choices.", height: 2800 };

const STACK = [
  "Error: Expected status 401, received 200",
  "    at rejects an expired refresh token (src/routes/token.test.ts:42:18)",
  "    at runTest (node_modules/vitest/dist/runner.js:118:5)",
  "    at runSuite (node_modules/vitest/dist/suite.js:64:11)",
].join("\n");

const SUITES: TestSuite[] = [
  { name: "auth/session", tests: [
    { name: "creates a session", status: "passed", duration: 12 },
    { name: "expires after ttl", status: "passed", duration: 18 },
  ] },
  { name: "routes/token", tests: [
    { name: "issues a new token pair", status: "passed", duration: 9 },
    { name: "rejects an expired refresh token", status: "failed", duration: 14, error: "Expected status 401, received 200", stack: "at token.test.ts:42:18\nat runTest (vitest/runner.js:118:5)" },
    { name: "rate limits repeated refreshes", status: "skipped" },
  ] },
  { name: "routes/token (watch)", tests: [
    { name: "rotates a live token pair", status: "running" },
  ] },
];

const INITIAL_QUEUE: QueueItemData[] = [
  { id: "guard", title: "Guard manifest.version on publish", description: "Fail the build instead of publishing undefined.", attachments: [{ name: "manifest-cache.log" }] },
  { id: "tests", title: "Re-run the rotation suite", description: "Only after the fix lands." },
  { id: "report", title: "Draft the incident note", completed: true },
];

const VERSIONS = [
  "The expired refresh token is accepted, so the route returns 200 instead of 401.",
  "The guard on the token route runs after the session lookup, so an expired refresh token slips through and the route answers 200.",
  "One line in the route: check expiry before the session lookup.",
];

const START_FILES: PromptInputAttachment[] = [
  { id: "session-log", name: "session.log", size: 2048, type: "text/plain" },
];

export default function Ai09() {
  const [status, setStatus] = createSignal<PromptInputStatus>("ready");
  const [attached, setAttached] = createSignal<PromptInputAttachment[]>(START_FILES);
  const [notice, setNotice] = createSignal("");
  const [sendError, setSendError] = createSignal(false);
  const [failSend, setFailSend] = createSignal(false);
  const [selectedTest, setSelectedTest] = createSignal("");
  const [queue, setQueue] = createSignal<QueueItemData[]>(INITIAL_QUEUE);
  const [delivery, setDelivery] = createSignal("");
  const [readDetails, setReadDetails] = createSignal(false);
  const [notesOpen, setNotesOpen] = createSignal(false);

  const submit = (message: { text: string }) => {
    if (failSend()) {
      setSendError(true);
      setStatus("error");
      throw new Error("The assistant service is unreachable.");
    }
    setSendError(false);
    setStatus("submitted");
    setNotice(`Sending: ${message.text || "(attachments only)"}`);
    return new Promise<void>((resolve) => {
      setTimeout(() => setStatus("streaming"), 500);
      setTimeout(() => { setStatus("ready"); resolve(); }, 1300);
    });
  };

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box", "min-width": 0 }}>
        <Stack direction="row" justify="between" align="start" wrap style={{ "min-width": 0 }}>
          <div style={{ "min-width": 0 }}>
            <Text as="h3" weight="semibold">Handoff review</Text>
            <Text size="sm" color="muted">The assistant found one failing rotation test. Check the evidence, attach what it missed, then hand the fix over.</Text>
          </div>
          <Badge tone="danger" size="sm">1 failing test</Badge>
        </Stack>

        <Show when={sendError()}>
          <Note tone="danger" title="Send failed" onClose={() => setSendError(false)}>
            The draft is kept above — the assistant service did not answer. Turn the failure simulation off and send again.
          </Note>
        </Show>
        <Show when={notice()}>
          <Text size="sm" role="status">{notice()}</Text>
        </Show>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Conversation</Text>
          <Chat label="Rotation fix conversation" threshold={140} height="22rem">
            <ChatMessage role="user" name="Ada">The token route returns 200 for an expired refresh token. What is going on?</ChatMessage>
            <ChatMessage role="assistant" name="Assistant">
              The expiry guard runs after the session lookup, so an expired token reaches the handler. I have not edited anything yet — the evidence below is what I checked.
            </ChatMessage>
            <ChatMessage role="system">1 test failed, 2 suites reported, 0 files changed.</ChatMessage>
            <ChatMessage role="assistant" name="Assistant" streaming>
              Checking whether the guard also covers the session route…
            </ChatMessage>
          </Chat>
          <PromptInput status={status()} placeholder="Attach a log, or ask for the fix…" aria-label="Follow-up message"
            defaultFiles={START_FILES} maxFiles={2} accept=".log,.txt"
            onFilesChange={(files) => { setAttached(files); setNotice(`${files.length} attachment${files.length === 1 ? "" : "s"}: ${files.map((f) => f.name).join(", ") || "none"}.`); }}
            onFilesRejected={(files) => setNotice(`Not attached (max 2 files): ${files.map((f) => f.name).join(", ")}.`)}
            onSubmit={submit}
            onSubmitError={() => { /* status and note set in submit; the draft stays for retry. */ }}
            onStop={() => { setStatus("ready"); setNotice("Generation stopped — nothing was sent."); }} />
          <Text size="sm" color="muted">
            Composer: starts with <code>session.log</code> attached, takes at most two files, and accepts <code>.log</code> / <code>.txt</code>. Attached now: {attached().length ? attached().map((f) => f.name).join(", ") : "none"}.
          </Text>
          <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
            <Checkbox label="Simulate a failed send" checked={failSend()} onChange={setFailSend} />
            <Text size="sm" color="muted">Status: {status()}</Text>
          </Stack>
        </Stack>

        <Grid columns={12} spacing={3}>
          <GridItem xs={12} md={6}>
            <Stack gap={2} style={{ "min-width": 0 }}>
              <Text weight="semibold" as="h4">Tests, failing first</Text>
              <TestResults suites={SUITES} label="Rotation test results" defaultFilter="failed"
                onTestSelect={(suite, test) => setSelectedTest(`${suite.name} — ${test.name} (${test.status})`)} />
              <Text size="sm" color="muted">Selected: {selectedTest() || "none yet — press a test row."}</Text>
            </Stack>
          </GridItem>
          <GridItem xs={12} md={6}>
            <Stack gap={2} style={{ "min-width": 0 }}>
              <Text weight="semibold" as="h4">Stack trace</Text>
              <StackTrace trace={STACK} defaultShowInternal aria-label="Stack trace for the failing rotation test" />
              <Text size="sm" color="muted">Internal frames start visible here, so the Vitest runner rows are already drawn.</Text>
            </Stack>
          </GridItem>
        </Grid>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">How the diagnosis was built</Text>
          <Card>
            <Trace aria-label="Diagnosis steps">
              <TraceLine status="error"><TraceTitle>Read the token route</TraceTitle><TraceDescription>guard runs after lookup</TraceDescription></TraceLine>
              <TraceCollapsible>
                <TraceCollapsibleTrigger>
                  <TraceLine><TraceTitle>Compare with the session route</TraceTitle><TraceDescription>2 files</TraceDescription></TraceLine>
                </TraceCollapsibleTrigger>
                <TraceCollapsibleContent keepMounted>
                  <TraceLine><TraceTitle>Session route checks expiry first</TraceTitle><TraceDescription>src/auth/session.ts:31</TraceDescription></TraceLine>
                  <TraceLine><TraceTitle>Token route does not</TraceTitle><TraceDescription>src/routes/token.ts:42</TraceDescription></TraceLine>
                </TraceCollapsibleContent>
              </TraceCollapsible>
              <TraceLine><TraceTitle>Propose the fix</TraceTitle><TraceDescription>move the guard above the lookup</TraceDescription></TraceLine>
            </Trace>
            <Text size="sm" color="muted">The collapsible's details stay mounted while closed, so the two rows keep their state.</Text>
          </Card>
        </Stack>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">The answer, second wording</Text>
          <Message from="assistant" name="Assistant" showAvatar>
            <MessageContent>
              <p style={{ margin: 0 }}>{VERSIONS[1]}</p>
            </MessageContent>
            <MessageActions label="Answer actions">
              <MessageBranch count={VERSIONS.length} defaultIndex={1} />
            </MessageActions>
          </Message>
          <Text size="sm" color="muted">The branch opens on the second of three wordings.</Text>
        </Stack>

        <Grid columns={12} spacing={3}>
          <GridItem xs={12} md={6}>
            <Stack gap={2} style={{ "min-width": 0 }}>
              <Text weight="semibold" as="h4">Still to do</Text>
              <Queue items={queue()} pendingLabel="Waiting on you" completedLabel="Done"
                onToggle={(id, completed) => setQueue((all) => all.map((item) => (item.id === id ? { ...item, completed } : item)))}
                onRemove={(id) => setQueue((all) => all.filter((item) => item.id !== id))}
                empty={<Text size="sm" color="muted">Nothing left — every follow-up is handled.</Text>} />
            </Stack>
          </GridItem>
          <GridItem xs={12} md={6}>
            <Stack gap={2} style={{ "min-width": 0 }}>
              <Text weight="semibold" as="h4">Notes from the assistant</Text>
              <BubbleGroup aria-label="Assistant notes">
                <Bubble variant="tinted"><BubbleContent>Tip: run the rotation suite after moving the guard, not before — the current run only proves the bug.</BubbleContent></Bubble>
                <Bubble variant="destructive" align="end"><BubbleContent>Do not deploy the current build: expired tokens still return 200.</BubbleContent></Bubble>
              </BubbleGroup>
            </Stack>
          </GridItem>
        </Grid>

        <Card title="Handoff checklist">
          <Stack gap={3} style={{ "min-width": 0 }}>
            <Radio label="When should the fix land?" required value={delivery()} onChange={setDelivery}
              options={[
                { value: "now", label: "Now — before the next deploy" },
                { value: "release", label: "Next release" },
              ]} />
            <Checkbox label="I have read the failure details above" required checked={readDetails()} onChange={setReadDetails} />
            <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
              <Switch label="Show the full handoff notes" checked={notesOpen()} onChange={setNotesOpen} />
              <Text size="sm" color="muted">The notes below follow this switch.</Text>
            </Stack>
            <ShowMore expanded={notesOpen()} onChange={setNotesOpen} moreLabel="Read the handoff notes" lessLabel="Hide the handoff notes">
              <Text size="sm">
                Hand the assistant the failing test name, the stack trace above and any log you attached. It will move the expiry
                guard above the session lookup in <code>src/routes/token.ts</code>, re-run the rotation suite, and report the
                result here — it will not touch the session route. If the suite still fails, it stops and reports instead of
                trying a second change. Delivery: {delivery() === "now" ? "now, before the next deploy" : delivery() === "release" ? "next release" : "not chosen yet"}; details read: {readDetails() ? "yes" : "no"}.
              </Text>
            </ShowMore>
            <div style={{ display: "flex", "flex-wrap": "wrap", gap: "var(--ds-space-3)", "align-items": "center" }}>
              <Button disabled={delivery() === "" || !readDetails()}>Hand over the fix</Button>
              <Text size="sm" color="muted">Enabled once a delivery time is chosen and the details are marked read.</Text>
            </div>
          </Stack>
        </Card>
      </Stack>
    </div>
  );
}
