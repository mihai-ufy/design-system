import "./Feedback.css";
import { omit, createSignal, createUniqueId, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button } from "./Button";

const RATINGS = [
  ["Very unhappy", "😞"],
  ["Unhappy", "🙁"],
  ["Neutral", "😐"],
  ["Happy", "🙂"],
  ["Very happy", "😀"],
] as const;

export interface FeedbackProps extends Omit<JSX.HTMLAttributes<HTMLFormElement>, "onSubmit"> {
  /** Called with the 1-5 rating and optional comment. */
  onSubmit?: (rating: number, comment: string) => void;
  label?: string;
  placeholder?: string;
}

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
  return (
    <form {...rest} class={`ds-feedback ${props.class ?? ""}`} onSubmit={submit}>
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
                class={`ds-feedback__rating${rating() === i() + 1 ? " ds-feedback__rating--on" : ""}`}
                onClick={() => setRating(i() + 1)}
              >
                {r[1]}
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
