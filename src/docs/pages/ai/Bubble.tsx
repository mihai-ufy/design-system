import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Bubble, BubbleContent, BubbleReactions, BubbleGroup } from "../../../components/ai/Bubble";
import "./Bubble.css";

const variants = ["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"] as const;

const props = [
  ["Bubble variant", '"default" | "secondary" | "muted" | "tinted" | "outline" | "ghost" | "destructive"', '"default"', "Visual style. Ghost is unframed and drops the 80% max-width."],
  ["Bubble align", '"start" | "end"', '"start"', "Side of the container the bubble sits on."],
  ["BubbleContent href", "string", "-", "Renders an anchor instead of a div, making the bubble a link."],
  ["BubbleReactions side", '"top" | "bottom"', '"bottom"', "Edge of the bubble the reactions overlap."],
  ["BubbleReactions align", '"start" | "end"', '"end"', "Horizontal anchor along the bubble edge."],
  ["BubbleGroup", "div props", "-", "Groups consecutive bubbles from one sender (role=\"group\")."],
  ["class", "string", "-", "Extra class names on any part."],
];

export default function BubblePage() {
  return (
    <PageShell title="Bubble" section="AI Elements">
      <div class="bub">
        <p>Bubble is a chat message surface that sizes to its content, up to 80% of the container width.</p>

        <h2>Variants</h2>
        <div class="bub__box">
          <For each={variants}>{(v) => (
            <Bubble variant={v}><BubbleContent>{v} bubble</BubbleContent></Bubble>
          )}</For>
        </div>

        <h2>Alignment</h2>
        <div class="bub__box">
          <Bubble variant="secondary"><BubbleContent>How can I help today?</BubbleContent></Bubble>
          <Bubble align="end"><BubbleContent>Summarise this document.</BubbleContent></Bubble>
        </div>

        <h2>Reactions</h2>
        <div class="bub__box">
          <Bubble variant="secondary">
            <BubbleContent>Shipped the fix.</BubbleContent>
            <BubbleReactions aria-label="Reactions"><span>👍</span><span>🎉</span></BubbleReactions>
          </Bubble>
        </div>

        <h2>Group</h2>
        <div class="bub__box">
          <BubbleGroup aria-label="Messages from Assistant">
            <Bubble variant="secondary"><BubbleContent>First message.</BubbleContent></Bubble>
            <Bubble variant="secondary"><BubbleContent>Second message.</BubbleContent></Bubble>
          </BubbleGroup>
        </div>

        <h2>Link</h2>
        <div class="bub__box">
          <Bubble variant="outline"><BubbleContent href="#">Open the full report</BubbleContent></Bubble>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use <code>align="end"</code> and the default variant for the current user.</li>
          <li>Do group consecutive messages from the same sender with BubbleGroup.</li>
          <li>Don't use bubbles for long structured output; use ghost or a card.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Text colours use design tokens with sufficient contrast in light and dark themes.</li>
          <li>Link bubbles render a real anchor, focusable with a visible focus ring.</li>
          <li>BubbleGroup and BubbleReactions use <code>role="group"</code>; give them an <code>aria-label</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
