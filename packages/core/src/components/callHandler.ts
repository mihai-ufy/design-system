import type { JSX } from "@solidjs/web";

/** Calls a JSX event handler prop in either of Solid's forms: a function or a bound `[handler, data]` tuple. */
export function callHandler<T, E extends Event>(
  handler: JSX.EventHandlerUnion<T, E> | undefined,
  e: E & { currentTarget: T; target: Element },
) {
  if (typeof handler === "function") handler(e);
  else if (Array.isArray(handler) && typeof handler[0] === "function") handler[0](handler[1], e);
}
