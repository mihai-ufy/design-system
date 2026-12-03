import { DropdownMenu } from "@kobalte/core/dropdown-menu";
import { For, Show } from "solid-js";
import { useControllable } from "../useControllable";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { check, chevronDown } from "../../icons/glyphs";
import { Badge } from "../Badge";
import { RtlLocale } from "../rtlLocale";
import { useOverlayDir } from "../overlayDir";
import { keepMenuAutoFocus, keepMovedFocus } from "../menuFocus";
import "./ModelSelector.css";

export interface ModelOption {
  id: string;
  name: string;
  provider: string;
  description?: string;
  /** Context window label, e.g. "200K". */
  context?: string;
  /** Efforts this model supports; omit for "no reasoning control". */
  efforts?: ReasoningEffort[];
  disabled?: boolean;
  badge?: string;
}

export type ReasoningEffort = "low" | "medium" | "high" | "max";

export interface ModelSelectorProps {
  models: ModelOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  disabled?: boolean;
  "aria-label"?: string;
}

export interface ReasoningEffortSelectorProps {
  value?: ReasoningEffort;
  defaultValue?: ReasoningEffort;
  onChange?: (effort: ReasoningEffort) => void;
  /** Limits the options shown, e.g. `model.efforts`. */
  efforts?: ReasoningEffort[];
  disabled?: boolean;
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

/** Menu for choosing a model, grouped by provider. Built on Kobalte DropdownMenu radio items; RtlLocale mirrors the bottom-start alignment in RTL. */
export function ModelSelector(props: ModelSelectorProps) {
  const [value, set] = useControllable<string | undefined>(() => props.value, props.defaultValue ?? props.models[0]?.id, (id) => props.onChange?.(id!));
  const current = () => props.models.find((m) => m.id === value());
  const dir = useOverlayDir();
  return (
    <RtlLocale><DropdownMenu placement="bottom-start" gutter={4}>
      <DropdownMenu.Trigger class="ds-model-selector__trigger" disabled={props.disabled} aria-label={props["aria-label"] ?? "Select model"}>
        <span class="ds-model-selector__provider-dot" aria-hidden="true">{current()?.provider[0]}</span>
        <span class="ds-model-selector__name">{current()?.name ?? "Select model"}</span>
        <Icon name="chevron-down" fallback={chevronDown} size="xs" class="ds-model-selector__chevron" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content class="ds-model-selector__content" dir={dir()} onOpenAutoFocus={keepMenuAutoFocus} onCloseAutoFocus={keepMovedFocus}>
          <DropdownMenu.RadioGroup value={value()} onChange={set}>
            <For each={groupByProvider(props.models)}>{(g) => (
              <DropdownMenu.Group>
                <DropdownMenu.GroupLabel class="ds-model-selector__group">{g[0]}</DropdownMenu.GroupLabel>
                <For each={g[1]}>{(m) => (
                  <DropdownMenu.RadioItem class="ds-model-selector__item" value={m.id} disabled={m.disabled}>
                    <span class="ds-model-selector__text">
                      <span class="ds-model-selector__title">
                        {m.name}
                        <Show when={m.badge}><Badge>{m.badge}</Badge></Show>
                      </span>
                      <Show when={m.description}><span class="ds-model-selector__desc">{m.description}</span></Show>
                    </span>
                    <Show when={m.context}><span class="ds-model-selector__meta">{m.context}</span></Show>
                    <DropdownMenu.ItemIndicator class="ds-model-selector__check"><Icon name="check" fallback={check} size="xs" /></DropdownMenu.ItemIndicator>
                  </DropdownMenu.RadioItem>
                )}</For>
              </DropdownMenu.Group>
            )}</For>
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu></RtlLocale>
  );
}

/** Menu for choosing reasoning effort. */
export function ReasoningEffortSelector(props: ReasoningEffortSelectorProps) {
  const options = () => props.efforts ?? ALL_EFFORTS;
  const [value, setValue] = useControllable<ReasoningEffort>(() => props.value, props.defaultValue ?? "medium", (v) => props.onChange?.(v));
  const set = (v: string) => setValue(v as ReasoningEffort);
  const dir = useOverlayDir();
  return (
    <RtlLocale><DropdownMenu placement="bottom-start" gutter={4}>
      <DropdownMenu.Trigger class="ds-model-selector__trigger" disabled={props.disabled || options().length === 0}
        aria-label={props["aria-label"] ?? "Reasoning effort"}>
        <span class="ds-model-selector__label">Effort</span>
        <span class="ds-model-selector__name">{cap(value())}</span>
        <Icon name="chevron-down" fallback={chevronDown} size="xs" class="ds-model-selector__chevron" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content class="ds-model-selector__content ds-model-selector__content--narrow" dir={dir()} onOpenAutoFocus={keepMenuAutoFocus} onCloseAutoFocus={keepMovedFocus}>
          <DropdownMenu.RadioGroup value={value()} onChange={set}>
            <For each={options()}>{(e) => (
              <DropdownMenu.RadioItem class="ds-model-selector__item" value={e}>
                <span class="ds-model-selector__text">
                  <span class="ds-model-selector__title">{cap(e)}</span>
                  <span class="ds-model-selector__desc">{EFFORT_HINT[e]}</span>
                </span>
                <DropdownMenu.ItemIndicator class="ds-model-selector__check"><Icon name="check" fallback={check} size="xs" /></DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            )}</For>
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu></RtlLocale>
  );
}

/** Lays the two menus side by side. */
export function ModelSelectorBar(props: { children: JSX.Element }) {
  return <div class="ds-model-selector__bar" role="group" aria-label="Model settings">{props.children}</div>;
}
