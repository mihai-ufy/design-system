import { Button, Select, Textarea, TextField } from "../../../../index";
import { Card } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Contact form", category: "Forms", description: "Name, email, topic and message with submit.", height: 640 };

export default function Form01() {
  return (
    <div style={{ display: "grid", "place-items": "center", "min-height": "100%", padding: "var(--ds-space-8) clamp(var(--ds-space-4), 6cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="Get in touch" style={{ width: "100%", "max-width": "520px" }}>
        <form style={{ display: "grid", gap: "var(--ds-space-4)" }} onSubmit={(e) => e.preventDefault()}>
          <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>Our team replies within one business day.</p>
          <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 190px), 1fr))", gap: "var(--ds-space-3)" }}>
            <TextField label="Name" placeholder="Ada Lovelace" autocomplete="name" />
            <TextField label="Email" type="email" placeholder="ada@company.com" autocomplete="email" />
          </div>
          <Select label="Topic" placeholder="Select a topic" options={[{ value: "sales", label: "Sales" }, { value: "support", label: "Support" }, { value: "billing", label: "Billing" }, { value: "other", label: "Other" }]} />
          <Textarea label="Message" rows={5} maxLength={500} placeholder="How can we help?" />
          <Button type="submit">Send message</Button>
        </form>
      </Card>
    </div>
  );
}
