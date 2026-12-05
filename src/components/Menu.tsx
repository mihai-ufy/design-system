import type { Placement } from "@floating-ui/dom";
import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { ButtonProps } from "./Button";
import "./Button.css";
import "./Menu.css";
import { resolvePlacement, useOverlayDir } from "./overlayDir";
import { createMenu, menuButtonProps, MenuContent, MenuGroup, MenuItem } from "./menuBase";

export type MenuEntry =
  | { type?: "item"; label: JSX.Element; onSelect?: () => void; disabled?: boolean; danger?: boolean; shortcut?: string; icon?: JSX.Element; href?: string }
  | { type: "separator" }
  | { type: "group"; label: string; items: MenuEntry[] };

export interface MenuProps {
  /** Content of the trigger button (restyle it with `triggerVariant` / `triggerSize` / `triggerShape`). */
  trigger: JSX.Element;
  items: MenuEntry[];
  placement?: "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "right-start" | "left-start" | "start-start" | "end-start";
  disabled?: boolean;
  /** Button variant of the trigger (default "secondary"). */
  triggerVariant?: ButtonProps["variant"];
  /** Button size of the trigger (default "md"). */
  triggerSize?: ButtonProps["size"];
  /** Button shape of the trigger (default "square"); "circle" for an icon-only trigger such as "⋯". */
  triggerShape?: ButtonProps["shape"];
  /** Replaces the trigger's classes entirely (overrides `triggerVariant` / `triggerSize` / `triggerShape`). */
  triggerClass?: string;
  "aria-label"?: string;
}

/** Renders `MenuEntry` items inside a menu (./menuBase); ContextMenu renders its entries with this too. */
export function MenuEntries(props: { items: MenuEntry[] }) {
  return <For each={props.items}>{(e) => <Entry entry={e} />}</For>;
}

function Entry(props: { entry: MenuEntry }) {
  const e = props.entry;
  if (e.type === "separator") return <hr class="ds-menu__separator" />;
  if (e.type === "group") return <MenuGroup class="ds-menu__group" label={e.label}><MenuEntries items={e.items} /></MenuGroup>;
  return (
    <MenuItem class={["ds-menu__item", e.danger && "ds-menu__item--danger"]} disabled={e.disabled} onSelect={e.onSelect} href={e.href}>
      <Show when={e.icon}><span class="ds-menu__icon" aria-hidden="true">{e.icon}</span></Show>
      <span class="ds-menu__label">{e.label}</span>
      <Show when={e.shortcut}><kbd class="ds-menu__shortcut">{e.shortcut}</kbd></Show>
    </MenuItem>
  );
}

/** Dropdown menu on the in-house menu primitive (./menuBase). */
export function Menu(props: MenuProps) {
  const dir = useOverlayDir();
  const m = createMenu({ placement: () => resolvePlacement(props.placement ?? "bottom-start", dir()) as Placement, dir });
  return (
    <>
      <button
        type="button"
        {...menuButtonProps(m, () => props.disabled)}
        {...m.dataset()}
        class={props.triggerClass ?? ["ds-btn", `ds-btn--${props.triggerVariant ?? "secondary"}`, `ds-btn--${props.triggerSize ?? "md"}`, `ds-btn--${props.triggerShape ?? "square"}`, "ds-menu__trigger"]}
        disabled={props.disabled}
        aria-label={props["aria-label"]}
      >
        {props.trigger}
      </button>
      <MenuContent menu={m} class="ds-menu" dir={dir()}>
        <MenuEntries items={props.items} />
      </MenuContent>
    </>
  );
}
