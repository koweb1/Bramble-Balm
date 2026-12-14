// One object holds every animated value of the home story.
// The scroll timeline (GSAP) writes to it and the 3D scene (React Three Fiber)
// reads from it, so camera, bottle and text all follow the same timeline.
export type Anchor = { x: number; y: number };

export type StoryRig = {
  /** True for the phone layout, false for the wide layout. */
  compact: boolean;
  /** 0 to 100: where the scroll timeline is. */
  progress: number;
  /** 0 to 1: the warm light sweeping across the glass in the opening. */
  sweep: number;
  bottleRotY: number;
  bottleX: number;
  camY: number;
  camZ: number;
  lookY: number;
  fov: number;
  /** 0 to 1: the dropper lifted out of the bottle. */
  lift: number;
  /** 0 to 1: the drop forming at the tip. */
  dropGrow: number;
  /** 0 to 1: the drop falling. */
  dropFall: number;
  /** 0 to 1: rings spreading from the impact. */
  ripple: number;
  /** 0 to 1: the ivory wash spreading across the screen. */
  wash: number;
  /** Where the drop lands on screen, as fractions. Written by the 3D scene. */
  impactX: number;
  impactY: number;
  /** Screen positions (0 to 1) of three points on the bottle, for the ingredient callouts. */
  anchors: [Anchor, Anchor, Anchor];
};

export function createRig(): StoryRig {
  return {
    compact: false,
    progress: 0,
    sweep: 0,
    bottleRotY: 0.35,
    // The bottle starts in the centre, with the headline split around it.
    bottleX: 0,
    camY: 2.1,
    camZ: 9.8,
    lookY: 1.95,
    fov: 30,
    lift: 0,
    dropGrow: 0,
    dropFall: 0,
    ripple: 0,
    wash: 0,
    impactX: 0.5,
    impactY: 0.78,
    anchors: [
      { x: 0.5, y: 0.5 },
      { x: 0.5, y: 0.5 },
      { x: 0.5, y: 0.5 },
    ],
  };
}
