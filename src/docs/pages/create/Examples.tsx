import type { JSX } from "@solidjs/web";
import {
  Button, Badge, Switch, Checkbox, Radio, TextField, Textarea, Select, Slider, Tabs, Progress, Gauge, Note,
  Avatar, AvatarGroup, Tooltip, Modal, Pagination, StatusDot, Spinner, Skeleton, Toggle, Menu, Table, TableHead,
  TableBody, TableRow, TableCell, TableHeaderCell, Collapse, toast, EmptyState, Text,
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, ButtonGroup, Calendar, Capacity,
  Choicebox, CodeBlock, Combobox, Description, Entity, Feedback, KeyboardInput, LoadingDots, MultiSelect, Snippet, SplitButton,
  TreeView, InputOtp, ToggleGroup, Separator, Stack, Browser, ShowMore, Drawer, Popover, AlertDialog, NativeSelect, Field, ErrorMessage, Phone, Book,
  Icon, useIconSet, type IconName,
} from "../../../index";
import { AI_EXAMPLES } from "./AiExamples";

export interface Example { title: string; padding: "none" | "md"; render: () => JSX.Element }

const SAMPLE_ICONS: IconName[] = ["house", "search", "bell", "mail", "calendar", "settings", "users", "folder", "file-text", "image", "heart", "star", "bookmark", "chart-line", "credit-card", "shopping-cart", "lock", "globe"];

/** A sheet of glyphs from the active icon library (picked in the Icons group). */
function IconSheet() {
  const set = useIconSet();
  return (
    <Stack>
      <div class="create-icons">{SAMPLE_ICONS.map((n) => <Icon name={n} />)}</div>
      <Text color="muted" size="sm">Drawn with {set().name}</Text>
    </Stack>
  );
}

