/** Decorative down chevron shared by the AI disclosure triggers. Rotation on open is styled by each component's CSS. */
export function ChevronDownIcon(props: { class: string; size?: 14 | 16 }) {
  return (
    <svg class={props.class} viewBox="0 0 16 16" width={props.size ?? 16} height={props.size ?? 16} fill="none"
      stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}
