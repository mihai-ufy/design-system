/**
 * Docs-wide icon library choice (picked in Create, the Icons gallery or Blocks), persisted in localStorage.
 * App.tsx wraps every page in `<IconProvider set={iconSet()}>`, so all docs pages draw with it.
 */
import { createSignal } from "solid-js";
import { DEFAULT_ICON_LIBRARY, ICON_LIBRARIES, lucide, type IconLibrary, type IconSet } from "../../packages/icons/src/icons";

const KEY = "ds-icon-library";
const byId = (id: string | null) => ICON_LIBRARIES.find((l) => l.id === id);

function stored(): string {
  try {
    const lib = byId(localStorage.getItem(KEY));
    if (lib) return lib.id;
  } catch {}
  return DEFAULT_ICON_LIBRARY;
}

const [libraryId, setLibraryIdSignal] = createSignal(stored());
const [iconSet, setIconSetSignal] = createSignal<IconSet>(lucide);

/** Id of the selected library ("lucide", "tabler", ...). */
export { libraryId as iconLibraryId, iconSet };

export const iconLibrary = (): IconLibrary => byId(libraryId()) ?? ICON_LIBRARIES[0];

let request = 0;
/** Select a library: updates the id immediately and swaps the set once its chunk has loaded. */
export function setIconLibrary(id: string) {
  const lib = byId(id);
  if (!lib) return;
  setLibraryIdSignal(id);
  const mine = ++request;
  lib.load().then(
    (set) => {
      if (mine !== request) return;
      setIconSetSignal(() => set);
      try { localStorage.setItem(KEY, id); } catch {}
    },
    // Chunk failed (offline, stale deploy): roll the selection back to the set actually drawn.
    () => { if (mine === request) setLibraryIdSignal(iconSet().id); },
  );
}

if (libraryId() !== DEFAULT_ICON_LIBRARY) setIconLibrary(libraryId());
