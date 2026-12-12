import { useId } from "react";

/**
 * Option 8 ("Pill with slits") clipped to a rounded capsule so the
 * negative-space light slits stay transparent on any background.
 */
export function LogoMark({ size = 34 }) {
  const clipId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="2" y="9" width="28" height="14" rx="7" />
        </clipPath>
      </defs>
      <g transform="rotate(-40 16 16)">
        <g clipPath={`url(#${clipId})`} fill="#F63A5A">
          <rect x="2" y="9" width="13.5" height="14" />
          <rect x="18.1" y="9" width="2.3" height="14" />
          <rect x="22.3" y="9" width="2.3" height="14" />
          <rect x="25.8" y="9" width="4.2" height="14" />
        </g>
      </g>
    </svg>
  );
}
