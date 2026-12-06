import { omit, createSignal, createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button } from "./Button";
import { Icon } from "../icons/Icon";
import { angry, frown, laugh, meh, smile } from "../icons/glyphs";
import { isRtl } from "./roving";
import "./Feedback.css";

const RATINGS = [
  ["Very unhappy", "angry", angry],
  ["Unhappy", "frown", frown],
  ["Neutral", "meh", meh],
  ["Happy", "smile", smile],
  ["Very happy", "laugh", laugh],
] as const;

export interface FeedbackProps extends Omit<JSX.HTMLAttributes<HTMLFormElement>, "onSubmit"> {
  /** Called on send with the rating (1 "Very unhappy" to 5 "Very happy") and the comment ("" if empty). */
  onSubmit?: (rating: number, comment: string) => void;
  /** Title above the ratings, also the radiogroup's accessible name. Default "How was your experience?". */
  label?: string;
  /** Placeholder of the comment field. Default "Tell us more (optional)". */
  placeholder?: string;
}

/**
 * A 1-5 rating (five face icons in a radiogroup) with an optional comment. "Send feedback" stays disabled until a
 * rating is picked; once sent, "Thanks for your feedback!" (role="status") replaces the form until it remounts.
 * Arrow keys move the rating and focus, wrapping; Left/Right swap in RTL. Other form attributes are forwarded;
 * children are ignored.
 */
export function Feedback(props: FeedbackProps) {
  const rest = omit(props, "onSubmit", "label", "placeholder", "class", "children");
  const labelId = `ds-feedback-label-${createUniqueId()}`;
  const [rating, setRating] = createSignal(0);
  const [comment, setComment] = createSignal("");
  const [sent, setSent] = createSignal(false);
  const submit = (e: Event) => {
    e.preventDefault();
    if (!rating()) return;
    props.onSubmit?.(rating(), comment());
    setSent(true);
  };
  const onRadioKey = (e: KeyboardEvent) => {
    const rtl = isRtl(e.currentTarget as HTMLElement);
    const step = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (((rating() || 1) - 1 + step + RATINGS.length) % RATINGS.length) + 1;
    setRating(next);
    (e.currentTarget as HTMLElement).parentElement!.querySelectorAll<HTMLElement>("[role=radio]")[next - 1]?.focus();
  };
  return (
    <form {...rest} class={["ds-feedback", props.class]} onSubmit={submit}>
      <Show when={!sent()} fallback={<p class="ds-feedback__thanks" role="status">Thanks for your feedback!</p>}>
        <div class="ds-feedback__title" id={labelId}>{props.label ?? "How was your experience?"}</div>
        <div class="ds-feedback__ratings" role="radiogroup" aria-labelledby={labelId}>
          <For each={RATINGS}>
            {(r, i) => (
              <button
                type="button"
                role="radio"
                aria-checked={rating() === i() + 1 ? "true" : "false"}
                aria-label={r[0]}
                tabindex={rating() === i() + 1 || (!rating() && i() === 0) ? 0 : -1}
                onKeyDown={onRadioKey}
                class={["ds-feedback__rating", rating() === i() + 1 && "ds-feedback__rating--on"]}
                onClick={() => setRating(i() + 1)}
              >
                <Icon name={r[1]} fallback={r[2]} />
              </button>
            )}
          </For>
        </div>
        <textarea
          class="ds-feedback__text"
          aria-label="Comment"
          rows={3}
          placeholder={props.placeholder ?? "Tell us more (optional)"}
          value={comment()}
          onInput={(e) => setComment(e.currentTarget.value)}
        />
        <Button type="submit" disabled={!rating()}>Send feedback</Button>
      </Show>
    </form>
  );
}
