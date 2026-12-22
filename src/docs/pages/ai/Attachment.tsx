import { createSignal, For, Show } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Attachment } from "../../../../packages/core/src/components/ai/Attachment";
import { Button } from "../../../../packages/core/src/components/Button";

const img = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#8b5cf6"/><circle cx="40" cy="40" r="20" fill="#fff" opacity=".7"/></svg>');

const props: PropRow[] = [
  ["name", "string", "-", "Required. File name, on one line with an ellipsis. Also the default aria-label and part of the default remove label. A blank name draws nothing."],
  ["mediaType", "string", "-", "Media type; image/* with a url shows a thumbnail (case-insensitive), anything else a file icon."],
  ["url", "string", "-", "Image source for the thumbnail, used only with an image/* mediaType. Not a link. A blank, scriptable or non-image data: url shows the file icon; a thumbnail that fails to load does too."],
  ["description", "string", "-", "Secondary text under the name, such as the file size."],
  ["variant", '"chip" | "card"', '"chip"', "Compact inline chip, or a 120px tile with a larger preview and the remove button in its corner. An unknown variant reads as chip."],
  ["onRemove", "() => void", "-", "When set to a function, renders a remove button that calls it."],
  ["removeLabel", "string", '"Remove <name>"', "Accessible label of the remove button. A blank one reads as the default."],
  ["children", "JSX.Element", "-", "Extra content after the name and description, before the remove button."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "div attributes", "-", "Forwarded to the root: id, data-*, event handlers (onClick is not in the type); role and aria-label replace the defaults."],
];

export default function AttachmentPage() {
  const initial = ["report.pdf", "notes.txt", "data.csv"];
  const [files, setFiles] = createSignal(initial);
  return (
    <PageShell title="Attachment" section="AI Elements" description="Shows a file or image attached to a message, with an optional remove action.">
      <Example code={`<Attachment name="report.pdf" mediaType="application/pdf" description="1.2 MB" />
<Attachment name="photo.png" mediaType="image/png" url={url} />`}>
        <Attachment name="report.pdf" mediaType="application/pdf" description="1.2 MB" />
        <Attachment name="photo.png" mediaType="image/png" url={img} />
      </Example>

      <Section title="Usage">
        <Code code={`import { Attachment } from "@neaguio/design-system";

<Attachment name="report.pdf" mediaType="application/pdf" />`} />
      </Section>

      <Section title="Removable" description={<>Pass <code>onRemove</code> to show a remove button.</>}>
        <Example code={`<For each={files()}>{(f) => (
  <Attachment name={f} onRemove={() => setFiles((l) => l.filter((x) => x !== f))} />
)}</For>
<Show when={files().length === 0}>
  <Button size="sm" variant="secondary" onClick={() => setFiles(initial)}>Reset</Button>
</Show>`}>
          <For each={files()}>{(f) => <Attachment name={f} onRemove={() => setFiles((l) => l.filter((x) => x !== f))} />}</For>
          <Show when={files().length === 0}>
            <Button size="sm" variant="secondary" onClick={() => setFiles(initial)}>Reset</Button>
          </Show>
        </Example>
      </Section>

      <Section title="Card" description="A larger tile for galleries and sent messages.">
        <Example code={`<Attachment
  variant="card"
  name="photo.png"
  mediaType="image/png"
  url={url}
  description="80 KB"
  onRemove={remove}
/>
<Attachment variant="card" name="spec.pdf" mediaType="application/pdf" description="2 MB" />`}>
          <Attachment variant="card" name="photo.png" mediaType="image/png" url={img} description="80 KB" onRemove={() => {}} />
          <Attachment variant="card" name="spec.pdf" mediaType="application/pdf" description="2 MB" />
        </Example>
      </Section>

      <Section title="Narrow hosts" description="A long unbreakable name ellipsizes inside the chip and the card stays 120px wide (or narrower), so a 200px host keeps the preview and the remove button inside.">
        <Example code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <Attachment name="averylongunbreakablefilename-that-must-fit.pdf" description="1.2 MB" onRemove={() => {}} />
  <Attachment variant="card" name="averylongunbreakablefilename-that-must-fit.png" mediaType="image/png" url={url} description="80 KB" onRemove={() => {}} />
</div>`}>
          <div style={{ width: "200px", "max-width": "100%", display: "flex", "flex-direction": "column", gap: "8px" }}>
            <Attachment name="averylongunbreakablefilename-that-must-fit.pdf" description="1.2 MB" onRemove={() => {}} />
            <Attachment variant="card" name="averylongunbreakablefilename-that-must-fit.png" mediaType="image/png" url={img} description="80 KB" onRemove={() => {}} />
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Show attachments above the input or inside the sent message.", <>Provide a size or type as <code>description</code> for non-image files.</>]}
          dont={["Use it for links or citations; use Sources instead."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Rendered as <code>role="group"</code> labelled by the file name; pass <code>role</code> or <code>aria-label</code> to change either.</li>
          <li>The thumbnail or file icon is decorative (<code>aria-hidden</code>, <code>alt=""</code>); the name carries the meaning.</li>
          <li>The remove button is a native button, focusable, and labelled "Remove &lt;name&gt;" unless <code>removeLabel</code> is set. Removing the attachment unmounts the button, so move focus yourself (to the next attachment or the input).</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
