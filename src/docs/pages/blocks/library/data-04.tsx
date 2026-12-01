import { Button, Card, EmptyState } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Empty state variants", category: "Data", description: "No data, no search results and first-run empty states.", height: 440 };

const svg = (d: string) => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d={d} /></svg>
);

export default function Data04() {
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box", display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "var(--ds-space-4)", "align-content": "start" }}>
      <Card>
        <EmptyState icon={svg("M3 7h5l2 2h11v10H3z")} title="No projects yet" description="Create your first project to start collaborating with your team."
          action={<Button>New project</Button>} />
      </Card>
      <Card>
        <EmptyState icon={svg("M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm10 17-5-5")} title="No results found" description={'Nothing matched "quarterly". Try a different keyword or clear filters.'}
          action={<Button variant="secondary">Clear filters</Button>} />
      </Card>
      <Card>
        <EmptyState icon={svg("M4 4h16v13H8l-4 4zM8 9h8M8 13h5")} title="Inbox zero" description="You are all caught up. New messages will show up here." />
      </Card>
    </div>
  );
}
