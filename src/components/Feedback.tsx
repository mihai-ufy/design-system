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
  /** Called on send with the rating (1 "Very unhappy" to 5 "Very happy") and the comment, trimmed ("" if empty). A non-function reads as none. */
  onSubmit?: (rating: number, comment: string) => void;
  /** Title above the ratings, also the radiogroup's accessible name. Default "How was your experience?"; a blank or non-string one reads as the default. */
  label?: string;
  /** Placeholder of the comment field. Default "Tell us more (optional)"; a blank or non-string one reads as the default. */
  placeholder?: string;
}

/** A non-blank string as given, or undefined: a blank or non-string value reads as the default. */
const usableText = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v : undefined);

/**
 * A 1-5 rating (five face icons in a radiogroup) with an optional comment. "Send feedback" stays disabled until a
 * rating is picked; once sent, "Thanks for your feedback!" (role="status") replaces the form until it remounts.
 * Arrow keys move the rating and focus, wrapping; Left/Right swap in RTL; Home and End pick the first and last rating. Sending moves focus to the
 * thanks status. Other form attributes are forwarded;
 * children are ignored.
 */
export function Feedback(props: FeedbackProps) {
  const rest = omit(props, "onSubmit", "label", "placeholder", "class", "children");
  const labelId = `ds-feedback-label-${createUniqueId()}`;
  const [rating, setRating] = createSignal(0);
  const [comment, setComment] = createSignal("");
  const [sent, setSent] = createSignal(false);
  let thanks: HTMLParagraphElement | undefined;
  const labelText = () => usableText(props.label) ?? "How was your experience?";
  const placeholderText = () => usableText(props.placeholder) ?? "Tell us more (optional)";
  const submit = (e: Event) => {
    e.preventDefault();
    if (!rating()) return;
    if (typeof props.onSubmit === "function") props.onSubmit(rating(), comment().trim());
    setSent(true);
    // The Send button unmounts with the form; move focus to the status instead of dropping it on <body>.
    queueMicrotask(() => thanks?.focus());
  };
  const onRadioKey = (e: KeyboardEvent) => {
    const rtl = isRtl(e.currentTarget as HTMLElement);
    const step = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    let next: number;
    if (e.key === "Home") next = 1;
    else if (e.key === "End") next = RATINGS.length;
    else if (step) next = (((rating() || 1) - 1 + step + RATINGS.length) % RATINGS.length) + 1;
    else return;
    e.preventDefault();
    setRating(next);
    (e.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>("[role=radio]")[next - 1]?.focus();
  };
  return (
    <form {...rest} class={["ds-feedback", props.class]} onSubmit={submit}>
      <Show when={!sent()} fallback={<p ref={thanks} class="ds-feedback__thanks" role="status" tabindex={-1}>Thanks for your feedback!</p>}>
        <div class="ds-feedback__title" id={labelId}>{labelText()}</div>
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
          placeholder={placeholderText()}
          value={comment()}
          onInput={(e) => setComment(e.currentTarget.value)}
        />
        <Button type="submit" disabled={!rating()}>Send feedback</Button>
      </Show>
    </form>
  );
}
