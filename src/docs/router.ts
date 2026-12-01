import { createSignal } from "solid-js";

const read = () => window.location.hash.replace(/^#/, "") || "/";

const [path, setPath] = createSignal(read());
window.addEventListener("hashchange", () => {
  const next = read();
  if (next === path()) return;
  setPath(next);
  // A new page starts at the top; the hash router doesn't do this for us.
  window.scrollTo(0, 0);
});

export { path };
export const href = (p: string) => `#${p}`;
