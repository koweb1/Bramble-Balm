// Framing for each bottle in the render studio and the 3D cards.
// Units match the 3D models.
export type BottleSpec = {
  /** Total height of the bottle. */
  height: number;
  /** Height the close-up camera looks at. */
  macroY: number;
  /** Distance of the close-up camera. */
  macroDist: number;
};

export const BOTTLE_SPECS: Record<string, BottleSpec> = {
  "gentle-gel-cleanser": { height: 3.25, macroY: 2.9, macroDist: 2.9 },
  "hydrating-toner": { height: 3.72, macroY: 3.2, macroDist: 3.0 },
  "blackberry-dew-serum": { height: 3.9, macroY: 2.6, macroDist: 3.3 },
  "glow-face-oil": { height: 3.35, macroY: 2.5, macroDist: 3.0 },
  "daily-moisturiser": { height: 2.55, macroY: 2.0, macroDist: 3.3 },
  "daily-sunscreen": { height: 3.3, macroY: 1.7, macroDist: 3.4 },
};
