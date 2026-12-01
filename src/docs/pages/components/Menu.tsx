import { PageShell } from "../../PageShell";
import "./Menu.css";

export default function MenuPage() {
  return (
    <PageShell title="Menu" section="Components">
      <div class="mnu">
        <p class="mnu__notice">Planned, not yet implemented. Nothing on this page can be imported today. The API below is a proposal and the examples are static mockups.</p>

        <p>A menu is a dropdown list of actions anchored to a trigger, such as a row's "more" button or an account button. Choosing an item runs the action and closes the menu.</p>

        <h2>Anatomy</h2>
        <div class="mnu__demo">
          <div>
            <button class="mnu__trigger" aria-hidden="true">Actions</button>
            <div class="mnu__list">
              <div class="mnu__label">Project</div>
              <div class="mnu__item mnu__item--active">Rename</div>
              <div class="mnu__item">Duplicate</div>
              <div class="mnu__item mnu__item--disabled">Move (unavailable)</div>
              <div class="mnu__sep" />
              <div class="mnu__item mnu__item--danger">Delete</div>
            </div>
          </div>
        </div>
        <ol>
          <li>Trigger: a Button that opens the menu.</li>
          <li>List: a floating surface (<code>--ds-surface</code>, <code>--ds-radius-lg</code>).</li>
          <li>Item: a single action; the highlighted item uses <code>--ds-primary-soft</code>.</li>
          <li>Group label and separator: optional, to organise longer lists.</li>
        </ol>

        <h2>Proposed usage</h2>
        <pre><code>{`<Menu>
  <Menu.Trigger as={Button}>Actions</Menu.Trigger>
  <Menu.Content>
    <Menu.Item onSelect={rename}>Rename</Menu.Item>
    <Menu.Item onSelect={duplicate}>Duplicate</Menu.Item>
    <Menu.Item disabled>Move</Menu.Item>
    <Menu.Separator />
    <Menu.Item tone="danger" onSelect={remove}>Delete</Menu.Item>
  </Menu.Content>
</Menu>`}</code></pre>

        <h2>Proposed props</h2>
        <table>
          <thead><tr><th>Part</th><th>Prop</th><th>Type</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td>Menu</td><td><code>open</code> / <code>onOpenChange</code></td><td><code>boolean</code> / <code>(open) =&gt; void</code></td><td>Optional controlled state.</td></tr>
            <tr><td>Menu</td><td><code>placement</code></td><td><code>"bottom-start" | "bottom-end" | "top-start" | "top-end"</code></td><td>Where the list opens relative to the trigger.</td></tr>
            <tr><td>Menu.Item</td><td><code>onSelect</code></td><td><code>() =&gt; void</code></td><td>Called when the item is chosen; the menu then closes.</td></tr>
            <tr><td>Menu.Item</td><td><code>disabled</code></td><td><code>boolean</code></td><td>Item is skipped by keyboard and cannot be chosen.</td></tr>
            <tr><td>Menu.Item</td><td><code>tone</code></td><td><code>"default" | "danger"</code></td><td>Marks destructive actions.</td></tr>
            <tr><td>Menu.Group</td><td><code>label</code></td><td><code>string</code></td><td>Heading for a set of related items.</td></tr>
          </tbody>
        </table>

        <h2>States</h2>
        <div class="mnu__demo">
          <div class="mnu__list">
            <div class="mnu__item">Default</div>
            <div class="mnu__item mnu__item--active">Highlighted (hover or keyboard)</div>
            <div class="mnu__item mnu__item--disabled">Disabled</div>
            <div class="mnu__item mnu__item--danger">Danger</div>
          </div>
        </div>

        <h2>Guidance</h2>
        <h3>Do</h3>
        <ul>
          <li>Use for secondary actions that would clutter the UI if shown inline.</li>
          <li>Start labels with a verb and keep them short.</li>
          <li>Put destructive actions last, after a separator.</li>
        </ul>
        <h3>Don't</h3>
        <ul>
          <li>Hide the single primary action in a menu; use a Button.</li>
          <li>Use a menu to choose a form value; use Select.</li>
          <li>Nest submenus more than one level deep.</li>
        </ul>

        <h2>Accessibility expectations</h2>
        <ul>
          <li>The trigger has <code>aria-haspopup="menu"</code>, <code>aria-expanded</code> and <code>aria-controls</code>. Icon-only triggers need an <code>aria-label</code>.</li>
          <li>The list uses <code>role="menu"</code> and items use <code>role="menuitem"</code>.</li>
          <li>Enter, Space or ArrowDown on the trigger opens the menu and moves focus to the first item.</li>
          <li>Arrow keys move between items, Home and End jump to the ends, and typing a letter jumps to a matching item.</li>
          <li>Escape closes the menu and returns focus to the trigger. Tab closes it too.</li>
          <li>Disabled items stay visible, use <code>aria-disabled</code>, and are skipped by arrow keys.</li>
          <li>Highlight states must keep sufficient contrast and not rely on colour alone for danger items.</li>
        </ul>
      </div>
    </PageShell>
  );
}
