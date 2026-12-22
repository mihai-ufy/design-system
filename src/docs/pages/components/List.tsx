import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { List, ListItem, ListItemButton, ListItemIcon, ListItemAvatar, ListItemText, ListSubheader, ListDivider } from "../../../../packages/core/src/components/List";
import { Avatar } from "../../../../packages/core/src/components/Avatar";

const listProps: PropRow[] = [
  ["dense", "boolean", "false", "Tighter rows: smaller item padding and icon/avatar columns. Only boolean `true` counts."],
  ["disablePadding", "boolean", "false", "No vertical padding on the list itself. Only boolean `true` counts."],
  ["aria-label", "string", "-", "Accessible name of the list. A blank or non-string name draws no attribute."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "ul attributes", "-", "Forwarded to the root `<ul>`; `id`, `data-*` and event handlers included."],
];
const itemProps: PropRow[] = [
  ["dense", "boolean", "-", "Tighter row than the surrounding `List`. Only boolean `true` counts; otherwise the list's `dense` applies."],
  ["disableGutters", "boolean", "false", "No horizontal padding on this row. Only boolean `true` counts."],
  ["disabled", "boolean", "false", "Dims the row and marks it `aria-disabled` (ListItem) or disables the button (ListItemButton). Only boolean `true` counts."],
  ["secondaryAction", "JSX.Element", "-", "Trailing control drawn at the row's right edge. Blank content draws nothing."],
  ["selected", "boolean", "false", "ListItemButton only: marks the current destination with `aria-current` and the selected style."],
];
const textProps: PropRow[] = [
  ["primary", "JSX.Element", "-", "Main line. Without it, `children` become the primary line."],
  ["secondary", "JSX.Element", "-", "Supporting line under `primary`."],
  ["primaryNoWrap", "boolean", "false", "Ellipsize the primary line instead of wrapping. Only boolean `true` counts."],
];
const dividerProps: PropRow[] = [
  ["variant", '"full" | "middle" | "inset"', '"full"', "`full` spans the row, `middle` leaves the icon column clear, `inset` starts after it. Any other value reads as `\"full\"`."],
  ["sticky", "boolean", "false", "ListSubheader only: sticks to the top of a scrolling ancestor."],
];

const WifiIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><circle cx="12" cy="20" r="1" fill="currentColor" /></svg>
);

export default function ListPage() {
  return (
    <PageShell title="List" section="Components" description="A container of rows — icon, avatar and text slots, dividers and subheaders — MUI's List, in this system.">
      <Example code={`<List aria-label="Settings">
  <ListItem>
    <ListItemIcon><WifiIcon /></ListItemIcon>
    <ListItemText primary="Wi-Fi" secondary="Connected" />
  </ListItem>
</List>`}>
        <List aria-label="Settings">
          <ListItem>
            <ListItemIcon><WifiIcon /></ListItemIcon>
            <ListItemText primary="Wi-Fi" secondary="Connected to Home-5G" />
          </ListItem>
          <ListDivider />
          <ListItem>
            <ListItemAvatar><Avatar name="Ada Lovelace" /></ListItemAvatar>
            <ListItemText primary="Ada Lovelace" secondary="Online now" />
          </ListItem>
        </List>
      </Example>

      <Section title="Usage">
        <Example code={`import { List, ListItem, ListItemText } from "@neaguio/design-system";

<List dense aria-label="Inbox">
  <ListItem><ListItemText primary="Report" secondary="2 minutes ago" /></ListItem>
</List>`}>
          <List dense aria-label="Inbox">
            <ListSubheader>Today</ListSubheader>
            <ListItem><ListItemText primary="Quarterly report" secondary="2 minutes ago" /></ListItem>
            <ListItem><ListItemText primary="Design review" secondary="1 hour ago" /></ListItem>
          </List>
        </Example>
        <p>Rows are composition, not data: a row is a <code>ListItem</code> or a pressable <code>ListItemButton</code> holding <code>ListItemIcon</code>, <code>ListItemAvatar</code> and <code>ListItemText</code> slots. <code>dense</code> set on the list reaches every row; a row can tighten itself with its own <code>dense</code>. A list may nest inside a <code>ListItem</code> for grouped rows.</p>
      </Section>

      <Section title="Buttons, dividers and nesting">
        <Example code={`<List aria-label="Places">
  <ListItemButton selected><ListItemText primary="Home" /></ListItemButton>
  <ListDivider variant="middle" />
  <ListItemButton><ListItemText primary="Work" /></ListItemButton>
  <ListItem>
    <ListItemText primary="Trips" />
    <List dense>
      <ListItem><ListItemText primary="Lisbon" /></ListItem>
      <ListItem><ListItemText primary="Oslo" /></ListItem>
    </List>
  </ListItem>
</List>`}>
          <List aria-label="Places">
            <ListItemButton selected><ListItemText primary="Home" /></ListItemButton>
            <ListDivider variant="middle" />
            <ListItemButton><ListItemText primary="Work" /></ListItemButton>
            <ListItem>
              <ListItemText primary="Trips" />
              <List dense>
                <ListItem><ListItemText primary="Lisbon" /></ListItem>
                <ListItem><ListItemText primary="Oslo" /></ListItem>
              </List>
            </ListItem>
          </List>
        </Example>
        <p><code>ListItemButton</code> renders a real <code>&lt;button type="button"&gt;</code> inside an <code>&lt;li&gt;</code>; the selected row carries <code>aria-current</code>. Dividers are visual only.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Give a list an `aria-label` when it is not headed by visible text.", "Use `ListItemText` secondary lines for supporting detail; keep rows to one primary line.", "Nest a dense `List` inside a `ListItem` for grouped rows instead of indenting text by hand."]}
          dont={["Put a lone row on a page — that is Item's job.", "Use `ListItemButton` for navigation with a URL — use a link row instead.", "Style dividers per row; pick a `variant` once for the list."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The root is a <code>ul</code> of <code>li</code> rows, named with <code>aria-label</code> when given.</li>
          <li>Icon slots are decorative (<code>aria-hidden</code>); the text slots carry the accessible name.</li>
          <li>Pressable rows are native buttons, one tab stop each; disabled rows announce via <code>aria-disabled</code> or the disabled state.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={listProps} />
        <PropsTable rows={itemProps} />
        <PropsTable rows={textProps} />
        <PropsTable rows={dividerProps} />
      </Section>
    </PageShell>
  );
}
