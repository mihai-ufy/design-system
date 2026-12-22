import { Avatar, Button, Card, Field, NativeSelect, Switch, Textarea, TextField } from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Profile edit", category: "Forms", description: "Edit avatar, display name, role, bio and visibility.", height: 700 };

export default function Form04() {
  return (
    <div style={{ display: "grid", "place-items": "center", "min-height": "100%", padding: "var(--ds-space-8) clamp(var(--ds-space-4), 6cqi, var(--ds-space-8))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="Edit profile" style={{ width: "100%", "max-width": "560px" }}>
        <form style={{ display: "grid", gap: "var(--ds-space-4)" }} onSubmit={(e) => e.preventDefault()}>
          <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-4)", "flex-wrap": "wrap" }}>
            <Avatar name="Ada Lovelace" size="xl" />
            <div style={{ display: "flex", gap: "var(--ds-space-2)" }}>
              <Button type="button" variant="secondary" size="sm" prefix={<Icon name="upload" size="sm" />}>Upload photo</Button>
              <Button type="button" variant="ghost" size="sm">Remove</Button>
            </div>
          </div>
          <TextField label="Display name" hint="Shown on your public profile." defaultValue="Ada Lovelace" />
          <Field label="Role" description="Used to tailor your dashboard.">
            {(c) => <NativeSelect {...c} defaultValue="eng" options={[{ value: "eng", label: "Engineer" }, { value: "design", label: "Designer" }, { value: "pm", label: "Product manager" }]} />}
          </Field>
          <Textarea label="Bio" rows={4} maxLength={200} defaultValue="Building tools for analytical thinking." />
          <Switch label="Show my profile in the public directory" defaultChecked />
          <div style={{ display: "flex", "justify-content": "flex-end", gap: "var(--ds-space-2)" }}>
            <Button type="button" variant="ghost">Cancel</Button>
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
