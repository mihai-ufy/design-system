import { createSignal } from "solid-js";
import { Avatar, Button, Card, Select, Text, TextField } from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Profile settings", category: "Settings", description: "Account profile form with avatar, name, email and locale.", height: 600 };

export default function Set01() {
  const [saved, setSaved] = createSignal(false);
  return (
    <div style={{ padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Card title="Profile" style={{ "max-width": "640px", margin: "0 auto" }}>
        <form style={{ display: "grid", gap: "var(--ds-space-5)" }} onSubmit={(e) => { e.preventDefault(); setSaved(true); }}>
          <Text color="muted">This information is shown to other members of your workspace.</Text>
          <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-4)", "flex-wrap": "wrap" }}>
            <Avatar name="Maya Okafor" size="xl" />
            <div style={{ display: "flex", gap: "var(--ds-space-2)" }}>
              <Button type="button" variant="secondary" size="sm" prefix={<Icon name="upload" size="sm" />}>Upload photo</Button>
              <Button type="button" variant="ghost" size="sm">Remove</Button>
            </div>
          </div>
          <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--ds-space-4)" }}>
            <TextField label="First name" defaultValue="Maya" />
            <TextField label="Last name" defaultValue="Okafor" />
          </div>
          <TextField label="Email" type="email" defaultValue="maya@acme.dev" hint="Used for sign-in and receipts." />
          <TextField label="Username" defaultValue="mayao" />
          <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--ds-space-4)" }}>
            <Select label="Language" defaultValue="en" options={[{ value: "en", label: "English" }, { value: "de", label: "Deutsch" }, { value: "fr", label: "Francais" }]} />
            <Select label="Timezone" defaultValue="utc" options={[{ value: "utc", label: "UTC" }, { value: "cet", label: "Europe/Berlin" }, { value: "pst", label: "America/Los_Angeles" }]} />
          </div>
          <div style={{ display: "flex", "justify-content": "flex-end", "align-items": "center", gap: "var(--ds-space-3)" }}>
            {saved() && <Text as="span" color="muted">Changes saved</Text>}
            <Button type="button" variant="ghost" onClick={() => setSaved(false)}>Cancel</Button>
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
