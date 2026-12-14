import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { StoryRig } from "@/utils/story-rig";

gsap.registerPlugin(ScrollTrigger);

// The browser toolbar sliding in and out on phones must not restart the story.
ScrollTrigger.config({ ignoreMobileResize: true });

export type StoryMode = "full" | "simple";
export type StoryLayout = "desk" | "compact";

const CHAPTERS = [
  { at: 0, name: "Arrival" },
  { at: 12, name: "The turn" },
  { at: 28, name: "The glass" },
  { at: 48, name: "The dew" },
  { at: 68, name: "The ripple" },
] as const;

/* ---------- Phone framing ----------
   On a tall screen the camera is placed by saying what we want to see:
   what the camera looks at (focusY), how tall it is (subjectHeight), how much of the
   screen height it should fill (fraction), and how high it sits (ndc: 0 is the middle
   of the screen, 1 is the top). The camera distance is worked out from that.
   The words always live in the bottom third, so the bottle stays in the top two thirds. */

// The camera's vertical field of view is 30 degrees.
const HALF_FOV = Math.tan((15 * Math.PI) / 180);

type Pose = { camZ: number; camY: number; lookY: number };

function frame(
  focusY: number,
  subjectHeight: number,
  fraction: number,
  ndc: number,
): Pose {
  const visible = subjectHeight / fraction;
  const lookY = focusY - ndc * (visible / 2);

  return { camZ: visible / (2 * HALF_FOV), camY: lookY + 0.25, lookY };
}

const HERO = frame(1.95, 3.9, 0.5, 0.36); // the whole bottle, high on the screen
const TURN = frame(1.95, 3.9, 0.56, 0.34); // a little closer as it turns
const GLASS = frame(1.75, 1.7, 0.5, 0.34); // the glass body and shoulder
const CAP = frame(2.55, 1.1, 0.5, 0.34); // the gold collar
const LIFTED = frame(2.9, 5.7, 0.62, 0.26); // the bottle and the dropper above it
const RIPPLE = frame(1.0, 4.2, 0.5, 0.1); // the surface where the drop lands

function headerHeight(): number {
  return document.querySelector("header")?.getBoundingClientRect().height ?? 64;
}

/**
 * The one scroll timeline. It runs from 0 to 100 and is scrubbed by scrolling.
 * Every caption finishes fading out before the next one starts.
 *
 *   0 to 12   Arrival      hero text, bottle floats
 *  12 to 28   The turn     bottle rotates (and glides to one side on wide screens)
 *  28 to 46   The glass    camera moves close to the glass and gold collar
 *  46 to 52   pull back
 *  50 to 70   The dew      ingredient callouts, dropper lifts, drop forms and falls
 *  68 to 90   The ripple   rings spread, the screen washes to ivory
 *  90 to 100  hand over to the line-up, with the closing text on ivory
 *
 * "simple" mode (reduced motion, or no WebGL) only fades text and the wash.
 */
