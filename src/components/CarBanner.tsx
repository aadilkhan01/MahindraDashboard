"use client";

function CarIcon() {
  return (
    <svg width="56" height="30" viewBox="0 0 56 30" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M6 20 L9 12 Q11 8 16 8 L34 8 Q38 8 40 11 L44 17 L50 18 Q52 18.5 52 21 L52 22 L4 22 L4 21 Q4 20 6 20 Z"
        fill="#c1272d"
      />
      <path d="M17 9.5 L15 15 L26 15 L26 9.5 Z" fill="#7a1418" opacity="0.9" />
      <path d="M28 9.5 L28 15 L39 15 L36 10.5 Q35 9.5 33 9.5 Z" fill="#7a1418" opacity="0.9" />
      <circle cx="15" cy="22" r="4.2" fill="#1a1a1a" />
      <circle cx="15" cy="22" r="1.7" fill="#666" />
      <circle cx="41" cy="22" r="4.2" fill="#1a1a1a" />
      <circle cx="41" cy="22" r="1.7" fill="#666" />
    </svg>
  );
}

// Decorative animated banner above the domain switcher, echoing the
// reference dashboard's "vehicle on a road" motif. Purely ornamental (no
// data), so animation politely stops for prefers-reduced-motion users
// (see globals.css's .mh-car-drive rule).
//
// Car + road line both live inside the SAME relative container, each
// positioned with an absolute `bottom` offset chosen so the car's wheel
// bottoms sit right on the line regardless of container height. The drive
// animation uses the `left` property (not `transform: translateX(%)` —
// that resolves against the MOVING ELEMENT's own width, not the
// container's, which is why an earlier version barely moved at all).
export default function CarBanner() {
  return (
    <div
      className="relative rounded-lg overflow-hidden border"
      style={{
        background: "color-mix(in srgb, var(--critical) 6%, var(--bg3))",
        borderColor: "color-mix(in srgb, var(--critical) 20%, var(--border))",
      }}
    >
      <div className="relative h-14">
        <div
          className="absolute left-3 right-3 border-t border-dashed"
          style={{ bottom: 12, borderColor: "color-mix(in srgb, var(--critical) 40%, transparent)" }}
        />
        <div className="mh-car-drive absolute" style={{ bottom: 13 }}>
          <CarIcon />
        </div>
      </div>
    </div>
  );
}
