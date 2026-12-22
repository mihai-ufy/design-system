import { describe, it, expect, vi } from "vitest";
import { createSignal, type JSX } from "solid-js";
import { mount, settle, painted } from "./helpers";
import { ModelSelector, ReasoningEffortSelector, ModelSelectorBar } from "../packages/core/src/components/ai/ModelSelector";

// Zeta sits between the two Acme models: groups follow the provider's first appearance.
const models = [
  { id: "a", name: "Alpha", provider: "Acme", description: "First", context: "200K" },
  { id: "z", name: "Zeta", provider: "Zed", badge: "New" },
  { id: "b", name: "Beta", provider: "Acme" },
  { id: "c", name: "Gamma", provider: "Zed", disabled: true },
];
const menu = () => document.querySelector<HTMLElement>("[role=menu]");
const radios = () => [...document.querySelectorAll<HTMLElement>("[role=menuitemradio]")];
const titles = () => radios().map((r) => r.querySelector(".ds-model-selector__title")!.textContent);
const checked = () => radios().map((r) => r.getAttribute("aria-checked"));
const marked = () => radios().map((r) => r.querySelector(".ds-model-selector__check svg") !== null);
const trigger = (c: HTMLElement) => c.querySelector("button")!;
const shown = (c: HTMLElement) => [trigger(c).querySelector(".ds-model-selector__provider-dot")?.textContent ?? "", trigger(c).querySelector(".ds-model-selector__name")!.textContent];

