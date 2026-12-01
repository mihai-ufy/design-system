import { PageShell } from "../../PageShell";
import { Card } from "../../../components/Card";
import { Button } from "../../../components/Button";
import { Badge } from "../../../components/Badge";
import "./Card.css";

export default function CardPage() {
  return (
    <PageShell title="Card" section="Components">
      <div class="crd">
        <p>A card is a bordered surface that groups related content. It has an optional title and accepts any children.</p>

        <h2>Import</h2>
        <pre><code>{`import { Card } from "./components/Card";`}</code></pre>

        <h2>Default</h2>
        <p>Without a title, the card is a plain container.</p>
        <div class="crd__demo"><Card>Your changes are saved automatically.</Card></div>
        <pre><code>{`<Card>Your changes are saved automatically.</Card>`}</code></pre>

        <h2>With title</h2>
        <p>The <code>title</code> prop renders an <code>h3</code> at the top of the card.</p>
        <div class="crd__demo">
          <Card title="Profile">Name, email and avatar for your account.</Card>
        </div>
        <pre><code>{`<Card title="Profile">Name, email and avatar for your account.</Card>`}</code></pre>

        <h2>Composed content</h2>
        <p>Children are free-form, so cards can hold other components. Layout inside the card is up to you.</p>
        <div class="crd__demo">
          <Card title="Plan">
            <p><Badge tone="success">Active</Badge></p>
            <Button variant="primary">Manage plan</Button>
          </Card>
          <Card title="Notifications">
            <p>Choose which emails you receive.</p>
          </Card>
        </div>
        <pre><code>{`<Card title="Plan">
  <Badge tone="success">Active</Badge>
  <Button variant="primary">Manage plan</Button>
</Card>`}</code></pre>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <tr><td><code>title</code></td><td><code>string</code></td><td>none</td><td>Optional heading rendered as an <code>h3</code>.</td></tr>
            <tr><td><code>children</code></td><td><code>JSX.Element</code></td><td>required</td><td>Card content.</td></tr>
          </tbody>
        </table>
        <p>The card has no variants or interactive states. It renders a <code>section</code> element with the class <code>ds-card</code>, using the surface, border and large radius tokens.</p>

        <h2>Usage</h2>
        <div class="crd__dd">
          <div>
            <h3>Do</h3>
            <ul>
              <li>Group content that belongs to one topic, such as a settings section or a dashboard tile.</li>
              <li>Keep titles short and descriptive.</li>
              <li>Use one card per topic and space cards with the spacing tokens.</li>
            </ul>
          </div>
          <div>
            <h3>Don't</h3>
            <ul>
              <li>Nest cards inside cards.</li>
              <li>Wrap an entire page in a single card.</li>
              <li>Use a card for tabular data or for overlay content such as dialogs.</li>
            </ul>
          </div>
        </div>

        <h2>Accessibility</h2>
        <ul>
          <li>The card renders a <code>section</code> element. It has no accessible name, so it is not announced as a landmark.</li>
          <li>The title is an <code>h3</code>. Place cards under an <code>h2</code> so the heading order stays correct.</li>
          <li>The card itself is not focusable or clickable. Put links and buttons inside it.</li>
        </ul>
      </div>
    </PageShell>
  );
}
