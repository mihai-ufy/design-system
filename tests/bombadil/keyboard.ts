import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";

/**
 * The WAI-ARIA keyboard model of composite widgets, checked on every key a test presses on any page: the page records
 * what the key should do from the state just before it (a capture listener on window runs ahead of the components) and
 * checks the result just before the next key, pointer move, press, typed text or scroll, or 350ms later. Each rule
 * accepts every outcome WAI-ARIA allows (with or without wrapping, `aria-disabled` items skipped or not), so a violation
 * is a key that did the wrong thing:
 * - tabs (`role=tab` in a tablist): arrows along the orientation (mirrored in RTL) and Home/End move focus to the
 *   next, previous, first or last enabled tab;
 * - radios (`role=radio` in a radiogroup): arrows move focus to the next or previous radio and check it;
 * - menus: Up/Down/Home/End move between items; Right (Left in RTL) on an item with a submenu opens it and focuses its
 *   first item, Left in a submenu closes it and focuses the item it came from; Escape closes the menu and focuses the
 *   button or item that opened it; Left/Right/Home/End move along a menubar;
 * - trees: Up/Down/Home/End move between visible items; Right expands a closed item, then moves to its first child; Left
 *   collapses an open item, else moves to the parent; on an end node they do nothing;
 * - listboxes and comboboxes: Down opens a closed combobox (Enter and Space too when it is not a text field); in an
 *   open one Up/Down (Home/End when not a text field) move the active option, which is scrolled into view; an option
 *   that has focus itself moves the same way;
 * - sliders (`role=slider`, range inputs): Up/Right raise the value, Down/Left lower it (Left/Right mirrored in RTL),
 *   Home/End go to the minimum and maximum;
 * - buttons: Enter or Space on a collapsed `aria-expanded` button expands it (opens its popup); on an unpressed toggle
 *   (`aria-pressed`) presses it; Space flips a switch or a checkbox, custom or native;
 * - Escape with focus in an open popup, or on the control that opened it, closes the innermost one and leaves focus on
 *   that control.
 */
