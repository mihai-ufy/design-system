import { For, Show } from "solid-js";
import { useControllable } from "../useControllable";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { check, chevronDown } from "../../icons/glyphs";
import { Badge } from "../Badge";
import { useOverlayDir } from "../overlayDir";
import { createMenu, menuButtonProps, MenuContent, MenuGroup, MenuItem } from "../menuBase";
import "./ModelSelector.css";

export interface ModelOption {
  /** Value passed to onChange and matched against value / defaultValue. */
  id: string;
  /** Shown on the trigger and the item. */
  name: string;
  /** Group heading in the menu (groups in first-seen order); its first character fills the trigger's round badge. */
  provider: string;
  /** Second line of the item. */
  description?: string;
  /** Context window label at the item's end, e.g. "200K". */
  context?: string;
  /**
   * Efforts this model supports. ModelSelector doesn't read it: pass it to ReasoningEffortSelector's `efforts` (`[]`
   * for a model without reasoning control, which disables that menu).
   */
  efforts?: ReasoningEffort[];
  /** Shown dimmed, skipped by the arrow keys and can't be chosen. Default false. */
  disabled?: boolean;
  /** Text of a Badge after the name, e.g. "New". */
  badge?: string;
}

export type ReasoningEffort = "low" | "medium" | "high" | "max";

export interface ModelSelectorProps {
  /** Models to list, grouped by provider. */
  models: ModelOption[];
  /** Selected model id (controlled). An id that matches no model leaves the trigger reading "Select model". */
  value?: string;
  /** Initial model id when uncontrolled. Default: the first model's id at mount (even a disabled one). */
  defaultValue?: string;
  /** Called with the chosen id, also when it is already selected. */
  onChange?: (id: string) => void;
  /** Disables the trigger. Default false. */
  disabled?: boolean;
  /** Names the trigger, in place of its text, and the menu. Default "Select model". */
  "aria-label"?: string;
}

export interface ReasoningEffortSelectorProps {
  /** Selected effort (controlled). It stays on the trigger even when `efforts` doesn't include it (no item is checked). */
  value?: ReasoningEffort;
  /** Initial effort when uncontrolled. Default "medium". */
  defaultValue?: ReasoningEffort;
  /** Called with the chosen effort, also when it is already selected. */
  onChange?: (effort: ReasoningEffort) => void;
  /** The efforts offered, in this order, e.g. `model.efforts`; an empty array disables the trigger. Default all four. */
  efforts?: ReasoningEffort[];
  /** Disables the trigger. Default false. */
  disabled?: boolean;
  /** Names the trigger, in place of its text, and the menu. Default "Reasoning effort". */
  "aria-label"?: string;
}

const ALL_EFFORTS: ReasoningEffort[] = ["low", "medium", "high", "max"];
const EFFORT_HINT: Record<ReasoningEffort, string> = {
  low: "Fastest, minimal thinking",
  medium: "Balanced speed and depth",
  high: "Deeper reasoning",
  max: "Longest thinking, best quality",
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Groups models by provider, preserving first-seen order. */
function groupByProvider(models: ModelOption[]) {
  const map = new Map<string, ModelOption[]>();
  for (const m of models) map.set(m.provider, [...(map.get(m.provider) ?? []), m]);
  return [...map.entries()];
}

/**
 * Menu button for choosing a model (./menuBase): the trigger shows the selected model, the menu lists `menuitemradio`
 * items grouped by provider and opens below it (bottom-start, mirrored in RTL). Choosing one keeps the menu open.
 */
export function ModelSelector(props: ModelSelectorProps) {
  const [value, set] = useControllable<string | undefined>(() => props.value, props.defaultValue ?? props.models[0]?.id, (id) => props.onChange?.(id!));
  const current = () => props.models.find((m) => m.id === value());
  const dir = useOverlayDir();
  const m = createMenu({ placement: () => "bottom-start", dir });
  return (
    <>
      <button type="button" {...menuButtonProps(m, () => props.disabled)} {...m.dataset()} class="ds-model-selector__trigger" disabled={props.disabled} aria-label={props["aria-label"] ?? "Select model"}>
        <span class="ds-model-selector__provider-dot" aria-hidden="true">{current()?.provider[0]}</span>
        <span class="ds-model-selector__name">{current()?.name ?? "Select model"}</span>
        <Icon name="chevron-down" fallback={chevronDown} size="xs" class="ds-model-selector__chevron" />
      </button>
      <MenuContent menu={m} class="ds-model-selector__content" dir={dir()}>
        <For each={groupByProvider(props.models)}>{(g) => (
          <MenuGroup label={g[0]} labelClass="ds-model-selector__group">
            <For each={g[1]}>{(item) => (
              <MenuItem role="menuitemradio" class="ds-model-selector__item" checked={value() === item.id} disabled={item.disabled} onSelect={() => set(item.id)}>
                <span class="ds-model-selector__text">
                  <span class="ds-model-selector__title">
                    {item.name}
                    <Show when={item.badge}><Badge>{item.badge}</Badge></Show>
                  </span>
                  <Show when={item.description}><span class="ds-model-selector__desc">{item.description}</span></Show>
                </span>
                <Show when={item.context}><span class="ds-model-selector__meta">{item.context}</span></Show>
                <Show when={value() === item.id}><span class="ds-model-selector__check"><Icon name="check" fallback={check} size="xs" /></span></Show>
              </MenuItem>
            )}</For>
          </MenuGroup>
        )}</For>
      </MenuContent>
    </>
  );
}

/**
 * Menu button for choosing reasoning effort: "Effort" and the value on the trigger, a `menuitemradio` per effort with a
 * fixed hint in the menu. Choosing one keeps the menu open.
 */
export function ReasoningEffortSelector(props: ReasoningEffortSelectorProps) {
  const options = () => props.efforts ?? ALL_EFFORTS;
  const [value, setValue] = useControllable<ReasoningEffort>(() => props.value, props.defaultValue ?? "medium", (v) => props.onChange?.(v));
  const set = (v: string) => setValue(v as ReasoningEffort);
  const dir = useOverlayDir();
  const disabled = () => props.disabled || options().length === 0;
  const m = createMenu({ placement: () => "bottom-start", dir });
  return (
    <>
      <button type="button" {...menuButtonProps(m, disabled)} {...m.dataset()} class="ds-model-selector__trigger" disabled={disabled()}
        aria-label={props["aria-label"] ?? "Reasoning effort"}>
        <span class="ds-model-selector__label">Effort</span>
        <span class="ds-model-selector__name">{cap(value())}</span>
        <Icon name="chevron-down" fallback={chevronDown} size="xs" class="ds-model-selector__chevron" />
      </button>
      <MenuContent menu={m} class="ds-model-selector__content ds-model-selector__content--narrow" dir={dir()}>
        <div role="group">
          <For each={options()}>{(e) => (
            <MenuItem role="menuitemradio" class="ds-model-selector__item" checked={value() === e} onSelect={() => set(e)}>
              <span class="ds-model-selector__text">
                <span class="ds-model-selector__title">{cap(e)}</span>
                <span class="ds-model-selector__desc">{EFFORT_HINT[e]}</span>
              </span>
              <Show when={value() === e}><span class="ds-model-selector__check"><Icon name="check" fallback={check} size="xs" /></span></Show>
            </MenuItem>
          )}</For>
        </div>
      </MenuContent>
    </>
  );
}

/** Lays the two menus side by side in a wrapping row: a div with role="group" named "Model settings". */
export function ModelSelectorBar(props: { children: JSX.Element }) {
  return <div class="ds-model-selector__bar" role="group" aria-label="Model settings">{props.children}</div>;
}
