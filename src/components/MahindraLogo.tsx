"use client";

// Real Mahindra logo mark, background removed (user-supplied file, see
// implement.md's note on where it came from and how it was processed —
// public/mahindra-logo.png, cropped to content + white background made
// transparent via Pillow). Not a hand-drawn recreation.
const ASPECT = 3070 / 2104;

export default function MahindraLogo({ size = 28 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/mahindra-logo.png" alt="Mahindra logo mark" width={size * ASPECT} height={size} style={{ display: "block" }} />;
}