export function buildStoryTimeline(
  root: HTMLElement,
  rig: StoryRig,
  mode: StoryMode,
  layout: StoryLayout,
) {
  const full = mode === "full";
  const compact = layout === "compact";
  const touch = window.matchMedia("(pointer: coarse)").matches;

  rig.compact = compact;

  const progressBar = root.querySelector<HTMLElement>("[data-progress]");
  const chapterIndex = root.querySelector<HTMLElement>("[data-chapter-index]");
  const chapterName = root.querySelector<HTMLElement>("[data-chapter-name]");
  let chapter = -1;

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: root,
      // The stage sticks just under the header, whatever its height is.
      start: () => `top ${headerHeight()}px`,
      end: "bottom bottom",
      // Touch needs the story to stay close to the finger. A long smoothing lag feels broken.
      scrub: full ? (touch ? 0.3 : 0.9) : true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const position = self.progress * 100;
        rig.progress = position;

        if (progressBar) gsap.set(progressBar, { scaleY: self.progress });

        let index = 0;
        CHAPTERS.forEach((entry, i) => {
          if (position >= entry.at) index = i;
        });

        if (index !== chapter) {
          chapter = index;
          if (chapterIndex)
            chapterIndex.textContent = String(index + 1).padStart(2, "0");
          if (chapterName) chapterName.textContent = CHAPTERS[index].name;
        }
      },
    },
  });

  const scene = (name: string) =>
    root.querySelector<HTMLElement>(`[data-scene="${name}"]`);

  // Each caption takes 2 units to arrive and 2 to leave.
  const show = (name: string, inAt: number, outAt: number | null) => {
    const target = scene(name);
    if (!target) return;

    tl.fromTo(
      target,
      { autoAlpha: 0, y: full ? 22 : 0 },
      { autoAlpha: 1, y: 0, duration: 2, ease: "power2.out" },
      inAt,
    );

    if (outAt !== null) {
      tl.to(
        target,
        { autoAlpha: 0, y: full ? -16 : 0, duration: 2, ease: "power2.in" },
        outAt,
      );
    }
  };

  // Scene 1: the opening text leaves before the turn.
  const hero = scene("1");
  if (hero) {
    tl.to(
      hero,
      { autoAlpha: 0, y: full ? -22 : 0, duration: 4, ease: "power2.in" },
      9,
    );
  }

  show("2", 20, 26); // the brand line, after the bottle has turned
  show("3a", 33, 38); // macro captions, one at a time
  show("3b", 41, 45);
  show("4a", 51, 55.5); // ingredients, one at a time, pinned to the bottle
  show("4b", 58, 62);
  show("4c", 64.5, 68.5);
  show("5", 90, null); // only once the screen is ivory

  // Skip links leave once the story is under way. On phones that is almost at once.
  const controls = root.querySelector<HTMLElement>("[data-controls]");
  if (controls)
    tl.to(controls, { autoAlpha: 0, duration: 3 }, compact ? 5 : 48);

  // Vignette, grain and bramble fade as the screen washes to ivory.
  const atmosphere = root.querySelectorAll<HTMLElement>("[data-fade-out]");
  if (atmosphere.length) tl.to(atmosphere, { opacity: 0, duration: 14 }, 70);

  if (full) {
    // Slow parallax on the bramble silhouettes.
    root.querySelectorAll<HTMLElement>("[data-bramble]").forEach((element) => {
      const speed = Number(element.dataset.speed ?? 0);
      tl.fromTo(
        element,
        { yPercent: 0 },
        { yPercent: speed, duration: 100, ease: "none" },
        0,
      );
    });

    // Start from a known pose, so switching layout never leaves a stale camera.
    gsap.set(rig, {
      fov: 30,
      bottleX: 0,
      bottleRotY: 0.35,
      lift: 0,
      dropGrow: 0,
      dropFall: 0,
      ripple: 0,
      wash: 0,
      ...(compact
        ? { camZ: HERO.camZ, camY: HERO.camY, lookY: HERO.lookY }
        : { camZ: 9.8, camY: 2.1, lookY: 1.95 }),
    });

    if (compact) {
      // The bottle stays on the centre line. Only the camera and the turn change.
      tl.to(
        rig,
        { ...TURN, bottleRotY: 5.73, duration: 16, ease: "power2.inOut" },
        12,
      );
      tl.to(
        rig,
        { ...GLASS, bottleRotY: 6.2, duration: 10, ease: "power2.inOut" },
        28,
      );
      tl.to(
        rig,
        { ...CAP, bottleRotY: 6.63, duration: 8, ease: "power2.inOut" },
        38,
      );
      tl.to(
        rig,
        { ...HERO, bottleRotY: Math.PI * 2, duration: 6, ease: "power2.inOut" },
        46,
      );

      // The camera eases back as the dropper rises, so it never leaves the screen.
      tl.to(rig, { ...LIFTED, duration: 8, ease: "power2.inOut" }, 54);
      tl.to(rig, { lift: 1, duration: 6, ease: "power2.inOut" }, 54);
      tl.to(rig, { dropGrow: 1, duration: 2.5, ease: "power1.out" }, 62);
      tl.to(rig, { dropFall: 1, duration: 3.5, ease: "power2.in" }, 64.5);

      tl.to(rig, { ripple: 1, duration: 16, ease: "power2.out" }, 68);
      tl.to(
        rig,
        {
          ...RIPPLE,
          camY: RIPPLE.lookY + 1.8,
          duration: 16,
          ease: "sine.inOut",
        },
        68,
      );
      tl.to(rig, { wash: 1, duration: 18, ease: "power2.inOut" }, 72);
    } else {
      // Scene 2: the bottle glides to the left, then the caption arrives.
      tl.to(rig, { bottleX: -1.25, duration: 9, ease: "power3.inOut" }, 12);
      tl.to(
        rig,
        { bottleRotY: 5.73, camZ: 9.2, duration: 16, ease: "power2.inOut" },
        12,
      );

      // Scene 3: the camera moves close to the glass and the gold collar.
      tl.to(
        rig,
        {
          camZ: 3.5,
          camY: 2.62,
          lookY: 2.5,
          fov: 26,
          bottleX: -0.15,
          bottleRotY: 6.63,
          duration: 18,
          ease: "power2.inOut",
        },
        28,
      );

      // Pull back to the whole bottle.
      tl.to(
        rig,
        {
          camZ: 10.6,
          camY: 2.5,
          lookY: 2.3,
          fov: 30,
          bottleX: 0,
          bottleRotY: Math.PI * 2,
          duration: 6,
          ease: "power2.inOut",
        },
        46,
      );

      // Scene 4: lift the dropper, form the drop, let it fall.
      tl.to(rig, { lift: 1, duration: 6, ease: "power2.inOut" }, 54);
      tl.to(rig, { dropGrow: 1, duration: 2.5, ease: "power1.out" }, 62);
      tl.to(rig, { dropFall: 1, duration: 3.5, ease: "power2.in" }, 64.5);

      // Scene 5: rings spread, the camera looks down, the screen washes to ivory.
      tl.to(rig, { ripple: 1, duration: 16, ease: "power2.out" }, 68);
      tl.to(
        rig,
        { camY: 3.4, lookY: 0.6, camZ: 9.5, duration: 16, ease: "sine.inOut" },
        68,
      );
      tl.to(rig, { wash: 1, duration: 18, ease: "power2.inOut" }, 72);
    }
  } else {
    // Reduced motion: the screen simply fades to ivory.
    const wash = root.querySelector<HTMLElement>("[data-wash]");
    if (wash)
      tl.fromTo(wash, { autoAlpha: 0 }, { autoAlpha: 1, duration: 16 }, 72);
  }

  // Make the timeline exactly 100 long.
  tl.to({}, { duration: 0 }, 100);

  return tl;
}

