import { createSignal } from "solid-js";
import { HOME_PATH } from "./nav";

const read = () => window.location.hash.replace(/^#/, "") || HOME_PATH;

const [path, setPath] = createSignal(read());
window.addEventListener("hashchange", () => setPath(read()));

export { path };
export const href = (p: string) => `#${p}`;
