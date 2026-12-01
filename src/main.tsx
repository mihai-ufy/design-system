import { render } from "solid-js/web";
import { createSignal } from "solid-js";
import { Badge, Button, Card, TextField } from "./index";

function App() {
  const [dark, setDark] = createSignal(false);
  const [email, setEmail] = createSignal("");
  const invalid = () => email() !== "" && !email().includes("@");
  const toggle = () => {
    setDark(!dark());
    document.documentElement.dataset.theme = dark() ? "dark" : "light";
  };
  return (
    <main style={{ "max-width": "640px", margin: "0 auto", padding: "24px", display: "grid", gap: "16px" }}>
      <h1>Design System</h1>
      <Button variant="secondary" onClick={toggle}>Toggle theme</Button>
      <Card title="Buttons">
        <div style={{ display: "flex", gap: "8px", "flex-wrap": "wrap" }}>
          <Button>Primary</Button><Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button><Button variant="danger">Danger</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Card>
      <Card title="Form">
        <TextField label="Email" hint="We never share it" value={email()} onInput={(e) => setEmail(e.currentTarget.value)}
          error={invalid() ? "Enter a valid email" : undefined} />
      </Card>
      <Card title="Badges">
        <Badge>Neutral</Badge> <Badge tone="info">Info</Badge> <Badge tone="success">Success</Badge> <Badge tone="danger">Danger</Badge>
      </Card>
    </main>
  );
}
render(() => <App />, document.getElementById("root")!);