describe("ModelSelector", () => {
  it("shows the first model; a click opens radio items grouped by provider, named by the trigger, the current one checked; choosing (again too) calls onChange and keeps the menu open, a disabled model can't be chosen, Escape closes and refocuses the trigger; works without onChange; controlled waits for the parent", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ModelSelector models={models} onChange={fn} />);
    const b = trigger(container);
    expect(b.className).toBe("ds-model-selector__trigger");
    expect(b.type).toBe("button");
    expect(shown(container)).toEqual(["A", "Alpha"]);
    expect(b.querySelector(".ds-model-selector__provider-dot")!.getAttribute("aria-hidden")).toBe("true");
    expect(b.getAttribute("aria-label")).toBe("Select model");
    expect(b.getAttribute("aria-haspopup")).toBe("true");
    expect(b.getAttribute("aria-expanded")).toBe("false");
    await user.click(b); await settle();
    const m = menu()!;
    expect(m.className).toBe("ds-model-selector__content");
    expect(m.getAttribute("aria-labelledby")).toBe(b.id);
    expect(b.getAttribute("aria-expanded")).toBe("true");
    const groups = [...m.querySelectorAll<HTMLElement>("[role=group]")];
    expect(groups.map((g) => document.getElementById(g.getAttribute("aria-labelledby")!)!.textContent)).toEqual(["Acme", "Zed"]);
    expect(groups.map((g) => g.querySelector(".ds-model-selector__group")!.textContent)).toEqual(["Acme", "Zed"]);
    expect(titles()).toEqual(["Alpha", "Beta", "ZetaNew", "Gamma"]);
    expect(radios()[2].querySelector(".ds-badge")!.textContent).toBe("New");
    expect(radios()[0].querySelector(".ds-model-selector__desc")!.textContent).toBe("First");
    expect(radios()[0].querySelector(".ds-model-selector__meta")!.textContent).toBe("200K");
    expect(radios()[1].querySelector(".ds-model-selector__desc, .ds-model-selector__meta, .ds-badge")).toBeNull();
    expect(checked()).toEqual(["true", "false", "false", "false"]);
    expect(marked()).toEqual([true, false, false, false]);
    expect(radios().map((r) => r.getAttribute("aria-disabled"))).toEqual([null, null, null, "true"]);
    await user.click(radios()[1]); await settle();
    expect(fn).toHaveBeenCalledExactlyOnceWith("b");
    expect(shown(container)).toEqual(["A", "Beta"]);
    expect(menu()).not.toBeNull();
    expect(checked()).toEqual(["false", "true", "false", "false"]);
    expect(marked()).toEqual([false, true, false, false]);
    await user.click(radios()[3]); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
    await user.click(radios()[1]); await settle();
    expect(fn.mock.calls).toEqual([["b"], ["b"]]);
    await user.keyboard("{Escape}"); await settle();
    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(b);

    const plain = mount(() => <ModelSelector models={models} defaultValue="z" />);
    expect(shown(plain.container)).toEqual(["Z", "Zeta"]);
    await user.click(trigger(plain.container)); await settle();
    await user.click(radios()[0]); await settle();
    expect(shown(plain.container)).toEqual(["A", "Alpha"]);
    // Close it before mounting more: a press on a container mounted after the menu's portal counts as inside it.
    await user.keyboard("{Escape}"); await settle();
    expect(shown(mount(() => <ModelSelector models={[]} />).container)).toEqual(["", "Select model"]);
    expect(shown(mount(() => <ModelSelector models={undefined as any} />).container)).toEqual(["", "Select model"]);
    expect(shown(mount(() => <ModelSelector models={models} value={42 as any} />).container)).toEqual(["A", "Alpha"]);
    expect(trigger(mount(() => <ModelSelector models={models} aria-label=" " />).container).getAttribute("aria-label")).toBe("Select model");
    // Degenerate entries drop (first usable wins, duplicates keep the first), blank parts draw nothing, only boolean true disables.
    const degenerate = mount(() => <ModelSelector models={[
      null, { id: "", name: "No id", provider: "P" }, { id: "x", name: " ", provider: "P" }, { id: "y", name: "No provider" },
      { id: "d", name: "Dup", provider: "P" }, { id: "d", name: "Dup again", provider: "Q" },
      { id: "e", name: "Edge", provider: "P", description: " ", context: " ", badge: " ", disabled: "yes" },
    ] as any} />);
    expect(shown(degenerate.container)).toEqual(["P", "Dup"]);
    await user.click(trigger(degenerate.container)); await settle();
    expect(titles()).toEqual(["Dup", "Edge"]);
    expect(checked()).toEqual(["true", "false"]);
    expect(radios()[1].querySelector(".ds-model-selector__desc, .ds-model-selector__meta, .ds-badge")).toBeNull();
    expect(radios().map((r) => r.getAttribute("aria-disabled"))).toEqual([null, null]);
    await user.click(radios()[1]); await settle();
    expect(shown(degenerate.container)).toEqual(["P", "Edge"]);
    await user.keyboard("{Escape}"); await settle();
    expect(shown(mount(() => <ModelSelector models={[models[3], models[0]]} />).container)).toEqual(["Z", "Gamma"]);

    const onChange = vi.fn();
    const [v, setV] = createSignal("a");
    const c = mount(() => <ModelSelector models={models} value={v()} onChange={onChange} aria-label="Model" />).container;
    expect(trigger(c).getAttribute("aria-label")).toBe("Model");
    await user.click(trigger(c)); await settle();
    await user.click(radios()[1]); await settle();
    expect(onChange).toHaveBeenCalledExactlyOnceWith("b");
    expect(shown(c)).toEqual(["A", "Alpha"]);
    expect(checked()).toEqual(["true", "false", "false", "false"]);
    setV("b"); await settle();
    expect(shown(c)).toEqual(["A", "Beta"]);
    expect(checked()).toEqual(["false", "true", "false", "false"]);
    setV("gone"); await settle();
    expect(shown(c)).toEqual(["", "Select model"]);
    expect(checked()).toEqual(["false", "false", "false", "false"]);
  });

  it.each<[string, () => JSX.Element, string, string]>([
    ["ModelSelector", () => <ModelSelector models={models} />, "Alpha", "ZetaNew"],
    ["ReasoningEffortSelector", () => <ReasoningEffortSelector />, "Low", "Max"],
  ])("%s: ArrowDown opens on the first item and focus stays there after the menu has painted; ArrowUp opens on the last enabled one; Enter chooses it", async (_, ui, first, last) => {
    const { container, user } = mount(ui);
    await user.tab();
    expect(document.activeElement).toBe(trigger(container));
    await user.keyboard("{ArrowDown}"); await settle();
    await vi.waitFor(() => expect(document.activeElement).toBe(radios()[0]));
    await painted();
    expect(document.activeElement).toBe(radios()[0]);
    expect(titles()[0]).toBe(first);
    await user.keyboard("{Escape}"); await settle();
    expect(document.activeElement).toBe(trigger(container));
    await user.keyboard("{ArrowUp}"); await settle();
    await vi.waitFor(() => expect(titles()[radios().indexOf(document.activeElement as HTMLElement)]).toBe(last));
    await user.keyboard("{Enter}"); await settle();
    expect(document.activeElement!.getAttribute("aria-checked")).toBe("true");
    expect(trigger(container).querySelector(".ds-model-selector__name")!.textContent).toBe(last.replace("New", ""));
  });

  it.each<[string, () => JSX.Element]>([
    ["ModelSelector disabled", () => <ModelSelector models={models} disabled />],
    ["ReasoningEffortSelector disabled", () => <ReasoningEffortSelector disabled />],
    ["ReasoningEffortSelector with no efforts", () => <ReasoningEffortSelector efforts={[]} />],
  ])("%s: the trigger is disabled and a click doesn't open it", async (_, ui) => {
    const { container, user } = mount(ui);
    expect(trigger(container).disabled).toBe(true);
    await user.click(trigger(container)); await settle();
    expect(menu()).toBeNull();
  });
});

