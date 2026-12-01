import { createSignal } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, Section } from "../../kit";
import { Button } from "../../../components/Button";
import { NAV } from "../../nav";
import { generateLlmsTxt } from "../../llms";
import registry from "../../../../cli/registry.json";
import "./LlmsTxt.css";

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
    <PageShell
      title="llms.txt"
      section="Getting started"
      description="A plain-text summary of this design system for LLMs and coding agents, generated from the docs navigation and the component registry."
    >
      <Section
        title="Where it comes from"
        description={<>Generated from <code>src/docs/nav.ts</code> and <code>cli/registry.json</code>, so it always matches the pages and components.</>}
      >
        <p>
          It is published at <a href="./llms.txt"><code>/llms.txt</code></a> on the deployed site and served by the dev server. Components with
          status <code>planned</code> are listed in the nav but left out of the reference.
        </p>
      </Section>

      <Section title="Contents">
        <div class="llms__actions">
          <Button variant="secondary" size="sm" onClick={copy}>{copied() ? "Copied" : "Copy"}</Button>
          <Button variant="secondary" size="sm" onClick={download}>Download</Button>
        </div>
        <Code class="llms__code" lang="text" code={text} />
      </Section>
    </PageShell>
  );
}
