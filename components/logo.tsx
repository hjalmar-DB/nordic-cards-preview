export function Logo({ size = 42 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="32" cy="32" r="30" fill="#10192a" stroke="#e7c48a" strokeWidth="1.6" />
      <path d="M32 7.5 35.2 26.2 32 22.8 28.8 26.2Z" fill="#f6e3bc" />
      <path d="M32 56.5 28.8 37.8 32 41.2 35.2 37.8Z" fill="#e7c48a" />
      <path d="M7.5 32 26.2 28.8 22.8 32 26.2 35.2Z" fill="#c9a36a" />
      <path d="M56.5 32 37.8 35.2 41.2 32 37.8 28.8Z" fill="#f6e3bc" />
      <circle cx="32" cy="32" r="4.2" fill="none" stroke="#f6e3bc" strokeWidth="1.4" />
      <circle cx="32" cy="32" r="1.5" fill="#f6e3bc" />
    </svg>
  );
}
