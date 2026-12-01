import { For, createSignal, onCleanup } from "solid-js";
import {
  Button, Badge, Card, Switch, Checkbox, Radio, TextField, Textarea, Select, Slider, Tabs, Progress, Gauge, Note,
  Avatar, AvatarGroup, Tooltip, Modal, Pagination, StatusDot, Spinner, Skeleton, Toggle, Menu, Table, TableHead,
  TableBody, TableRow, TableCell, TableHeaderCell, Collapse, toast, Toaster, EmptyState, Text,
} from "../../../index";
import {
  ACCENTS, BASES, FONTS, PRESETS, DEFAULT_THEME, applyTheme, randomTheme, loadTheme, saveTheme, themeToCss, resetTheme,
  type ThemeConfig,
} from "../../../theme/theme";
import "./Create.css";

export default function CreatePage() {
  const [theme, setTheme] = createSignal<ThemeConfig>(loadTheme());
  const [copied, setCopied] = createSignal(false);
  const update = (patch: Partial<ThemeConfig>) => {
    const next = { ...theme(), ...patch };
    setTheme(next);
    applyTheme(next);
    saveTheme(next);
  };
  applyTheme(theme());
  // Leaving the page restores the stock theme so other docs pages are unaffected.
  onCleanup(resetTheme);

  const css = () => themeToCss(theme());
  const copy = async () => {
    try { await navigator.clipboard.writeText(css()); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };

  return (
    <div class="create">
      <aside class="create-panel" aria-label="Theme customizer">
        <h1 class="create-panel__title">Create</h1>
        <p class="create-panel__lead">Pick a look. Every component on the right updates live.</p>

        <section class="create-group">
          <h2>Presets</h2>
          <div class="create-actions">
            <Button size="sm" onClick={() => update(randomTheme())}>🎲 Random</Button>
          </div>
          <div class="create-chips">
            <For each={PRESETS}>{(p) => <button type="button" class="create-chip" onClick={() => update(p.theme)}>{p.name}</button>}</For>
          </div>
        </section>

        <section class="create-group">
          <h2>Base color</h2>
          <div class="create-chips">
            <For each={BASES}>{(b) => (
              <button type="button" class="create-chip" aria-pressed={theme().base === b.name ? "true" : "false"} onClick={() => update({ base: b.name })}>{b.name}</button>
            )}</For>
          </div>
        </section>

        <section class="create-group">
          <h2>Accent</h2>
          <div class="create-swatches">
            <For each={ACCENTS}>{(a) => (
              <button type="button" class="create-swatch" title={a.name} aria-label={a.name} aria-pressed={theme().accent === a.value ? "true" : "false"}
                style={{ background: a.value }} onClick={() => update({ accent: a.value })} />
            )}</For>
            <label class="create-custom" title="Custom color">
              <input type="color" value={theme().accent} aria-label="Custom accent color" onInput={(e) => update({ accent: e.currentTarget.value })} />
            </label>
          </div>
        </section>

        <section class="create-group">
          <h2>Radius</h2>
          <Slider label="Corner radius" showValue min={0} max={20} step={1} value={theme().radius} format={(v) => `${v}px`} onChange={(v) => update({ radius: v })} />
        </section>

        <section class="create-group">
          <h2>Shadow</h2>
          <Slider label="Elevation" showValue min={0} max={2} step={0.2} value={theme().shadow} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => update({ shadow: v })} />
        </section>

        <section class="create-group">
          <h2>Font</h2>
          {/* Option values are names, not CSS stacks: Kobalte puts values into a CSS attribute selector, and the quotes in a font stack break it. */}
          <Select label="Font family" value={FONTS.find((f) => f.value === theme().font)?.name} options={FONTS.map((f) => ({ value: f.name, label: f.name }))}
            onChange={(v) => { const f = FONTS.find((x) => x.name === v); if (f) update({ font: f.value }); }} />
        </section>

        <section class="create-group">
          <h2>Export</h2>
          <div class="create-actions">
            <Button size="sm" onClick={copy}>{copied() ? "Copied" : "Copy CSS"}</Button>
            <Button size="sm" variant="ghost" onClick={() => update(DEFAULT_THEME)}>Reset</Button>
          </div>
          <pre class="create-css"><code>{css()}</code></pre>
          <p class="create-hint">Paste into a stylesheet loaded after the library CSS.</p>
        </section>
      </aside>

      <div class="create-preview">
        <Toaster />
        <div class="create-grid">
          <Card title="Create account">
            <div class="create-stack">
              <TextField label="Name" placeholder="Ada Lovelace" />
              <TextField label="Email" type="email" placeholder="ada@example.com" hint="We never share it." />
              <TextField label="Password" type="password" error="Use at least 8 characters." />
              <Select label="Role" placeholder="Choose a role" options={[{ value: "dev", label: "Developer" }, { value: "design", label: "Designer" }, { value: "pm", label: "Product" }]} />
              <Checkbox label="I agree to the terms" defaultChecked />
              <div class="create-row">
                <Button>Create account</Button>
                <Button variant="secondary">Cancel</Button>
              </div>
            </div>
          </Card>

          <Card title="Buttons & badges">
            <div class="create-stack">
              <div class="create-row">
                <Button>Primary</Button><Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button><Button variant="danger">Danger</Button>
              </div>
              <div class="create-row">
                <Button size="sm">Small</Button><Button size="lg">Large</Button>
                <Button shape="pill">Pill</Button><Button loading>Loading</Button><Button disabled>Disabled</Button>
              </div>
              <div class="create-row">
                <Badge>Neutral</Badge><Badge tone="info">Info</Badge><Badge tone="success">Success</Badge>
                <Badge tone="warning">Warning</Badge><Badge tone="danger">Danger</Badge><Badge tone="solid">Solid</Badge><Badge tone="outline">Outline</Badge>
              </div>
              <div class="create-row">
                <Toggle>Bold</Toggle><Toggle variant="outline" defaultPressed>Italic</Toggle>
                <Menu trigger="Actions" items={[{ label: "Edit" }, { label: "Duplicate" }, { type: "separator" }, { label: "Delete", danger: true }]} />
                <Button variant="secondary" onClick={() => toast.success("Theme saved")}>Show toast</Button>
              </div>
            </div>
          </Card>

          <Card title="Selection controls">
            <div class="create-stack">
              <Switch label="Notifications" defaultChecked />
              <Switch label="Marketing emails" />
              <Checkbox label="Remember me" />
              <Checkbox label="Indeterminate" indeterminate />
              <Radio label="Plan" defaultValue="pro" options={[{ value: "free", label: "Free" }, { value: "pro", label: "Pro", description: "Best for teams" }, { value: "ent", label: "Enterprise" }]} />
            </div>
          </Card>

          <Card title="Feedback">
            <div class="create-stack">
              <Note tone="info" title="Heads up">A new version is available.</Note>
              <Note tone="success" title="Deployed">Production is live.</Note>
              <Note tone="warning" title="Careful">Usage is at 90%.</Note>
              <Note tone="danger" title="Failed">The build did not finish.</Note>
            </div>
          </Card>

          <Card title="Progress & status">
            <div class="create-stack">
              <Progress value={64} label="Upload" showValue />
              <Progress value={90} tone="success" label="Success" />
              <Progress value={30} tone="danger" label="Danger" />
              <div class="create-row">
                <Gauge value={72} label="CPU" /><Gauge value={40} tone="success" label="Mem" />
                <Spinner label="Loading" />
              </div>
              <div class="create-row">
                <StatusDot tone="success" label="Online" /> Online
                <StatusDot tone="warning" label="Degraded" /> Degraded
                <StatusDot tone="danger" pulse label="Down" /> Down
              </div>
            </div>
          </Card>

          <Card title="Navigation">
            <div class="create-stack">
              <Tabs items={[
                { value: "a", label: "Overview", content: <Text>Overview content.</Text> },
                { value: "b", label: "Analytics", content: <Text>Analytics content.</Text> },
                { value: "c", label: "Settings", content: <Text>Settings content.</Text> },
              ]} defaultValue="a" aria-label="Sections" />
              <Pagination total={12} defaultPage={4} />
            </div>
          </Card>

          <Card title="People">
            <div class="create-stack">
              <div class="create-row">
                <Avatar name="Ada Lovelace" size="lg" /><Avatar name="Grace Hopper" /><Avatar name="Alan Turing" shape="square" />
              </div>
              <AvatarGroup>
                <Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" /><Avatar name="Alan Turing" /><Avatar name="Linus T" />
              </AvatarGroup>
              <Textarea label="Bio" placeholder="Tell us about yourself" />
            </div>
          </Card>

          <Card title="Overlays">
            <div class="create-row">
              <Modal trigger={<Button variant="secondary">Open modal</Button>} title="Confirm" description="This is a modal dialog."
                actions={<Button>Confirm</Button>}>
                <Text>Modal body follows the theme.</Text>
              </Modal>
              <Tooltip content="Helpful hint"><Button variant="ghost">Hover me</Button></Tooltip>
            </div>
          </Card>

          <Card title="Table" padding="none">
            <Table>
              <TableHead><TableRow><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Status</TableHeaderCell><TableHeaderCell>Plan</TableHeaderCell></TableRow></TableHead>
              <TableBody>
                <TableRow><TableCell>Acme</TableCell><TableCell><Badge tone="success">Active</Badge></TableCell><TableCell>Pro</TableCell></TableRow>
                <TableRow><TableCell>Globex</TableCell><TableCell><Badge tone="warning">Trial</Badge></TableCell><TableCell>Free</TableCell></TableRow>
                <TableRow><TableCell>Initech</TableCell><TableCell><Badge tone="danger">Past due</Badge></TableCell><TableCell>Enterprise</TableCell></TableRow>
              </TableBody>
            </Table>
          </Card>

          <Card title="Loading & empty">
            <div class="create-stack">
              <Skeleton shape="text" width="80%" /><Skeleton shape="text" width="60%" />
              <div class="create-row"><Skeleton shape="circle" width={40} height={40} /><Skeleton shape="rect" width={120} height={40} /></div>
              <EmptyState title="No projects" description="Create one to get started." action={<Button size="sm">New project</Button>} />
            </div>
          </Card>

          <Card title="Typography">
            <div class="create-stack">
              <Text as="h2" size="xl">Heading text</Text>
              <Text>Body text uses the selected font family and base colors.</Text>
              <Text color="muted" size="sm">Muted caption text.</Text>
              <Text color="primary">Primary colored text.</Text>
              <Collapse title="Collapsible section"><Text>Hidden content.</Text></Collapse>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
