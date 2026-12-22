import { createSignal, For } from "solid-js";
import { Message, MessageContent } from "../../../../../packages/core/src/components/ai/Message";
import { PromptInput, type PromptInputStatus } from "../../../../../packages/core/src/components/ai/PromptInput";
import { Suggestion, Suggestions } from "../../../../../packages/core/src/components/ai/Suggestion";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Chat conversation", category: "AI", description: "Message thread with suggestions and a prompt input that simulates a reply.", height: 640 };

type Turn = { from: "user" | "assistant"; text: string };

export default function Ai01() {
  const [turns, setTurns] = createSignal<Turn[]>([
    { from: "user", text: "How do I debounce a search input in Solid?" },
    { from: "assistant", text: "Wrap the signal in a timeout: keep the raw value in one signal and update a second, debounced signal from an effect that clears its timer on cleanup. That keeps the input responsive while the request only fires after typing pauses." },
  ]);
  const [status, setStatus] = createSignal<PromptInputStatus>("ready");
  const send = (text: string) => {
    setTurns((t) => [...t, { from: "user", text }]);
    setStatus("submitted");
    setTimeout(() => {
      setTurns((t) => [...t, { from: "assistant", text: "Good question. Here is a short answer: start from the smallest working version, then measure before optimizing further." }]);
      setStatus("ready");
    }, 900);
  };
  return (
    <div style={{ display: "flex", "flex-direction": "column", height: "100%", "box-sizing": "border-box", padding: "var(--ds-space-4)", gap: "var(--ds-space-3)", background: "var(--ds-bg)", "max-width": "760px", margin: "0 auto" }}>
      <div style={{ flex: 1, "min-height": 0, "overflow-y": "auto", display: "grid", gap: "var(--ds-space-4)", "align-content": "start" }}>
        <For each={turns()}>{(t) => (
          <Message from={t.from} showAvatar><MessageContent>{t.text}</MessageContent></Message>
        )}</For>
      </div>
      <Suggestions label="Suggested prompts">
        <For each={["Explain createMemo", "Show a debounce hook", "Compare with React"]}>{(s) => <Suggestion suggestion={s} onSuggestionClick={send} />}</For>
      </Suggestions>
      <PromptInput status={status()} placeholder="Ask anything..." onSubmit={(m) => send(m.text)} />
    </div>
  );
}
