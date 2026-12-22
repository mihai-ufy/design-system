import { Card } from "../../../../../packages/core/src/index";
import { InlineCitation, InlineCitationCard, InlineCitationText } from "../../../../../packages/core/src/components/ai/InlineCitation";
import { Sources, SourcesContent, SourcesTrigger, Source } from "../../../../../packages/core/src/components/ai/Sources";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Sources and citations answer", category: "AI", description: "Answer card with inline citation badges and a collapsible source list.", height: 480 };

const web = { title: "Web Vitals overview", url: "https://web.dev/articles/vitals", description: "Essential metrics for a healthy site.", meta: "web.dev" };
const mdn = { title: "Largest Contentful Paint", url: "https://developer.mozilla.org/docs/Web/API/LargestContentfulPaint", description: "Reports render time of the largest element.", meta: "MDN" };
const chrome = { title: "Optimize INP", url: "https://developer.chrome.com/docs/performance/inp", description: "Responsiveness to user interaction.", meta: "Chrome for Developers" };

export default function Ai06() {
  return (
    <div style={{ display: "grid", "place-items": "center", "min-height": "100%", padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "box-sizing": "border-box" }}>
      <Card title="What are Core Web Vitals?" style={{ width: "100%", "max-width": "640px" }}>
        <div style={{ display: "grid", gap: "var(--ds-space-4)", color: "var(--ds-text)", "line-height": 1.6 }}>
          <p style={{ margin: 0 }}>
            <InlineCitation><InlineCitationText>Core Web Vitals are three metrics that measure loading, interactivity and visual stability.</InlineCitationText><InlineCitationCard sources={[web]} /></InlineCitation>{" "}
            <InlineCitation><InlineCitationText>Loading is tracked with Largest Contentful Paint, which should happen within 2.5 seconds.</InlineCitationText><InlineCitationCard sources={[mdn, web]} /></InlineCitation>{" "}
            <InlineCitation><InlineCitationText>Interaction to Next Paint replaced First Input Delay as the responsiveness metric.</InlineCitationText><InlineCitationCard sources={[chrome]} /></InlineCitation>
          </p>
          <Sources>
            <SourcesTrigger count={3} />
            <SourcesContent>
              <Source href={web.url} title={web.title} />
              <Source href={mdn.url} title={mdn.title} />
              <Source href={chrome.url} title={chrome.title} />
            </SourcesContent>
          </Sources>
        </div>
      </Card>
    </div>
  );
}
