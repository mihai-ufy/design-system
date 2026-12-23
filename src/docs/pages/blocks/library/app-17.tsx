import { For, Show, createSignal } from "solid-js";
import {
  AlertDialog, Attachment, Badge, Bubble, BubbleContent, Button, Chart, Capacity, Card, Carousel, CarouselContent, CarouselItem, CarouselNext,
  CarouselPrevious, Chat, ChatInput, ChatMessage, CodeBlock, DataTable, Grid, GridItem, Menu, Modal, Note,
  NumberField, Pagination, Popover, ResizableHandle, ResizablePanel, ResizablePanelGroup, Separator, Sidebar,
  SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, Stack, StatusDot, Suggestion, Suggestions,
  Text, TextField, Toggle, Tooltip, type DataTableColumn,
} from "../../../../../packages/core/src/index";
import { Icon, type IconName } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "API console", category: "Application", description: "A developer console on a right-hand sidebar: quota chart, resizable request and response, vertical release carousel, endpoint table and assistant chat.", height: 3600 };

const NAV = [
  { label: "Console", items: [["Overview", "zap"], ["Requests", "mail"], ["Keys", "key-round"]] as [string, IconName][] },
  { label: "Workspace", items: [["Projects", "folder"], ["Billing", "credit-card"], ["Settings", "settings"]] as [string, IconName][] },
];
const TRAFFIC = [
  { day: "Mon", requests: 4200, errors: 38 }, { day: "Tue", requests: 5100, errors: 41 }, { day: "Wed", requests: 4800, errors: 52 },
  { day: "Thu", requests: 6400, errors: 44 }, { day: "Fri", requests: 7200, errors: 61 }, { day: "Sat", requests: 8100, errors: 57 },
];
const RELEASES = [
  { version: "v2.4.0", title: "Retry budgets", detail: "Per-key retry budgets with a clear error when one runs out." },
  { version: "v2.3.0", title: "Webhooks", detail: "Signed delivery events, with a replay button in the console." },
  { version: "v2.2.0", title: "Bulk export", detail: "Request logs export as CSV or JSON, one page at a time." },
];
interface Endpoint { id: string; path: string; method: string; calls: number; status: number }
const ENDPOINTS: Endpoint[] = [
  { id: "ep-1", path: "/v1/projects", method: "GET", calls: 18420, status: 200 },
  { id: "ep-2", path: "/v1/projects", method: "POST", calls: 9320, status: 201 },
  { id: "ep-3", path: "/v1/invoices", method: "GET", calls: 12110, status: 200 },
  { id: "ep-4", path: "/v1/webhooks", method: "POST", calls: 6405, status: 202 },
  { id: "ep-5", path: "/v1/users", method: "GET", calls: 15880, status: 200 },
  { id: "ep-6", path: "/v1/users", method: "DELETE", calls: 210, status: 204 },
];
const endpointColumns: DataTableColumn<Endpoint>[] = [
  { id: "path", header: "Path", sortable: true, wrap: true },
  { id: "method", header: "Method", sortable: true, cell: (r) => <Badge size="sm" mono>{r.method}</Badge> },
  { id: "calls", header: "Calls", sortable: true, align: "end", accessor: (r) => r.calls, cell: (r) => `${r.calls.toLocaleString()}` },
  { id: "status", header: "Status", sortable: true, align: "center", cell: (r) => <Badge size="sm" tone={r.status < 300 ? "success" : "warning"}>{r.status}</Badge> },
];
const REQUEST_CODE = `import { createClient } from "@acme/sdk";

const client = createClient({
  baseUrl: "https://api.acme.dev",
  apiKey: process.env.ACME_API_KEY,
});

const projects = await client.projects.list({
  status: "active",
  limit: 20,
});

console.log(projects.data.length);`;
const RESPONSE_CODE = `{
  "data": [
    { "id": "proj_8f2a", "name": "Atlas", "status": "active" },
    { "id": "proj_41b9", "name": "Harbour", "status": "active" }
  ],
  "meta": { "count": 2, "limit": 20 }
}`;

