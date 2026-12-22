export function Arrow({ direction = "out" }: { direction?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={"arrow " + direction}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M2 8h12m-6-6 6 6-6 6" />
    </svg>
  );
}