/**
 * The ivory wash. It spreads from the point where the drop lands. The edge
 * wobbles like liquid while it spreads, then settles as it covers the screen.
 * It is an ordinary layer above the 3D scene, so it never depends on WebGL.
 */
export function createWashUpdater(
  stage: HTMLElement,
  wash: HTMLElement,
  rig: StoryRig,
) {
  const POINTS = 56;
  let last = "";

  return (time: number) => {
    if (rig.wash <= 0.001) {
      if (last !== "hidden") {
        wash.style.visibility = "hidden";
        wash.style.clipPath = "";
        last = "hidden";
      }
      return;
    }

    wash.style.visibility = "visible";

    // Fully covered: no need to draw an edge.
    if (rig.wash >= 0.995) {
      if (last !== "full") {
        wash.style.clipPath = "none";
        last = "full";
      }
      return;
    }

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const cx = rig.impactX * width;
    const cy = rig.impactY * height;
    const reach = Math.hypot(
      Math.max(cx, width - cx),
      Math.max(cy, height - cy),
    );
    const radius = rig.wash * reach * 1.25;

    // The wobble builds up quickly, then fades away as the wash settles.
    const settle = 1 - Math.min(1, Math.max(0, (rig.wash - 0.8) / 0.2));
    const wobble = Math.min(1, rig.wash * 5) * settle;

    const points: string[] = [];

    for (let i = 0; i < POINTS; i++) {
      const angle = (i / POINTS) * Math.PI * 2;
      const r =
        radius *
        (1 +
          wobble *
            (0.07 * Math.sin(3 * angle + time * 0.9) +
              0.045 * Math.sin(5 * angle - time * 0.7) +
              0.03 * Math.sin(9 * angle + time * 1.3)));

      points.push(
        `${(cx + Math.cos(angle) * r).toFixed(1)}px ${(cy + Math.sin(angle) * r).toFixed(1)}px`,
      );
    }

    wash.style.clipPath = `polygon(${points.join(",")})`;
    last = "polygon";
  };
}

