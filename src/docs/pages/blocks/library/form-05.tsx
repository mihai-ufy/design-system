import { createSignal } from "solid-js";
import { Button, Card, Choicebox, Radio, Slider, Textarea } from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Feedback survey", category: "Forms", description: "Radio, choicebox and slider inputs for a product survey.", height: 780 };

export default function Form05() {
  const [sent, setSent] = createSignal(false);
  return (
    <div style={{ display: "grid", "place-items": "center", "min-height": "100%", padding: "var(--ds-space-8) clamp(var(--ds-space-4), 6cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="How are we doing?" style={{ width: "100%", "max-width": "560px" }}>
        <form style={{ display: "grid", gap: "var(--ds-space-5)" }} onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <Radio label="How often do you use the product?" defaultValue="weekly" options={[{ value: "daily", label: "Daily" }, { value: "weekly", label: "Weekly" }, { value: "monthly", label: "Monthly" }, { value: "rarely", label: "Rarely" }]} />
          <Choicebox multiple label="Which features matter most?" defaultValue={["dash"]} options={[
            { value: "dash", label: "Dashboards", description: "Charts and reports." },
            { value: "api", label: "API access", description: "Automate your workflows." },
            { value: "collab", label: "Collaboration", description: "Comments and sharing." },
          ]} />
          <Slider label="How likely are you to recommend us?" min={0} max={10} step={1} defaultValue={8} showValue />
          <Textarea label="Anything else?" rows={3} placeholder="Tell us what we could improve" />
          <Button type="submit">{sent() ? "Thanks for your feedback" : "Submit feedback"}</Button>
        </form>
      </Card>
    </div>
  );
}