const BASE_EXAMPLES: Example[] = [
  { title: "Create account", padding: "md", render: () => (
    <>
    <Stack>
      <TextField label="Name" placeholder="Ada Lovelace" />
      <TextField label="Email" type="email" placeholder="ada@example.com" hint="We never share it." />
      <TextField label="Password" type="password" error="Use at least 8 characters." />
      <Select label="Role" placeholder="Choose a role" options={[{ value: "dev", label: "Developer" }, { value: "design", label: "Designer" }, { value: "pm", label: "Product" }]} />
      <Checkbox label="I agree to the terms" defaultChecked />
      <Stack direction="row" gap={2} align="center" wrap>
        <Button>Create account</Button>
        <Button variant="secondary">Cancel</Button>
      </Stack>
    </Stack>
    </>
  ) },
  { title: "Buttons & badges", padding: "md", render: () => (
    <>
    <Stack>
      <Stack direction="row" gap={2} align="center" wrap>
        <Button>Primary</Button><Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button><Button variant="danger">Danger</Button>
      </Stack>
      <Stack direction="row" gap={2} align="center" wrap>
        <Button size="sm">Small</Button><Button size="lg">Large</Button>
        <Button shape="pill">Pill</Button><Button loading>Loading</Button><Button disabled>Disabled</Button>
      </Stack>
      <Stack direction="row" gap={2} align="center" wrap>
        <Badge>Neutral</Badge><Badge tone="info">Info</Badge><Badge tone="success">Success</Badge>
        <Badge tone="warning">Warning</Badge><Badge tone="danger">Danger</Badge><Badge tone="solid">Solid</Badge><Badge tone="outline">Outline</Badge>
      </Stack>
      <Stack direction="row" gap={2} align="center" wrap>
        <Toggle>Bold</Toggle><Toggle variant="outline" defaultPressed>Italic</Toggle>
        <Menu trigger="Actions" items={[{ label: "Edit" }, { label: "Duplicate" }, { type: "separator" }, { label: "Delete", danger: true }]} />
        <Button variant="secondary" onClick={() => toast.success("Theme saved")}>Show toast</Button>
      </Stack>
    </Stack>
    </>
  ) },
  { title: "Icons", padding: "md", render: () => <IconSheet /> },
  { title: "Selection controls", padding: "md", render: () => (
    <>
    <Stack>
      <Switch label="Notifications" defaultChecked />
      <Switch label="Marketing emails" />
      <Checkbox label="Remember me" />
      <Checkbox label="Indeterminate" indeterminate />
      <Radio label="Plan" defaultValue="pro" options={[{ value: "free", label: "Free" }, { value: "pro", label: "Pro", description: "Best for teams" }, { value: "ent", label: "Enterprise" }]} />
    </Stack>
    </>
  ) },
  { title: "Feedback", padding: "md", render: () => (
    <>
    <Stack>
      <Note tone="info" title="Heads up">A new version is available.</Note>
      <Note tone="success" title="Deployed">Production is live.</Note>
      <Note tone="warning" title="Careful">Usage is at 90%.</Note>
      <Note tone="danger" title="Failed">The build did not finish.</Note>
    </Stack>
    </>
  ) },
  { title: "Progress & status", padding: "md", render: () => (
    <>
    <Stack>
      <Progress value={64} label="Upload" showValue />
      <Progress value={90} tone="success" label="Success" />
      <Progress value={30} tone="danger" label="Danger" />
      <Stack direction="row" gap={2} align="center" wrap>
        <Gauge value={72} label="CPU" /><Gauge value={40} tone="success" label="Mem" />
        <Spinner label="Loading" />
      </Stack>
      <Stack direction="row" gap={2} align="center" wrap>
        <StatusDot tone="success" /> Online
        <StatusDot tone="warning" /> Degraded
        <StatusDot tone="danger" pulse /> Down
      </Stack>
    </Stack>
    </>
  ) },
  { title: "Navigation", padding: "md", render: () => (
    <>
    <Stack>
      <Tabs items={[
        { value: "a", label: "Overview", content: <Text>Overview content.</Text> },
        { value: "b", label: "Analytics", content: <Text>Analytics content.</Text> },
        { value: "c", label: "Settings", content: <Text>Settings content.</Text> },
      ]} defaultValue="a" aria-label="Sections" />
      <Pagination total={12} defaultPage={4} />
    </Stack>
    </>
  ) },
  { title: "People", padding: "md", render: () => (
    <>
    <Stack>
      <Stack direction="row" gap={2} align="center" wrap>
        <Avatar name="Ada Lovelace" size="lg" /><Avatar name="Grace Hopper" /><Avatar name="Alan Turing" shape="square" />
      </Stack>
      <AvatarGroup>
        <Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" /><Avatar name="Alan Turing" /><Avatar name="Linus T" />
      </AvatarGroup>
      <Textarea label="Bio" placeholder="Tell us about yourself" />
    </Stack>
    </>
  ) },
  { title: "Overlays", padding: "md", render: () => (
    <>
    <Stack direction="row" gap={2} align="center" wrap>
      <Modal trigger={<Button variant="secondary">Open modal</Button>} title="Confirm" description="This is a modal dialog."
        actions={<Button>Confirm</Button>}>
        <Text>Modal body follows the theme.</Text>
      </Modal>
      <Tooltip content="Helpful hint"><Button variant="ghost">Hover me</Button></Tooltip>
    </Stack>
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
    <Stack>
      <Skeleton shape="text" width="80%" /><Skeleton shape="text" width="60%" />
      <Stack direction="row" gap={2} align="center" wrap><Skeleton shape="circle" width={40} height={40} /><Skeleton shape="rect" width={120} height={40} /></Stack>
      <EmptyState icon={<Icon name="folder" size="xl" />} title="No projects" description="Create one to get started." action={<Button size="sm">New project</Button>} />
    </Stack>
    </>
  ) },
  { title: "Typography", padding: "md", render: () => (
    <>
    <Stack>
      <Text as="h2" size="xl">Heading text</Text>
      <Text>Body text uses the selected font family and base colors.</Text>
      <Text color="muted" size="sm">Muted caption text.</Text>
      <Text color="primary">Primary colored text.</Text>
      <Collapse title="Collapsible section"><Text>Hidden content.</Text></Collapse>
    </Stack>
    </>
  ) },
  { title: "Sign in", padding: "md", render: () => (
    <Stack>
      <Text as="h2" size="xl">Welcome back</Text>
      <TextField label="Email" type="email" placeholder="you@example.com" />
      <TextField label="Password" type="password" />
      <Checkbox label="Keep me signed in" defaultChecked />
      <Button>Sign in</Button>
      <Button variant="ghost">Forgot password?</Button>
    </Stack>
  ) },
  { title: "Pricing", padding: "md", render: () => (
    <Stack>
      <Stack direction="row" gap={2} align="center" wrap><Text as="h2" size="xl">Pro</Text><Badge tone="info">Popular</Badge></Stack>
      <Text size="xl">$24<Text as="span" color="muted" size="sm"> / month</Text></Text>
      <Text color="muted" size="sm">Everything in Free, plus:</Text>
      <Checkbox label="Unlimited projects" defaultChecked />
      <Checkbox label="Priority support" defaultChecked />
      <Checkbox label="Audit log" defaultChecked />
      <Button>Upgrade</Button>
    </Stack>
  ) },
  { title: "Stats", padding: "md", render: () => (
    <Stack>
      <Stack direction="row" gap={2} align="center" wrap>
        <Stack gap={1} align="start" style={{ "min-width": "80px" }}><Text color="muted" size="sm">Revenue</Text><Text as="h2" size="xl">$48.2k</Text><Badge tone="success">+12%</Badge></Stack>
        <Stack gap={1} align="start" style={{ "min-width": "80px" }}><Text color="muted" size="sm">Churn</Text><Text as="h2" size="xl">2.1%</Text><Badge tone="danger">+0.4%</Badge></Stack>
        <Stack gap={1} align="start" style={{ "min-width": "80px" }}><Text color="muted" size="sm">Users</Text><Text as="h2" size="xl">9,310</Text><Badge>±0</Badge></Stack>
      </Stack>
      <Progress value={72} label="Quarterly goal" showValue />
    </Stack>
  ) },
  { title: "Settings", padding: "md", render: () => (
    <Stack>
      <Switch label="Email notifications" defaultChecked />
      <Switch label="Push notifications" />
      <Switch label="Weekly digest" defaultChecked />
      <Slider label="Volume" showValue min={0} max={100} step={1} defaultValue={40} />
      <Select label="Language" value="en" options={[{ value: "en", label: "English" }, { value: "de", label: "Deutsch" }, { value: "ro", label: "Română" }]} />
    </Stack>
  ) },
  { title: "Team", padding: "none", render: () => (
    <Table>
      <TableHead><TableRow><TableHeaderCell>Member</TableHeaderCell><TableHeaderCell>Role</TableHeaderCell><TableHeaderCell>Status</TableHeaderCell></TableRow></TableHead>
      <TableBody>
        <TableRow><TableCell><Stack direction="row" gap={2} align="center" wrap><Avatar name="Ada Lovelace" size="sm" />Ada</Stack></TableCell><TableCell>Admin</TableCell><TableCell><StatusDot tone="success" label="Online" /></TableCell></TableRow>
        <TableRow><TableCell><Stack direction="row" gap={2} align="center" wrap><Avatar name="Grace Hopper" size="sm" />Grace</Stack></TableCell><TableCell>Editor</TableCell><TableCell><StatusDot tone="warning" label="Away" /></TableCell></TableRow>
        <TableRow><TableCell><Stack direction="row" gap={2} align="center" wrap><Avatar name="Alan Turing" size="sm" />Alan</Stack></TableCell><TableCell>Viewer</TableCell><TableCell><StatusDot tone="danger" label="Offline" /></TableCell></TableRow>
      </TableBody>
    </Table>
  ) },
  { title: "Alerts", padding: "md", render: () => (
    <Stack>
      <Note tone="info" title="Scheduled maintenance">Saturday 02:00 UTC.</Note>
      <Note tone="danger" title="Payment failed">Update your card to continue.</Note>
      <Stack direction="row" gap={2} align="center" wrap>
        <Button size="sm" variant="secondary" onClick={() => toast.success("Saved")}>Success toast</Button>
        <Button size="sm" variant="secondary" onClick={() => toast.error("Something broke")}>Error toast</Button>
      </Stack>
    </Stack>
  ) },
  { title: "Profile", padding: "md", render: () => (
    <Stack>
      <Stack direction="row" gap={2} align="center" wrap><Avatar name="Grace Hopper" size="lg" /><div><Text as="h2" size="xl">Grace Hopper</Text><Text color="muted" size="sm">Rear Admiral</Text></div></Stack>
      <Stack direction="row" gap={2} align="center" wrap><Badge tone="solid">Pro</Badge><Badge tone="outline">Verified</Badge></Stack>
      <Textarea label="About" placeholder="A few words…" />
      <Stack direction="row" gap={2} align="center" wrap><Button size="sm" prefix={<Icon name="plus" size="sm" />}>Follow</Button><Button size="sm" variant="secondary" prefix={<Icon name="message-square" size="sm" />}>Message</Button></Stack>
    </Stack>
  ) },
  { title: "Meters", padding: "md", render: () => (
    <Stack direction="row" gap={2} align="center" wrap>
      <Gauge value={85} label="Disk" /><Gauge value={55} tone="success" label="RAM" /><Gauge value={20} tone="danger" label="Net" />
      <Spinner label="Loading" />
    </Stack>
  ) },
  { title: "Filters", padding: "md", render: () => (
    <Stack>
      <Stack direction="row" gap={2} align="center" wrap><Toggle>Bold</Toggle><Toggle variant="outline">Italic</Toggle><Toggle defaultPressed>Underline</Toggle></Stack>
      <Radio label="Sort by" defaultValue="new" options={[{ value: "new", label: "Newest" }, { value: "old", label: "Oldest" }, { value: "top", label: "Top rated" }]} />
      <Pagination total={30} defaultPage={12} />
    </Stack>
  ) },
  { title: "Skeleton feed", padding: "md", render: () => (
    <Stack>
      <Stack direction="row" gap={2} align="center" wrap><Skeleton shape="circle" width={40} height={40} /><div style={{ flex: 1 }}><Skeleton shape="text" width="70%" /><Skeleton shape="text" width="40%" /></div></Stack>
      <Skeleton shape="rect" width="100%" height={80} />
      <Skeleton shape="text" width="90%" />
    </Stack>
  ) },
  { title: "Breadcrumbs & shortcuts", padding: "md", render: () => (
    <Stack>
      <Breadcrumb><BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#">Home</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbLink href="#">Projects</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Design system</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList></Breadcrumb>
      <Separator />
      <Stack direction="row" gap={2} align="center" wrap><Text size="sm">Command menu</Text><KeyboardInput keys={["⌘", "K"]} /></Stack>
      <Stack direction="row" gap={2} align="center" wrap><Text size="sm">Save</Text><KeyboardInput keys={["Ctrl", "S"]} /></Stack>
      <ButtonGroup label="Alignment"><Button variant="secondary">Left</Button><Button variant="secondary">Center</Button><Button variant="secondary">Right</Button></ButtonGroup>
      <SplitButton items={[{ label: "Save as draft" }, { label: "Schedule" }]}>Publish</SplitButton>
    </Stack>
  ) },
  { title: "Calendar", padding: "md", render: () => (
    <Stack><Calendar defaultValue={new Date()} /></Stack>
  ) },
  { title: "Choose a plan", padding: "md", render: () => (
    <Stack>
      <Choicebox label="Plan" defaultValue={["pro"]} options={[
        { value: "free", label: "Free", description: "For side projects" },
        { value: "pro", label: "Pro", description: "$24 / month" },
        { value: "team", label: "Team", description: "$99 / month" },
      ]} />
      <Capacity value={7} max={10} label="Seats used" />
    </Stack>
  ) },
  { title: "Developer", padding: "md", render: () => (
    <Stack>
      <Snippet text="npm install design-system" />
      <CodeBlock filename="theme.ts" language="ts" code={"export const theme = {\n  base: \"zinc\",\n  radius: 8,\n};"} />
      <Collapse title="More"><Text size="sm">Tokens are applied as CSS variables.</Text></Collapse>
    </Stack>
  ) },
  { title: "Assign work", padding: "md", render: () => (
    <Stack>
      <Combobox label="Assignee" placeholder="Search people" options={[{ value: "ada", label: "Ada Lovelace" }, { value: "grace", label: "Grace Hopper" }, { value: "alan", label: "Alan Turing" }]} />
      <MultiSelect label="Labels" placeholder="Add labels" defaultValue={["bug"]} options={[{ value: "bug", label: "Bug" }, { value: "feat", label: "Feature" }, { value: "docs", label: "Docs" }]} />
      <NativeSelect aria-label="Priority"><option>Low</option><option>Medium</option><option>High</option></NativeSelect>
      <ToggleGroup aria-label="View" type="single" defaultValue="list" items={[{ value: "list", label: "List" }, { value: "board", label: "Board" }, { value: "cal", label: "Calendar" }]} />
    </Stack>
  ) },
  { title: "Entities", padding: "md", render: () => (
    <Stack>
      <Entity title="Acme Inc." subtitle="acme.com" action={<Badge tone="success">Active</Badge>} />
      <Entity title="Globex" subtitle="globex.io" action={<Badge tone="warning">Trial</Badge>} />
      <Description title="Billing email" hint="Receipts are sent here.">billing@acme.com</Description>
      <Stack direction="row" gap={2}><StatusDot tone="success" label="Up" /><Text size="sm">All systems operational</Text><LoadingDots /></Stack>
    </Stack>
  ) },
  { title: "File explorer", padding: "md", render: () => (
    <TreeView label="Files" defaultExpanded={["src"]} nodes={[
      { id: "src", label: "src", children: [
        { id: "components", label: "components", children: [{ id: "btn", label: "Button.tsx" }, { id: "card", label: "Card.tsx" }] },
        { id: "index", label: "index.ts" },
      ] },
      { id: "pkg", label: "package.json" },
    ]} />
  ) },
  { title: "Verify code", padding: "md", render: () => (
    <Stack>
      <InputOtp label="Verification code" length={6} />
      <Field label="Username" description="Public handle." error="Already taken.">{(c) => <input {...c} class="ds-input" />}</Field>
      <ErrorMessage>Something went wrong.</ErrorMessage>
    </Stack>
  ) },
  { title: "Feedback form", padding: "md", render: () => (
    <Stack>
      <Feedback label="How was your experience?" onSubmit={() => toast.success("Thanks!")} />
    </Stack>
  ) },
  { title: "Overlays II", padding: "md", render: () => (
    <Stack direction="row" gap={2} align="center" wrap>
      <Drawer trigger={<Button variant="secondary">Open drawer</Button>} title="Filters" description="Refine results.">
        <Text>Drawer content.</Text>
      </Drawer>
      <Popover trigger={<Button variant="secondary">Popover</Button>} title="Details"><Text size="sm">Popover content.</Text></Popover>
      <AlertDialog trigger={<Button variant="danger">Delete</Button>} title="Delete project?" description="This cannot be undone." />
    </Stack>
  ) },
  { title: "Long content", padding: "md", render: () => (
    <Stack>
      <ShowMore collapsedHeight={48}>
        <Text size="sm">Design tokens define color, type, spacing and radius. Components consume them through CSS variables, so every theme change on this page propagates instantly to each example in the preview. Pick a preset or tune values in the panel.</Text>
      </ShowMore>
      <Browser url="example.com"><Text size="sm">Browser frame content</Text></Browser>
    </Stack>
  ) },
  { title: "Device & book", padding: "md", render: () => (
    <Stack direction="row" gap={2} align="center" wrap>
      <Phone width={140}><Text size="sm">Hello</Text></Phone>
      <Book title="Design Systems" subtitle="Handbook" width={120} />
    </Stack>
  ) },
];

export const EXAMPLES: Example[] = [...BASE_EXAMPLES, ...AI_EXAMPLES];
