import { Message, MessageContent } from "../../../../../packages/core/src/components/ai/Message";
import { ChainOfThought, ChainOfThoughtStep } from "../../../../../packages/core/src/components/ai/ChainOfThought";
import { Reasoning } from "../../../../../packages/core/src/components/ai/Reasoning";
import { Tool, ToolContent, ToolHeader, ToolInput, ToolOutput } from "../../../../../packages/core/src/components/ai/Tool";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Tool calls and reasoning transcript", category: "AI", description: "Assistant turn showing reasoning, step trace and tool call states.", height: 720 };

export default function Ai04() {
  return (
    <div style={{ display: "grid", gap: "var(--ds-space-4)", padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", "max-width": "720px", margin: "0 auto", "box-sizing": "border-box" }}>
      <Message from="user"><MessageContent>What is the weather in Lisbon, and should I bring an umbrella this weekend?</MessageContent></Message>
      <Message from="assistant" showAvatar>
        <div style={{ display: "grid", gap: "var(--ds-space-3)" }}>
          <Reasoning defaultOpen duration={4} streaming={false} autoClose={false}>
            The user wants current conditions and a weekend outlook. I should call the weather tool for Lisbon, then compare precipitation chance for Saturday and Sunday before recommending anything.
          </Reasoning>
          <ChainOfThought title="Worked through 3 steps" defaultOpen>
            <ChainOfThoughtStep status="complete" label="Resolve location" description="Lisbon, Portugal (38.72, -9.14)" />
            <ChainOfThoughtStep status="complete" label="Fetch forecast" description="Read 5 day hourly forecast" />
            <ChainOfThoughtStep status="active" label="Summarize outlook" />
          </ChainOfThought>
          <Tool>
            <ToolHeader name="get_forecast" state="output-available" duration="0.8s" />
            <ToolContent>
              <ToolInput input={{ city: "Lisbon", days: 3, units: "metric" }} />
              <ToolOutput output={{ today: { temp: 21, rain: "10%" }, saturday: { temp: 19, rain: "70%" }, sunday: { temp: 20, rain: "35%" } }} />
            </ToolContent>
          </Tool>
          <Tool>
            <ToolHeader name="send_calendar_reminder" state="output-error" />
            <ToolContent><ToolOutput errorText="Calendar access was not granted for this workspace." /></ToolContent>
          </Tool>
          <MessageContent>It is 21 C and dry today. Saturday has a 70% chance of rain, so bring an umbrella; Sunday looks mostly fine.</MessageContent>
        </div>
      </Message>
    </div>
  );
}