export default function App17() {
  const [section, setSection] = createSignal("Overview");
  const [notice, setNotice] = createSignal("Deployment finished. All six regions report the new build.");
  const [noticeVisible, setNoticeVisible] = createSignal(true);
  const [quota, setQuota] = createSignal(3800);
  const [baseUrl, setBaseUrl] = createSignal("api");
  const [page, setPage] = createSignal(2);
  const [keyModalOpen, setKeyModalOpen] = createSignal(false);
  const [fileName, setFileName] = createSignal("openapi.json");
  const [retries, setRetries] = createSignal(true);
  const [cache, setCache] = createSignal(false);
  const [webhooks, setWebhooks] = createSignal(true);

  return (
    <SidebarProvider shortcut={false} style={{ height: "100%" }}>
      <Sidebar side="right" collapsible="none" aria-label="Console navigation">
        <SidebarHeader>
          <Text weight="semibold">Acme API</Text>
          <Text size="xs" color="muted">Production workspace</Text>
        </SidebarHeader>
        <SidebarContent>
          <For each={NAV}>{(g) => (
            <SidebarGroup>
              <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
              <SidebarMenu>
                <For each={g.items}>{([label, icon]) => (
                  <SidebarMenuItem>
                    <SidebarMenuButton icon={<Icon name={icon} size="sm" />} isActive={section() === label} onClick={() => { setSection(label); setNotice(`${label} selected.`); }}>{label}</SidebarMenuButton>
                  </SidebarMenuItem>
                )}</For>
              </SidebarMenu>
            </SidebarGroup>
          )}</For>
        </SidebarContent>
        <SidebarFooter>
          <Separator decorative={false} aria-label="Workspace footer" />
          <Text size="xs" color="muted" mono>v2.4.0</Text>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div style={{ display: "flex", "align-items": "center", "flex-wrap": "wrap", gap: "var(--ds-space-3)", padding: "var(--ds-space-3) var(--ds-space-4)", "border-bottom": "1px solid var(--ds-border)" }}>
          <SidebarTrigger />
          <Text as="h1" size="xl" weight="semibold">API console</Text>
          <span style={{ "margin-inline-start": "auto", display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "var(--ds-space-3)" }}>
            <StatusDot tone="danger" label="2 errors today" />
            <StatusDot tone="info" label="Quota resets at midnight" />
            <StatusDot tone="neutral" label="Cache idle" />
            <Menu aria-label="Account actions" triggerVariant="primary" triggerSize="sm" triggerShape="circle" trigger={<Icon name="ellipsis" size="sm" />} items={[
              { type: "group", label: "Account", items: [
                { label: "Profile", onSelect: () => setNotice("Profile opened.") },
                { label: "Billing", onSelect: () => setNotice("Billing opened.") },
              ] },
              { type: "separator" },
              { label: "Sign out", onSelect: () => setNotice("Signed out of the demo console.") },
            ]} />
            <Popover arrow title="Endpoint details" trigger="Details">
              <Text size="sm">Base URL, keys and rate limits for this workspace. Changes apply to new requests only.</Text>
            </Popover>
            <Tooltip content="Every number on this page refreshes on demand." inverted toggle>
              <Button aria-label="About this console" shape="circle" size="sm" variant="secondary"><Icon name="info" size="sm" /></Button>
            </Tooltip>
          </span>
        </div>

        <Stack gap={4} style={{ padding: "var(--ds-space-4)", "min-width": 0 }}>
          <Show when={noticeVisible()}>
            <Note tone="success" title="Deployment finished" icon={<Icon name="check" size="sm" />} onClose={() => setNoticeVisible(false)}>{notice()}</Note>
          </Show>
          <Text color="warning" size="sm">Two requests failed with a bad signature. Check the key in the header below.</Text>
          <Text color="success" size="sm">All other regions are healthy.</Text>

          <Grid columns={12} spacing={3} justify="between" align="center">
            <GridItem xs={12} sm={6}>
              <Stack gap={2}>
                <Text weight="semibold">Daily quota</Text>
                <Capacity value={quota()} max={5000} segments={20} label="Daily quota used" />
                <Text size="sm" color="muted">{quota().toLocaleString()} of 5,000 requests used.</Text>
                <NumberField label="Daily quota" prefix={<span>q</span>} suffix={<span>req / day</span>} value={quota()} min={100} max={10000} step={100} onChange={setQuota} />
              </Stack>
            </GridItem>
            <GridItem xs={12} sm={6}>
              <Card title="Requests this week">
                <Chart type="area" xKey="day" formatValue={(v) => `${v.toLocaleString()} req`} grid={false} legend={false} tooltip={false} height={200} aria-label="Requests and errors this week" data={TRAFFIC} series={[{ key: "requests", label: "Requests" }, { key: "errors", label: "Errors" }]} />
              </Card>
            </GridItem>
          </Grid>

          <Stack gap={3}>
            <Text weight="semibold">Request settings</Text>
            <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "end", gap: "var(--ds-space-3)" }}>
              <TextField label="Base URL" prefix={<span>https://</span>} suffix={<span>.acme.dev</span>} value={baseUrl()} onChange={(e) => setBaseUrl(e.currentTarget.value)} style={{ "flex": "1 1 260px", "min-width": 0 }} />
              <Toggle variant="outline" size="sm" pressed={retries()} onChange={setRetries}>Retries</Toggle>
              <Toggle variant="outline" size="lg" pressed={cache()} onChange={setCache}>Cache</Toggle>
              <Toggle variant="outline" size="sm" pressed={webhooks()} onChange={setWebhooks}>Webhooks</Toggle>
            </div>
            <Text size="sm" color="muted">Retries {retries() ? "on" : "off"}, cache {cache() ? "on" : "off"}, webhooks {webhooks() ? "on" : "off"}.</Text>
          </Stack>

          <ResizablePanelGroup direction="vertical" style={{ height: "420px", "min-height": 0 }}>
            <ResizablePanel defaultSize={55} minSize={30} maxSize={80} style={{ "min-height": 0, overflow: "auto" }}>
              <Stack gap={2} style={{ padding: "var(--ds-space-3)" }}>
                <Text weight="semibold">Request</Text>
                <CodeBlock filename="quickstart.ts" lineNumbers maxHeight={240} code={REQUEST_CODE} />
              </Stack>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={45} minSize={20} maxSize={70} style={{ "min-height": 0, overflow: "auto" }}>
              <Stack gap={2} style={{ padding: "var(--ds-space-3)" }}>
                <Text weight="semibold">Response</Text>
                <CodeBlock language="json" code={RESPONSE_CODE} />
              </Stack>
            </ResizablePanel>
          </ResizablePanelGroup>

          <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "var(--ds-space-4)", "align-items": "start" }}>
            <Stack gap={3}>
              <Card title="Releases">
                <Carousel orientation="vertical">
                  <CarouselContent style={{ height: "190px" }}>
                    <For each={RELEASES}>{(r) => (
                      <CarouselItem>
                        <Stack gap={1} style={{ padding: "var(--ds-space-4)" }}>
                          <Badge size="sm" mono>{r.version}</Badge>
                          <Text weight="semibold">{r.title}</Text>
                          <Text size="sm" color="muted">{r.detail}</Text>
                        </Stack>
                      </CarouselItem>
                    )}</For>
                  </CarouselContent>
                  <CarouselPrevious />
                  <CarouselNext />
                </Carousel>
                <Pagination total={9} page={page()} siblings={1} showLabels onChange={setPage} />
              </Card>
              <Card variant="flat" title="Assistant">
                <Chat height="240px" label="API assistant" footer={<ChatInput label="Ask the assistant" placeholder="Ask about an endpoint..." onSend={(text) => setNotice(`Asked: ${text}`)} />}>
                  <ChatMessage role="user" name="Maya" meta={<Text size="xs" color="muted">09:12</Text>}>Why did the webhook return 202?</ChatMessage>
                  <ChatMessage role="assistant" name="Assistant" meta={<Text size="xs" color="muted">09:12</Text>}>202 means accepted for delivery. The request is queued and signed before it is sent.</ChatMessage>
                  <ChatMessage role="system">The assistant stopped after two tool calls.</ChatMessage>
                </Chat>
                <Suggestions label="Suggested prompts">
                  <Suggestion suggestion="Retry budget" variant="primary" size="md" onSuggestionClick={(s) => setNotice(`Suggested: ${s}`)} />
                  <Suggestion suggestion="Rate limits" variant="ghost" size="md" onSuggestionClick={(s) => setNotice(`Suggested: ${s}`)} />
                  <Suggestion suggestion="Webhooks" onSuggestionClick={(s) => setNotice(`Suggested: ${s}`)} />
                </Suggestions>
              </Card>
            </Stack>
            <Stack gap={3}>
              <Card variant="muted" title="Files">
                <Stack gap={2}>
                  <Attachment name={fileName()} mediaType="application/json" description="OpenAPI description, 84 KB" variant="chip" onRemove={() => setFileName("")} removeLabel="Remove OpenAPI description" />
                  <Show when={fileName()} fallback={<Text size="sm" color="muted">No description attached.</Text>}>
                    <Text size="sm" color="muted">Attached as a chip. Card attachments live in the photo journal.</Text>
                  </Show>
                  <Separator />
                  <Text size="sm" lines={2} mono>{"GET /v1/projects?status=active&limit=20"}</Text>
                  <Bubble align="start"><BubbleContent href="#/blocks">Open the OpenAPI description</BubbleContent></Bubble>
                </Stack>
              </Card>
              <Card title="Endpoints">
                <DataTable columns={endpointColumns} data={ENDPOINTS} getRowId={(r) => r.id} selectable defaultSelected={["ep-1"]} filterable filterColumn="path" filterPlaceholder="Filter by path..." pageSizeOptions={[3, 6]} defaultSort={{ id: "calls", direction: "desc" }} aria-label="Endpoints" onSelectionChange={(ids) => setNotice(`${ids.length} endpoints selected.`)} />
              </Card>
              <Stack gap={2}>
                <Button shape="square" onClick={() => setKeyModalOpen(true)}>New key</Button>
                <AlertDialog variant="default" title="Reset the production key?" description="Existing applications keep working for one hour, then need the new key." actionLabel="Reset key" cancelLabel="Keep current key" onAction={() => setNotice("Production key reset. Old key expires in one hour.")} trigger={<Button variant="secondary">Reset production key</Button>} />
              </Stack>
            </Stack>
          </div>
        </Stack>
      </SidebarInset>
      <Modal size="md" showClose={false} open={keyModalOpen()} onOpenChange={setKeyModalOpen} title="New key" description="Pick a name. The secret is shown once, after you create it."
        actions={<>
          <Button variant="secondary" onClick={() => setKeyModalOpen(false)}>Cancel</Button>
          <Button onClick={() => { setKeyModalOpen(false); setNotice("Key created. Copy it now; it will not be shown again."); }}>Create key</Button>
        </>}
      >
        <TextField label="Key name" value="Production" onChange={() => undefined} />
      </Modal>
    </SidebarProvider>
  );
}