export function keyboardModel() {
  const misses = extract((s: State) => {
    const w = s.window as any, d = s.document;
    if (!w.__dsKeys) {
      const k = w.__dsKeys = { misses: [] as string[], timer: 0 as number };
      const vis = (e: Element | null): e is HTMLElement => !!e && e.isConnected && e.checkVisibility({ visibilityProperty: true });
      const off = (e: Element) => !!(e as HTMLButtonElement).disabled;
      const dis = (e: Element) => off(e) || e.getAttribute("aria-disabled") === "true" || !!e.closest("[inert], fieldset:disabled");
      const rtl = (e: Element) => getComputedStyle(e).direction === "rtl";
      const ae = () => d.activeElement;
      const keyName = (key: string) => (key === " " ? "Space" : key);
      const desc = (e: Element | null) => {
        if (!e || e === d.body) return "nothing";
        const text = (e.getAttribute("aria-label") ?? e.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 24);
        return `${e.getAttribute("role") ?? e.tagName.toLowerCase()}${text ? ` "${text}"` : ""}`;
      };
      const any = (es: Element[]) => es.map(desc).join(" or ");
      /** Items matching `item` that belong to `box` (not to a box of the same kind nested in it), visible and not `disabled`. */
      const own = (box: Element, item: string, boxSel: string) => [...box.querySelectorAll(item)].filter((i) => i.closest(boxSel) === box && vis(i) && !off(i));
      /**
       * Where a move from `t` lands: `dir` +1/-1 (wrapping, or staying at the end), "first" or "last"; for the items as
       * they are and without the `aria-disabled` ones (both are allowed).
       */
      const moves = (items: Element[], t: Element, dir: 1 | -1 | "first" | "last") => {
        const out = new Set<Element>();
        for (const list of [items, items.filter((i) => i === t || i.getAttribute("aria-disabled") !== "true")]) {
          const i = list.indexOf(t), n = list.length;
          if (!n) continue;
          if (dir === "first") out.add(list[0]);
          else if (dir === "last") out.add(list[n - 1]);
          else if (i < 0) out.add(dir === 1 ? list[0] : list[n - 1]);
          else if (i + dir >= 0 && i + dir < n) out.add(list[i + dir]);
          else { out.add(list[(i + dir + n) % n]); out.add(t); }
        }
        return [...out];
      };
      const focusOn = (key: string, t: Element, want: Element[]) => () => (want.includes(ae()!) ? null : `${keyName(key)} on ${desc(t)} focused ${desc(ae())}, not ${any(want)}`);
      /** The element's rect is inside every scrolling ancestor's (so the user can see it). */
      const inView = (e: Element) => {
        const r = e.getBoundingClientRect();
        for (let p = e.parentElement; p && p !== d.body; p = p.parentElement) {
          if (!/auto|scroll|hidden/.test(getComputedStyle(p).overflowY)) continue;
          const q = p.getBoundingClientRect();
          if (r.bottom <= q.top + 1 || r.top >= q.bottom - 1) return false;
        }
        return true;
      };
      type Rule = (key: string, t: HTMLElement) => (() => string | null) | undefined;
      const rules: Rule[] = [
        // Tabs
        (key, t) => {
          const list = t.matches("[role=tab]") ? t.closest("[role=tablist]") : null;
          if (!list) return;
          const tabs = own(list, "[role=tab]", "[role=tablist]");
          if (tabs.length < 2 || !tabs.includes(t)) return;
          const vertical = list.getAttribute("aria-orientation") === "vertical";
          const [nx, pv] = vertical ? ["ArrowDown", "ArrowUp"] : rtl(list) ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
          const dir = key === nx ? 1 : key === pv ? -1 : key === "Home" ? "first" : key === "End" ? "last" : null;
          return dir === null ? undefined : focusOn(key, t, moves(tabs, t, dir));
        },
        // Radio groups (custom radios: a native group is the browser's)
        (key, t) => {
          const group = t.matches("[role=radio]") ? t.closest("[role=radiogroup]") : null;
          if (!group || dis(t)) return;
          const radios = own(group, "[role=radio]", "[role=radiogroup]");
          if (radios.length < 2) return;
          const r = rtl(group);
          // Right/Left follow reading order; in RTL either direction is accepted.
          const dirs: (1 | -1)[] = key === "ArrowDown" ? [1] : key === "ArrowUp" ? [-1] : key === "ArrowRight" ? (r ? [1, -1] : [1]) : key === "ArrowLeft" ? (r ? [1, -1] : [-1]) : [];
          if (!dirs.length) return;
          const want = dirs.flatMap((dir) => moves(radios, t, dir)).filter((x) => x !== t);
          if (!want.length) return;
          return () => {
            const a = ae()!;
            if (!want.includes(a)) return `${keyName(key)} on ${desc(t)} focused ${desc(a)}, not ${any(want)}`;
            return a.getAttribute("aria-disabled") === "true" || a.getAttribute("aria-checked") === "true" ? null : `${keyName(key)} focused ${desc(a)} but did not check it`;
          };
        },
        // Menus and menubars
        (key, t) => {
          if (!t.matches("[role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]")) return;
          const box = t.closest("[role=menu], [role=menubar]");
          if (!box) return;
          const ITEM = "[role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]";
          const items = own(box, ITEM, "[role=menu], [role=menubar]");
          if (!items.includes(t)) return;
          const bar = box.getAttribute("role") === "menubar";
          const fwd = rtl(box) ? "ArrowLeft" : "ArrowRight", back = fwd === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
          const opener = box.id ? d.querySelector(`[aria-controls~="${box.id}"]`) : null;
          const menuOf = (e: Element) => d.getElementById(e.getAttribute("aria-controls") ?? "");
          const [nx, pv] = bar ? [fwd, back] : ["ArrowDown", "ArrowUp"];
          const dir = key === nx ? 1 : key === pv ? -1 : key === "Home" ? "first" : key === "End" ? "last" : null;
          if (dir !== null) {
            const want = moves(items, t, dir);
            // Along a menubar with a menu open, focus goes into the next menu.
            return () => (want.some((x) => x === ae() || !!menuOf(x)?.contains(ae())) ? null : `${keyName(key)} on ${desc(t)} focused ${desc(ae())}, not ${any(want)}`);
          }
          const closed = (e: Element) => !vis(e) || e.hasAttribute("data-closed");
          if (!bar && key === fwd && t.getAttribute("aria-haspopup") && t.getAttribute("aria-haspopup") !== "false" && !dis(t)) {
            return () => {
              const sub = menuOf(t), a = ae()!;
              return sub && sub !== box && sub.contains(a) && a.matches(ITEM) ? null : `${keyName(key)} on ${desc(t)} focused ${desc(a)}, not the first item of its submenu`;
            };
          }
          if (!bar && key === back && opener?.matches(ITEM) && opener.closest("[role=menu]")) {
            return () => (closed(box) && ae() === opener ? null : `${keyName(key)} in a submenu ${closed(box) ? `focused ${desc(ae())}, not ${desc(opener)}` : "left it open"}`);
          }
          if (!bar && key === "Escape") {
            return () => {
              if (!closed(box)) return `Escape on ${desc(t)} left its menu open`;
              return !opener || !vis(opener) || ae() === opener ? null : `Escape closed the menu but focused ${desc(ae())}, not ${desc(opener)} that opened it`;
            };
          }
        },
        // Trees
        (key, t) => {
          const tree = t.matches("[role=treeitem]") ? t.closest("[role=tree]") : null;
          if (!tree) return;
          const items = [...tree.querySelectorAll("[role=treeitem]")].filter((i) => i.closest("[role=tree]") === tree && vis(i));
          const i = items.indexOf(t);
          if (i < 0) return;
          const fwd = rtl(tree) ? "ArrowLeft" : "ArrowRight", back = fwd === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
          const level = (e: Element) => Number(e.getAttribute("aria-level")) || 0;
          const lv = level(t), open = t.getAttribute("aria-expanded");
          const child = lv ? (items[i + 1] && level(items[i + 1]) === lv + 1 ? items[i + 1] : null) : t.querySelector("[role=treeitem]");
          const parent = lv ? items.slice(0, i).reverse().find((p) => level(p) === lv - 1) ?? null : t.parentElement?.closest("[role=treeitem]") ?? null;
          if (key === "ArrowDown") return focusOn(key, t, moves(items, t, 1));
          if (key === "ArrowUp") return focusOn(key, t, moves(items, t, -1));
          if (key === "Home") return focusOn(key, t, [items[0]]);
          if (key === "End") return focusOn(key, t, [items[items.length - 1]]);
          if (key === fwd) {
            if (open === "false") return () => (t.getAttribute("aria-expanded") === "true" && ae() === t ? null : `${keyName(key)} on closed ${desc(t)} ${ae() === t ? "did not expand it" : `focused ${desc(ae())}`}`);
            if (open === "true" && child) return focusOn(key, t, [child]);
            if (open === null) return focusOn(key, t, [t]);
          }
          if (key === back) {
            if (open === "true") return () => (t.getAttribute("aria-expanded") === "false" && ae() === t ? null : `${keyName(key)} on open ${desc(t)} ${ae() === t ? "did not collapse it" : `focused ${desc(ae())}`}`);
            return focusOn(key, t, [parent && tree.contains(parent) ? parent : t]);
          }
        },
        // Comboboxes and listboxes with an active descendant, and options that take focus themselves
        (key, t) => {
          const role = t.getAttribute("role");
          if (dis(t)) return;
          if (role === "option") {
            const list = t.closest("[role=listbox]");
            if (!list) return;
            const opts = own(list, "[role=option]", "[role=listbox]");
            const dir = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : key === "Home" ? "first" : key === "End" ? "last" : null;
            return dir === null || !opts.includes(t) ? undefined : focusOn(key, t, moves(opts, t, dir));
          }
          if (role !== "combobox" && !(role === "listbox" && t.hasAttribute("aria-activedescendant"))) return;
          const editable = t.matches("input, textarea, [contenteditable=true]");
          if (role === "combobox" && t.getAttribute("aria-expanded") !== "true") {
            if (key === "ArrowDown" || (!editable && (key === "Enter" || key === " "))) {
              return () => (t.getAttribute("aria-expanded") === "true" ? null : `${keyName(key)} on collapsed ${desc(t)} did not open it`);
            }
            return;
          }
          const list = role === "listbox" ? t : d.getElementById(t.getAttribute("aria-controls") ?? t.getAttribute("aria-owns") ?? "");
          if (!list) return;
          const opts = [...list.querySelectorAll("[role=option]")].filter((o) => vis(o) && !off(o));
          if (!opts.length) return;
          // Escape closes a popup list; an inline one (a command palette's results) has nothing to close.
          if (key === "Escape" && role === "combobox" && /fixed|absolute/.test(getComputedStyle(list).position)) {
            return () => (t.getAttribute("aria-expanded") !== "true" || !vis(t) || t.closest("[data-closed]") ? null : `Escape on ${desc(t)} left its list open`);
          }
          const dir = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : editable ? null : key === "Home" ? "first" : key === "End" ? "last" : null;
          if (dir === null) return;
          const cur = d.getElementById(t.getAttribute("aria-activedescendant") ?? "");
          const want = moves(opts, cur && opts.includes(cur) ? cur : t, dir);
          // With nothing active yet, the selected option is a fine place to start.
          if (!cur || !opts.includes(cur)) want.push(...opts.filter((o) => o.getAttribute("aria-selected") === "true"));
          return () => {
            const a = d.getElementById(t.getAttribute("aria-activedescendant") ?? "");
            if (!a || !want.includes(a)) return `${keyName(key)} in ${desc(t)} made ${desc(a)} active, not ${any(want)}`;
            return inView(a) ? null : `${keyName(key)} in ${desc(t)} made ${desc(a)} active but it is scrolled out of view`;
          };
        },
        // Sliders
        (key, t) => {
          const native = t.matches("input[type=range]");
          if ((!native && !t.matches("[role=slider]")) || dis(t)) return;
          const num = (v: string | null, dflt: number) => (v === null || v === "" || !Number.isFinite(Number(v)) ? dflt : Number(v));
          const val = () => (native ? (t as HTMLInputElement).valueAsNumber : num(t.getAttribute("aria-valuenow"), NaN));
          const min = native ? num((t as HTMLInputElement).min, 0) : num(t.getAttribute("aria-valuemin"), 0);
          const max = native ? num((t as HTMLInputElement).max, 100) : num(t.getAttribute("aria-valuemax"), 100);
          const v0 = val(), r = rtl(t);
          if (!Number.isFinite(v0)) return;
          if (key === "Home") return () => (val() === min ? null : `Home on ${desc(t)} left the value at ${val()}, not the minimum ${min}`);
          if (key === "End") return () => (val() === max ? null : `End on ${desc(t)} left the value at ${val()}, not the maximum ${max}`);
          const dir = key === "ArrowUp" ? 1 : key === "ArrowDown" ? -1 : key === "ArrowRight" ? (r ? -1 : 1) : key === "ArrowLeft" ? (r ? 1 : -1) : 0;
          if (!dir || (dir > 0 && v0 >= max) || (dir < 0 && v0 <= min)) return;
          return () => {
            const v = val();
            return (dir > 0 ? v > v0 : v < v0) ? null : `${keyName(key)} on ${desc(t)} left the value at ${v} (was ${v0}, range ${min}..${max})`;
          };
        },
        // Buttons that expand, toggle or switch; checkboxes
        (key, t) => {
          if ((key !== "Enter" && key !== " ") || dis(t) || (t as HTMLInputElement).readOnly) return;
          const button = t.matches("button, [role=button], summary, [role=switch], [role=checkbox], [role=tab], [role=combobox]:not(input)");
          if (button && t.getAttribute("aria-expanded") === "false" && !t.matches("[role=tab]")) {
            return () => (t.getAttribute("aria-expanded") !== "false" || !vis(t) ? null : `${keyName(key)} on ${desc(t)} left it collapsed`);
          }
          if (button && t.getAttribute("aria-pressed") === "false") {
            return () => (t.getAttribute("aria-pressed") !== "false" || !vis(t) ? null : `${keyName(key)} on ${desc(t)} left it unpressed`);
          }
          if (key !== " ") return;
          const checked = () => (t.matches("input[type=checkbox]") ? String((t as HTMLInputElement).checked) : t.getAttribute("aria-checked"));
          const was = checked();
          if (!t.matches("[role=switch], [role=checkbox], input[type=checkbox]") || (was !== "true" && was !== "false")) return;
          return () => (checked() !== was || !vis(t) ? null : `Space on ${desc(t)} left it ${was === "true" ? "checked" : "unchecked"}`);
        },
        // Escape closes the innermost popup that has focus, or whose trigger has it
        (key, t) => {
          if (key !== "Escape") return;
          const popupOf = (o: Element) => d.getElementById(o.getAttribute("aria-controls") ?? "");
          const open = [...d.querySelectorAll("[aria-expanded=true][aria-haspopup]:not([aria-haspopup=false])")]
            .filter((o) => vis(o) && (o === t || !!popupOf(o)?.contains(t)));
          const o = open[open.length - 1];
          if (!o) return;
          const inside = o !== t;
          return () => {
            if (o.isConnected && o.getAttribute("aria-expanded") === "true") return `Escape on ${desc(t)} left the popup of ${desc(o)} open`;
            return !inside || !vis(o) || ae() === o ? null : `Escape closed the popup of ${desc(o)} but focused ${desc(ae())}, not it`;
          };
        },
      ];
      const KEYS = ["Tab", "Enter", " ", "Escape", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "Backspace"];
      // The expectation is checked just before the next key, pointer move, press or scroll (Bombadil acts every frame
      // or so; the widgets answer a key at once or on the next tick), or after 350ms if nothing comes. A resize or a
      // new route drops it: the layout or the widget changed under it.
      let pending: (() => void) | null = null;
      const flush = () => { w.clearTimeout(k.timer); const p = pending; pending = null; p?.(); };
      const drop = () => { w.clearTimeout(k.timer); pending = null; };
      // Not passive: Chrome would scroll before a passive wheel listener on window runs, and the check would see it.
      // A pointer moving over a list makes the option under it active, and typed text (Bombadil inserts it without key
      // events) filters or reopens a list: user actions like a press.
      for (const type of ["wheel", "beforeinput"]) w.addEventListener(type, flush, { capture: true, passive: false });
      // A pointer moving onto something else acts before its pointermove: pointerout and pointerover come first (a
      // menubar switches menus on pointerenter). Those two with the pointer where it was are the page changing under
      // it, maybe in answer to the key, so they do not count.
      let px = NaN, py = NaN;
      for (const type of ["pointerout", "pointerover", "pointermove", "pointerdown"]) {
        w.addEventListener(type, (e: PointerEvent) => {
          const still = e.clientX === px && e.clientY === py;
          px = e.clientX; py = e.clientY;
          if (!still || e.type === "pointermove" || e.type === "pointerdown") flush();
        }, true);
      }
      for (const type of ["resize", "hashchange"]) w.addEventListener(type, drop, true);
      w.addEventListener("keydown", (e: KeyboardEvent) => {
        flush();
        const t = ae() as HTMLElement | null;
        // A widget in a layer that is animating out (or made inert) is going away: its keys are not checked. A key the
        // keyboard sends goes to what has focus; one a spec dispatches on something else (the carousel spec's bursts
        // on a viewport that did not take focus) says nothing about the focused widget.
        if (!t || t === d.body || e.target !== t || t.closest("[data-closed], [inert]") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing || !KEYS.includes(e.key)) return;
        const checks = rules.map((r) => { try { return r(e.key, t); } catch { return undefined; } }).filter((c) => !!c);
        if (!checks.length) return;
        pending = () => { for (const c of checks) { try { const m = c(); if (m) k.misses.push(m); } catch { /* the widget went away */ } } };
        k.timer = w.setTimeout(flush, 350);
      }, true);
    }
    const out = w.__dsKeys.misses as string[];
    w.__dsKeys.misses = [];
    return out;
  });
  return always(() => misses.current.length === 0);
}
