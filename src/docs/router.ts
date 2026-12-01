import { createSignal } from "solid-js";

const read = () => window.location.hash.replace(/^#/, "") || "/";

const [path, setPath] = createSignal(read());
window.addEventListener("hashchange", () => setPath(read()));

export { path };
export const href = (p: string) => `#${p}`;
