import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Attachment } from "../../../components/ai/Attachment";
import "./Attachment.css";

const img = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#8b5cf6"/><circle cx="40" cy="40" r="20" fill="#fff" opacity=".7"/></svg>');

const props = [
  ["name", "string", "-", "File name. Also the default aria-label."],
  ["mediaType", "string", "-", "Media type; image/* with a url shows a thumbnail, otherwise a file icon."],
  ["url", "string", "-", "Image source for the thumbnail."],
  ["description", "string", "-", "Secondary text such as file size."],
  ["variant", '"chip" | "card"', '"chip"', "Compact inline chip or larger tile."],
  ["onRemove", "() => void", "-", "When set, renders a remove button."],
  ["removeLabel", "string", '"Remove <name>"', "Accessible label of the remove button."],
  ["class", "string", "-", "Extra class names."],
];

export default function AttachmentPage() {
  const [files, setFiles] = createSignal(["report.pdf", "notes.txt", "data.csv"]);
  return (
    <PageShell title="Attachment" section="AI">
      <div class="att">
        <p>Attachment shows a file or image attached to a message, with an optional remove action.</p>

        <h2>Chips</h2>
        <div class="att__box">
          <Attachment name="report.pdf" mediaType="application/pdf" description="1.2 MB" />
          <Attachment name="photo.png" mediaType="image/png" url={img} />
        </div>

        <h2>Removable</h2>
        <div class="att__box">
          <For each={files()}>{(f) => <Attachment name={f} onRemove={() => setFiles((l) => l.filter((x) => x !== f))} />}</For>
        </div>

        <h2>Card</h2>
        <div class="att__box">
          <Attachment variant="card" name="photo.png" mediaType="image/png" url={img} description="80 KB" onRemove={() => {}} />
          <Attachment variant="card" name="spec.pdf" mediaType="application/pdf" description="2 MB" />
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do show attachments above the input or inside the sent message.</li>
          <li>Do provide a size or type as <code>description</code> for non-image files.</li>
          <li>Don't use it for links or citations; use Sources instead.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Rendered as <code>role="group"</code> labelled by the file name.</li>
          <li>Thumbnails are decorative (<code>alt=""</code>); the name carries the meaning.</li>
          <li>The remove button is a native button, focusable, and labelled "Remove &lt;name&gt;".</li>
        </ul>
      </div>
    </PageShell>
  );
}
