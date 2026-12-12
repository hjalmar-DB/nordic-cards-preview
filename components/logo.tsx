import { useId } from "react";

export function Logo({ size = 42 }: { size?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={`${id}-foil`} x1="8" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7ee8ff" />
          <stop offset="0.48" stopColor="#e7a0ff" />
          <stop offset="1" stopColor="#ffe08a" />
        </linearGradient>
      </defs>
      <rect x="7" y="8" width="50" height="48" rx="10" fill="#141018" stroke={`url(#${id}-foil)`} strokeWidth="2.2" />
      <path d="M24 44V22h5.2l7.2 13.2V22H42v22h-5.2L29.4 30.6V44H24Z" fill={`url(#${id}-foil)`} />
    </svg>
  );
}
