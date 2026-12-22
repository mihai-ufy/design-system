import { Button, Card, EmptyState } from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Empty state variants", category: "Data", description: "No data, no search results and first-run empty states.", height: 440 };

export default function Data04() {
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box", display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "var(--ds-space-4)", "align-content": "start" }}>
      <Card>
        <EmptyState icon={<Icon name="folder" size="xl" />} title="No projects yet" description="Create your first project to start collaborating with your team."
          action={<Button prefix={<Icon name="plus" size="sm" />}>New project</Button>} />
      </Card>
      <Card>
        <EmptyState icon={<Icon name="search" size="xl" />} title="No results found" description={'Nothing matched "quarterly". Try a different keyword or clear filters.'}
          action={<Button variant="secondary">Clear filters</Button>} />
      </Card>
      <Card>
        <EmptyState icon={<Icon name="message-square" size="xl" />} title="Inbox zero" description="You are all caught up. New messages will show up here." />
      </Card>
    </div>
  );
}
