// Absolute coordinates in the approved mark's 100 × 72 viewBox.
// Keep the section graphics and both 3D extrusions on the same contours.
type Segment =
  | readonly ["M" | "L", number, number]
  | readonly ["H", number]
  | readonly ["C", number, number, number, number, number, number];

export const zContours = [
  [
    ["M", 15, 0],
    ["H", 94],
    ["C", 100, 0, 101.55, 6.95, 96.7, 10],
    ["L", 0, 69.5],
    ["L", 5.35, 52.2],
    ["L", 61.1, 15],
    ["H", 1],
  ],
  [
    ["M", 99, 13],
    ["L", 94, 29.4],
    ["L", 52.4, 57],
    ["H", 100],
    ["L", 86, 72],
    ["H", 16],
    ["C", 10.55, 72, 9.2, 68.26, 13.9, 65.36],
  ],
] as const satisfies readonly (readonly Segment[])[];

export function svgPath(contour: readonly Segment[]) {
  return contour.map(([op, ...values]) => op + values.join(" ")).join("") + "Z";
}