// On phones each ingredient gets a small name tag beside the bottle.
// Two sit on the right of the bottle and the dropper's one sits on the left.
const TAG_SIDES = ["right", "right", "left"] as const;
const TAG_WIDTH = 104;
const TAG_REACH = 30;

/**
 * Keeps the gold ingredient markers joined to the bottle. The 3D scene projects
 * three points on the bottle onto the screen. On wide screens a line runs from the
 * text to the point. On phones a short line runs from the point to a name tag,
 * so nothing ever crosses the bottle label.
 */
export function createLeaderUpdater(
  stage: HTMLElement,
  rig: StoryRig,
  compact: boolean,
) {
  const parts = [0, 1, 2].map((index) => ({
    line: stage.querySelector<SVGLineElement>(`[data-leader-line="${index}"]`),
    dot: stage.querySelector<SVGCircleElement>(`[data-leader-dot="${index}"]`),
    halo: stage.querySelector<SVGCircleElement>(
      `[data-leader-halo="${index}"]`,
    ),
    text: stage.querySelector<HTMLElement>(`[data-leader-text="${index}"]`),
    tag: stage.querySelector<HTMLElement>(`[data-leader-tag="${index}"]`),
  }));

  return () => {
    // Only while the ingredient scenes are on screen.
    if (rig.progress < 46 || rig.progress > 73) return;

    const bounds = stage.getBoundingClientRect();

    parts.forEach((part, index) => {
      if (!part.line || !part.dot || !part.halo) return;

      const anchor = rig.anchors[index];
      const ax = anchor.x * bounds.width;
      const ay = anchor.y * bounds.height;

      let sx: number;
      let sy: number;

      if (compact) {
        const side = TAG_SIDES[index];

        // The line leaves the bottle and ends at the tag, kept inside the screen.
        sx = ax + (side === "right" ? TAG_REACH : -TAG_REACH);
        sy = ay - 20;

        if (part.tag) {
          const left =
            side === "right"
              ? Math.min(sx + 8, bounds.width - 16 - TAG_WIDTH)
              : Math.max(sx - 8, 16 + TAG_WIDTH) - TAG_WIDTH;

          part.tag.style.textAlign = side === "right" ? "left" : "right";
          part.tag.style.transform = `translate(${left.toFixed(1)}px, ${sy.toFixed(1)}px) translateY(-50%)`;
        }

        // On phones the line starts at the bottle and ends at the tag.
        part.line.setAttribute("x1", ax.toFixed(1));
        part.line.setAttribute("y1", ay.toFixed(1));
        part.line.setAttribute("x2", sx.toFixed(1));
        part.line.setAttribute("y2", sy.toFixed(1));
      } else {
        if (!part.text) return;

        const box = part.text.getBoundingClientRect();
        const onLeft =
          box.left + box.width / 2 < bounds.left + bounds.width / 2;

        sx =
          (onLeft ? box.right : box.left) - bounds.left + (onLeft ? 16 : -16);
        sy = box.top - bounds.top + 10;

        part.line.setAttribute("x1", sx.toFixed(1));
        part.line.setAttribute("y1", sy.toFixed(1));
        part.line.setAttribute("x2", ax.toFixed(1));
        part.line.setAttribute("y2", ay.toFixed(1));
      }

      part.dot.setAttribute("cx", ax.toFixed(1));
      part.dot.setAttribute("cy", ay.toFixed(1));
      part.halo.setAttribute("cx", ax.toFixed(1));
      part.halo.setAttribute("cy", ay.toFixed(1));
    });
  };
}
