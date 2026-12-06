import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { Sources, SourcesTrigger, SourcesContent, Source, SourcesList } from "../src/components/ai/Sources";

const trigger = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-sources__trigger")!;
// [href, text, target, rel, has the book icon] per link; null while the list is closed.
const links = (c: HTMLElement) => c.querySelector(".ds-sources__list") && [...c.querySelectorAll<HTMLAnchorElement>(".ds-sources__list > li.ds-sources__item > a.ds-sources__link")]
  .map((a) => [a.getAttribute("href"), a.textContent, a.getAttribute("target"), a.getAttribute("rel"), !!a.querySelector(".ds-sources__icon")]);
const mdn = { href: "https://developer.mozilla.org/", title: "MDN" };
const solid = { href: "https://docs.solidjs.com/", title: "SolidJS" };

// No test renders Sources yet; the closest, tests/Reasoning.test.tsx (another disclosure panel), mounts only Reasoning.
describe("Sources", () => {
  it.each([
    { sources: [mdn], defaultOpen: undefined, label: "Used 1 source" },
    { sources: [mdn, solid], defaultOpen: true, label: "Used 2 sources" },
  ])("SourcesList: the trigger counts the links ($label), closed unless defaultOpen; a press toggles links that open in a new tab", async ({ sources, defaultOpen, label }) => {
    const { container, user, settle } = mount(() => <SourcesList sources={sources} defaultOpen={defaultOpen} />);
    expect(trigger(container).textContent).toBe(label);
    expect(trigger(container).querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    const shown = sources.map((s) => [s.href, s.title, "_blank", "noreferrer noopener", true]);
    for (const open of [!!defaultOpen, !defaultOpen, !!defaultOpen]) {
      expect(trigger(container).getAttribute("aria-expanded")).toBe(String(open));
      expect(links(container)).toEqual(open ? shown : null);
      await user.click(trigger(container));
      await settle();
    }
  });

  it("composed and controlled: a press only reports; custom trigger label, a title defaulting to the href, custom link content", async () => {
    const [open, setOpen] = createSignal(false);
    const onOpenChange = vi.fn();
    const { container, user, settle } = mount(() => (
      <Sources open={open()} onOpenChange={onOpenChange} class="x">
        <SourcesTrigger count={2}><b>2 pages</b></SourcesTrigger>
        <SourcesContent>
          <Source href={mdn.href} />
          <Source href={solid.href} title="ignored"><em>Solid docs</em></Source>
        </SourcesContent>
      </Sources>
    ));
    expect(container.firstElementChild!.getAttribute("class")).toBe("ds-sources x");
    // Children replace the label; the chevron stays.
    expect([trigger(container).textContent, !!trigger(container).querySelector(".ds-sources__chevron")]).toEqual(["2 pages", true]);
    await user.click(trigger(container));
    await settle();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
    expect([trigger(container).getAttribute("aria-expanded"), links(container)]).toEqual(["false", null]);
    setOpen(true);
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(links(container)).toEqual([
      [mdn.href, mdn.href, "_blank", "noreferrer noopener", true],
      [solid.href, "Solid docs", "_blank", "noreferrer noopener", false],
    ]);
    await user.click(trigger(container));
    await settle();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
  });
});
