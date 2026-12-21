import React from "react";

/**
 * Site-wide ambient MagicPath Sapphire aurora backdrop.
 * Rendered once at the root shell behind all routes in both Light and Dark themes.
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
    </div>
  );
}
