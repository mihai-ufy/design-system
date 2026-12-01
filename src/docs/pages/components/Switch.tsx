import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Switch } from "../../../components/Switch";

export default function SwitchPage() {
  const [on, setOn] = createSignal(false);
  return (
    <PageShell title="Switch" section="Components">
      <p><Switch label="Notifications" checked={on()} onChange={setOn} /></p>
      <p>State: {on() ? "on" : "off"}</p>
      <p><Switch label="Disabled" disabled /></p>
    </PageShell>
  );
}