describe("ReasoningEffortSelector", () => {
  it("defaults to medium; lists the four efforts with hints, named by the trigger; choosing calls onChange (works without it) and keeps the menu open; efforts limits and orders the items; a controlled value outside them stays on the trigger with none checked; ModelSelectorBar groups the menus", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ReasoningEffortSelector onChange={fn} />);
    const b = trigger(container);
    expect(b.textContent).toBe("EffortMedium");
    expect(b.getAttribute("aria-label")).toBe("Reasoning effort");
    await user.click(b); await settle();
    expect(menu()!.className).toBe("ds-model-selector__content ds-model-selector__content--narrow");
    expect(menu()!.getAttribute("aria-labelledby")).toBe(b.id);
    expect(titles()).toEqual(["Low", "Medium", "High", "Max"]);
    expect(radios().map((r) => r.querySelector(".ds-model-selector__desc")!.textContent)).toEqual([
      "Fastest, minimal thinking", "Balanced speed and depth", "Deeper reasoning", "Longest thinking, best quality",
    ]);
    expect(checked()).toEqual(["false", "true", "false", "false"]);
    await user.click(radios()[3]); await settle();
    expect(fn).toHaveBeenCalledExactlyOnceWith("max");
    expect(b.textContent).toBe("EffortMax");
    expect(checked()).toEqual(["false", "false", "false", "true"]);
    expect(menu()).not.toBeNull();
    // Close it before mounting more: a press on a container mounted after the menu's portal counts as inside it.
    await user.keyboard("{Escape}"); await settle();

    const plain = mount(() => <ReasoningEffortSelector defaultValue="high" efforts={["high", "low"]} aria-label="Thinking" />).container;
    expect(trigger(plain).getAttribute("aria-label")).toBe("Thinking");
    await user.click(trigger(plain)); await settle();
    expect(titles()).toEqual(["High", "Low"]);
    expect(checked()).toEqual(["true", "false"]);
    await user.click(radios()[1]); await settle();
    expect(trigger(plain).textContent).toBe("EffortLow");
    await user.keyboard("{Escape}"); await settle();

    const onChange = vi.fn();
    const c = mount(() => <ReasoningEffortSelector value="max" efforts={["low"]} onChange={onChange} />).container;
    expect(trigger(c).textContent).toBe("EffortMax");
    await user.click(trigger(c)); await settle();
    expect(checked()).toEqual(["false"]);
    await user.click(radios()[0]); await settle();
    expect(onChange).toHaveBeenCalledExactlyOnceWith("low");
    expect(trigger(c).textContent).toBe("EffortMax");
    await user.keyboard("{Escape}"); await settle();
    // Degenerate efforts drop (duplicates keep the first, unknown values read as no effort), an unknown value/default reads as medium.
    expect(trigger(mount(() => <ReasoningEffortSelector value={"turbo" as any} />).container).textContent).toBe("EffortMedium");
    expect(trigger(mount(() => <ReasoningEffortSelector value={"" as any} defaultValue={"ultra" as any} />).container).textContent).toBe("EffortMedium");
    expect(trigger(mount(() => <ReasoningEffortSelector aria-label=" " />).container).getAttribute("aria-label")).toBe("Reasoning effort");
    expect(trigger(mount(() => <ReasoningEffortSelector disabled={"yes" as any} />).container).disabled).toBe(false);
    const deduped = mount(() => <ReasoningEffortSelector efforts={["low", "low", "bogus", "high"] as any} />);
    await user.click(trigger(deduped.container)); await settle();
    expect(titles()).toEqual(["Low", "High"]);
    expect(checked()).toEqual(["false", "false"]);
    await user.keyboard("{Escape}"); await settle();
    const allFour = mount(() => <ReasoningEffortSelector efforts={"high" as any} />);
    await user.click(trigger(allFour.container)); await settle();
    expect(titles()).toEqual(["Low", "Medium", "High", "Max"]);
    await user.keyboard("{Escape}"); await settle();

    const bar = mount(() => <ModelSelectorBar><ModelSelector models={models} /><ReasoningEffortSelector /></ModelSelectorBar>).container.firstElementChild!;
    expect(bar.className).toBe("ds-model-selector__bar");
    expect(bar.getAttribute("role")).toBe("group");
    expect(bar.getAttribute("aria-label")).toBe("Model settings");
    expect([...bar.querySelectorAll("button")].map((x) => x.getAttribute("aria-label"))).toEqual(["Select model", "Reasoning effort"]);
  });
});
