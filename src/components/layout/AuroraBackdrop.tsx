import React from "react";

/**
 * Site-wide ambient MagicPath Sapphire aurora + Enhanced B2 (Jamdani Star-Floral & Nakshi Lattice) backdrop.
 * Rendered once at the root shell behind all routes in both Light (8%) and Dark (14%) themes.
 */
export function AuroraBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden"
    >
      <div className="ayojon-aurora-orb ayojon-aurora-1" />
      <div className="ayojon-aurora-orb ayojon-aurora-2" />
      <div className="ayojon-aurora-orb ayojon-aurora-3" />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full text-[#1E40AF] opacity-[0.08] dark:text-[#93C5FD] dark:opacity-[0.14]"
      >
        <defs>
          <pattern id="ayojon-jamdani-b2" width="96" height="96" patternUnits="userSpaceOnUse">
            <rect
              x="2"
              y="2"
              width="92"
              height="92"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.45"
              strokeDasharray="1.5 3.5"
            />
            <path
              d="M0 0 L96 96 M96 0 L0 96"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.35"
              strokeOpacity="0.65"
              strokeDasharray="1.5 4"
            />
            <path
              d="M28 0 L68 0 L96 28 L96 68 L68 96 L28 96 L0 68 L0 28 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
            />
            <path
              d="M31 5 L65 5 L91 31 L91 65 L65 91 L31 91 L5 65 L5 31 Z"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.7"
              strokeWidth="0.45"
              strokeDasharray="2 3"
            />
            <g transform="translate(48,48)" fill="none" stroke="currentColor">
              <circle r="27" strokeWidth="0.55" strokeDasharray="1.5 2.5" />
              <circle r="22" strokeWidth="0.8" />
              <circle r="13" strokeWidth="0.55" strokeDasharray="2 2" />
              <circle r="6" strokeWidth="0.7" />
              <polygon points="0,-22 4.5,-6 22,0 4.5,6 0,22 -4.5,6 -22,0 -4.5,-6" strokeWidth="0.9" />
              <polygon
                points="0,-16 3.2,-4 16,0 3.2,4 0,16 -3.2,4 -16,0 -3.2,-4"
                transform="rotate(45)"
                strokeWidth="0.75"
              />
              <line x1="0" y1="-22" x2="0" y2="22" strokeWidth="0.4" />
              <line x1="-22" y1="0" x2="22" y2="0" strokeWidth="0.4" />
              <circle r="2.2" fill="currentColor" stroke="none" />
            </g>
            <g fill="none" stroke="currentColor" strokeOpacity="0.8" strokeWidth="0.75">
              <circle cx="0" cy="0" r="10" strokeDasharray="1.5 2" />
              <path d="M0,0 C3,5 3,8 0,10 C-3,8 -3,5 0,0 Z M0,0 C5,3 8,3 10,0 C8,-3 5,-3 0,0 Z" />
              <circle cx="96" cy="0" r="10" strokeDasharray="1.5 2" />
              <path d="M96,0 C99,5 99,8 96,10 C93,8 93,5 96,0 Z M96,0 C91,3 88,3 86,0 C88,-3 91,-3 96,0 Z" />
              <circle cx="0" cy="96" r="10" strokeDasharray="1.5 2" />
              <path d="M0,96 C3,91 3,88 0,86 C-3,88 -3,91 0,96 Z M0,96 C5,99 8,99 10,96 C8,93 5,93 0,96 Z" />
              <circle cx="96" cy="96" r="10" strokeDasharray="1.5 2" />
              <path d="M96,96 C99,91 99,88 96,86 C93,88 93,91 96,96 Z M96,96 C91,99 88,99 86,96 C88,93 91,93 96,96 Z" />
            </g>
            <circle cx="48" cy="14" r="1.3" fill="currentColor" />
            <circle cx="48" cy="82" r="1.3" fill="currentColor" />
            <circle cx="14" cy="48" r="1.3" fill="currentColor" />
            <circle cx="82" cy="48" r="1.3" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ayojon-jamdani-b2)" />
      </svg>
    </div>
  );
}
