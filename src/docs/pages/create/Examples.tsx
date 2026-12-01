import type { JSX } from "@solidjs/web";
import {
  Button, Badge, Switch, Checkbox, Radio, TextField, Textarea, Select, Slider, Tabs, Progress, Gauge, Note,
  Avatar, AvatarGroup, Tooltip, Modal, Pagination, StatusDot, Spinner, Skeleton, Toggle, Menu, Table, TableHead,
  TableBody, TableRow, TableCell, TableHeaderCell, Collapse, toast, EmptyState, Text,
} from "../../../index";

export interface Example { title: string; padding: "none" | "md"; render: () => JSX.Element }

export const EXAMPLES: Example[] = [
  { title: "Create account", padding: "md", render: () => (
    <>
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
    </>
  ) },
  { title: "Buttons & badges", padding: "md", render: () => (
    <>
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
    </>
  ) },
  { title: "Selection controls", padding: "md", render: () => (
    <>
    <div class="create-stack">
      <Switch label="Notifications" defaultChecked />
      <Switch label="Marketing emails" />
      <Checkbox label="Remember me" />
      <Checkbox label="Indeterminate" indeterminate />
      <Radio label="Plan" defaultValue="pro" options={[{ value: "free", label: "Free" }, { value: "pro", label: "Pro", description: "Best for teams" }, { value: "ent", label: "Enterprise" }]} />
    </div>
    </>
  ) },
  { title: "Feedback", padding: "md", render: () => (
    <>
    <div class="create-stack">
      <Note tone="info" title="Heads up">A new version is available.</Note>
      <Note tone="success" title="Deployed">Production is live.</Note>
      <Note tone="warning" title="Careful">Usage is at 90%.</Note>
      <Note tone="danger" title="Failed">The build did not finish.</Note>
    </div>
    </>
  ) },
  { title: "Progress & status", padding: "md", render: () => (
    <>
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
    </>
  ) },
  { title: "Navigation", padding: "md", render: () => (
    <>
    <div class="create-stack">
      <Tabs items={[
        { value: "a", label: "Overview", content: <Text>Overview content.</Text> },
        { value: "b", label: "Analytics", content: <Text>Analytics content.</Text> },
        { value: "c", label: "Settings", content: <Text>Settings content.</Text> },
      ]} defaultValue="a" aria-label="Sections" />
      <Pagination total={12} defaultPage={4} />
    </div>
    </>
  ) },
  { title: "People", padding: "md", render: () => (
    <>
    <div class="create-stack">
      <div class="create-row">
        <Avatar name="Ada Lovelace" size="lg" /><Avatar name="Grace Hopper" /><Avatar name="Alan Turing" shape="square" />
      </div>
      <AvatarGroup>
        <Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" /><Avatar name="Alan Turing" /><Avatar name="Linus T" />
      </AvatarGroup>
      <Textarea label="Bio" placeholder="Tell us about yourself" />
    </div>
    </>
  ) },
  { title: "Overlays", padding: "md", render: () => (
    <>
    <div class="create-row">
      <Modal trigger={<Button variant="secondary">Open modal</Button>} title="Confirm" description="This is a modal dialog."
        actions={<Button>Confirm</Button>}>
        <Text>Modal body follows the theme.</Text>
      </Modal>
      <Tooltip content="Helpful hint"><Button variant="ghost">Hover me</Button></Tooltip>
    </div>
    </>
  ) },
  { title: "Table", padding: "none", render: () => (
    <>
    <Table>
      <TableHead><TableRow><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Status</TableHeaderCell><TableHeaderCell>Plan</TableHeaderCell></TableRow></TableHead>
      <TableBody>
        <TableRow><TableCell>Acme</TableCell><TableCell><Badge tone="success">Active</Badge></TableCell><TableCell>Pro</TableCell></TableRow>
        <TableRow><TableCell>Globex</TableCell><TableCell><Badge tone="warning">Trial</Badge></TableCell><TableCell>Free</TableCell></TableRow>
        <TableRow><TableCell>Initech</TableCell><TableCell><Badge tone="danger">Past due</Badge></TableCell><TableCell>Enterprise</TableCell></TableRow>
      </TableBody>
    </Table>
    </>
  ) },
  { title: "Loading & empty", padding: "md", render: () => (
    <>
    <div class="create-stack">
      <Skeleton shape="text" width="80%" /><Skeleton shape="text" width="60%" />
      <div class="create-row"><Skeleton shape="circle" width={40} height={40} /><Skeleton shape="rect" width={120} height={40} /></div>
      <EmptyState title="No projects" description="Create one to get started." action={<Button size="sm">New project</Button>} />
    </div>
    </>
  ) },
  { title: "Typography", padding: "md", render: () => (
    <>
    <div class="create-stack">
      <Text as="h2" size="xl">Heading text</Text>
      <Text>Body text uses the selected font family and base colors.</Text>
      <Text color="muted" size="sm">Muted caption text.</Text>
      <Text color="primary">Primary colored text.</Text>
      <Collapse title="Collapsible section"><Text>Hidden content.</Text></Collapse>
    </div>
    </>
  ) },
  { title: "Sign in", padding: "md", render: () => (
    <div class="create-stack">
      <Text as="h2" size="xl">Welcome back</Text>
      <TextField label="Email" type="email" placeholder="you@example.com" />
      <TextField label="Password" type="password" />
      <Checkbox label="Keep me signed in" defaultChecked />
      <Button>Sign in</Button>
      <Button variant="ghost">Forgot password?</Button>
    </div>
  ) },
  { title: "Pricing", padding: "md", render: () => (
    <div class="create-stack">
      <div class="create-row"><Text as="h2" size="xl">Pro</Text><Badge tone="info">Popular</Badge></div>
      <Text size="xl">$24<Text as="span" color="muted" size="sm"> / month</Text></Text>
      <Text color="muted" size="sm">Everything in Free, plus:</Text>
      <Checkbox label="Unlimited projects" defaultChecked />
      <Checkbox label="Priority support" defaultChecked />
      <Checkbox label="Audit log" defaultChecked />
      <Button>Upgrade</Button>
    </div>
  ) },
  { title: "Stats", padding: "md", render: () => (
    <div class="create-stack">
      <div class="create-row">
        <div class="create-stat"><Text color="muted" size="sm">Revenue</Text><Text as="h2" size="xl">$48.2k</Text><Badge tone="success">+12%</Badge></div>
        <div class="create-stat"><Text color="muted" size="sm">Churn</Text><Text as="h2" size="xl">2.1%</Text><Badge tone="danger">+0.4%</Badge></div>
        <div class="create-stat"><Text color="muted" size="sm">Users</Text><Text as="h2" size="xl">9,310</Text><Badge>±0</Badge></div>
      </div>
      <Progress value={72} label="Quarterly goal" showValue />
    </div>
  ) },
  { title: "Settings", padding: "md", render: () => (
    <div class="create-stack">
      <Switch label="Email notifications" defaultChecked />
      <Switch label="Push notifications" />
      <Switch label="Weekly digest" defaultChecked />
      <Slider label="Volume" showValue min={0} max={100} step={1} defaultValue={40} />
      <Select label="Language" value="en" options={[{ value: "en", label: "English" }, { value: "de", label: "Deutsch" }, { value: "ro", label: "Română" }]} />
    </div>
  ) },
  { title: "Team", padding: "none", render: () => (
    <Table>
      <TableHead><TableRow><TableHeaderCell>Member</TableHeaderCell><TableHeaderCell>Role</TableHeaderCell><TableHeaderCell>Status</TableHeaderCell></TableRow></TableHead>
      <TableBody>
        <TableRow><TableCell><div class="create-row"><Avatar name="Ada Lovelace" size="sm" />Ada</div></TableCell><TableCell>Admin</TableCell><TableCell><StatusDot tone="success" label="Online" /></TableCell></TableRow>
        <TableRow><TableCell><div class="create-row"><Avatar name="Grace Hopper" size="sm" />Grace</div></TableCell><TableCell>Editor</TableCell><TableCell><StatusDot tone="warning" label="Away" /></TableCell></TableRow>
        <TableRow><TableCell><div class="create-row"><Avatar name="Alan Turing" size="sm" />Alan</div></TableCell><TableCell>Viewer</TableCell><TableCell><StatusDot tone="danger" label="Offline" /></TableCell></TableRow>
      </TableBody>
    </Table>
  ) },
  { title: "Alerts", padding: "md", render: () => (
    <div class="create-stack">
      <Note tone="info" title="Scheduled maintenance">Saturday 02:00 UTC.</Note>
      <Note tone="danger" title="Payment failed">Update your card to continue.</Note>
      <div class="create-row">
        <Button size="sm" variant="secondary" onClick={() => toast.success("Saved")}>Success toast</Button>
        <Button size="sm" variant="secondary" onClick={() => toast.error("Something broke")}>Error toast</Button>
      </div>
    </div>
  ) },
  { title: "Profile", padding: "md", render: () => (
    <div class="create-stack">
      <div class="create-row"><Avatar name="Grace Hopper" size="lg" /><div><Text as="h2" size="xl">Grace Hopper</Text><Text color="muted" size="sm">Rear Admiral</Text></div></div>
      <div class="create-row"><Badge tone="solid">Pro</Badge><Badge tone="outline">Verified</Badge></div>
      <Textarea label="About" placeholder="A few words…" />
      <div class="create-row"><Button size="sm">Follow</Button><Button size="sm" variant="secondary">Message</Button></div>
    </div>
  ) },
  { title: "Meters", padding: "md", render: () => (
    <div class="create-row">
      <Gauge value={85} label="Disk" /><Gauge value={55} tone="success" label="RAM" /><Gauge value={20} tone="danger" label="Net" />
      <Spinner label="Loading" />
    </div>
  ) },
  { title: "Filters", padding: "md", render: () => (
    <div class="create-stack">
      <div class="create-row"><Toggle>Bold</Toggle><Toggle variant="outline">Italic</Toggle><Toggle defaultPressed>Underline</Toggle></div>
      <Radio label="Sort by" defaultValue="new" options={[{ value: "new", label: "Newest" }, { value: "old", label: "Oldest" }, { value: "top", label: "Top rated" }]} />
      <Pagination total={30} defaultPage={12} />
    </div>
  ) },
  { title: "Skeleton feed", padding: "md", render: () => (
    <div class="create-stack">
      <div class="create-row"><Skeleton shape="circle" width={40} height={40} /><div style={{ flex: 1 }}><Skeleton shape="text" width="70%" /><Skeleton shape="text" width="40%" /></div></div>
      <Skeleton shape="rect" width="100%" height={80} />
      <Skeleton shape="text" width="90%" />
    </div>
  ) },
];
