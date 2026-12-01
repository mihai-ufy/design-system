import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { NAV } from "../../nav";
import { generateLlmsTxt } from "../../llms";
import registry from "../../../../cli/registry.json";

const text = generateLlmsTxt(NAV, registry.components);

export default function LlmsTxtPage() {
  const [copied, setCopied] = createSignal(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "llms.txt";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <PageShell title="llms.txt" section="Getting started">
      <p>
        <code>llms.txt</code> is a plain-text summary of this design system for LLMs and coding agents. It is generated from the docs navigation
        (<code>src/docs/nav.ts</code>) and the component registry (<code>cli/registry.json</code>), so it always matches the pages and components.
      </p>
      <p>
        It is published at <a href="./llms.txt"><code>/llms.txt</code></a> on the deployed site and served by the dev server. Components with
        status <code>planned</code> are listed in the nav but left out of the reference.
      </p>
      <p style={{ display: "flex", gap: "var(--ds-space-2)" }}>
        <button type="button" onClick={copy}>{copied() ? "Copied" : "Copy"}</button>
        <button type="button" onClick={download}>Download</button>
      </p>
      <pre style={{ background: "var(--ds-surface)", border: "1px solid var(--ds-border)", "border-radius": "var(--ds-radius-md)", padding: "var(--ds-space-4)", overflow: "auto", "max-height": "32rem", "font-size": "var(--ds-text-sm)" }}>
        <code>{text}</code>
      </pre>
    </PageShell>
  );
}
