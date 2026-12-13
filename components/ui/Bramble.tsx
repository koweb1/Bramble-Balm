// Faint bramble silhouettes for the home story. Drawn once, in the brand
// colours, and kept very low in contrast so they feel like depth, not decoration.
type Variant = "ground" | "corner";

type Point = { x: number; y: number };
type Shape = { key: string; d: string; transform: string; fill: string };
type Berry = { key: string; x: number; y: number };
type Branch = {
  viewBox: string;
  stem: string;
  stemWidth: number;
  shapes: Shape[];
  berries: Berry[];
};

const LEAF = "M0 0 C 8 -9 26 -10 40 0 C 26 10 8 9 0 0 Z";
const THORN = "M0 0 L6 -1.5 L1 -10 Z";
const DRUPELETS = [
  [0, 0],
  [8, 3],
  [-8, 3],
  [4, -7],
  [-4, -7],
  [0, 10],
  [9, -3],
] as const;

function seeded(seed: number) {
  let state = seed;

  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function cubic(a: Point, b: Point, c: Point, d: Point, t: number): Point {
  const u = 1 - t;

  return {
    x:
      u * u * u * a.x +
      3 * u * u * t * b.x +
      3 * u * t * t * c.x +
      t * t * t * d.x,
    y:
      u * u * u * a.y +
      3 * u * u * t * b.y +
      3 * u * t * t * c.y +
      t * t * t * d.y,
  };
}

function cubicTangent(
  a: Point,
  b: Point,
  c: Point,
  d: Point,
  t: number,
): Point {
  const u = 1 - t;

  return {
    x:
      3 * u * u * (b.x - a.x) +
      6 * u * t * (c.x - b.x) +
      3 * t * t * (d.x - c.x),
    y:
      3 * u * u * (b.y - a.y) +
      6 * u * t * (c.y - b.y) +
      3 * t * t * (d.y - c.y),
  };
}

function build(variant: Variant): Branch {
  const config =
    variant === "ground"
      ? {
          viewBox: "0 0 800 300",
          points: [
            { x: -30, y: 250 },
            { x: 200, y: 170 },
            { x: 480, y: 300 },
            { x: 830, y: 190 },
          ],
          seed: 7,
        }
      : {
          viewBox: "0 0 400 520",
          points: [
            { x: 430, y: -20 },
            { x: 320, y: 140 },
            { x: 390, y: 300 },
            { x: 230, y: 500 },
          ],
          seed: 21,
        };

  const [a, b, c, d] = config.points;
  const random = seeded(config.seed);
  const shapes: Shape[] = [];
  const berries: Berry[] = [];
  let side = 1;

  for (let i = 0; i < 15; i++) {
    const t = 0.06 + i * 0.062;
    const point = cubic(a, b, c, d, t);
    const tangent = cubicTangent(a, b, c, d, t);
    const length = Math.hypot(tangent.x, tangent.y) || 1;
    const angle = (Math.atan2(tangent.y, tangent.x) * 180) / Math.PI;
    const size = 0.7 + random() * 0.6;
    const origin = `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`;

    shapes.push({
      key: `leaf-${i}`,
      d: LEAF,
      transform: `${origin} rotate(${(angle + side * (48 + random() * 20)).toFixed(1)}) scale(${size.toFixed(2)})`,
      fill: i % 2 ? "#34152f" : "#2a1027",
    });

    if (i % 2 === 0) {
      shapes.push({
        key: `thorn-${i}`,
        d: THORN,
        transform: `${origin} rotate(${(angle - side * 80).toFixed(1)})`,
        fill: "#2a1027",
      });
    }

    if (i % 5 === 2) {
      berries.push({
        key: `berry-${i}`,
        x: point.x + (-tangent.y / length) * 16 * side,
        y: point.y + (tangent.x / length) * 16 * side,
      });
    }

    side *= -1;
  }

  return {
    viewBox: config.viewBox,
    stem: `M${a.x} ${a.y} C ${b.x} ${b.y} ${c.x} ${c.y} ${d.x} ${d.y}`,
    stemWidth: 4,
    shapes,
    berries,
  };
}

const BRANCHES: Record<Variant, Branch> = {
  ground: build("ground"),
  corner: build("corner"),
};

export default function Bramble({
  variant,
  className = "",
}: {
  variant: Variant;
  className?: string;
}) {
  const branch = BRANCHES[variant];

  return (
    <svg
      viewBox={branch.viewBox}
      preserveAspectRatio={
        variant === "ground" ? "xMidYMax slice" : "xMaxYMin slice"
      }
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d={branch.stem}
        fill="none"
        stroke="#2a1027"
        strokeWidth={branch.stemWidth}
        strokeLinecap="round"
      />
      {branch.shapes.map((shape) => (
        <path
          key={shape.key}
          d={shape.d}
          transform={shape.transform}
          fill={shape.fill}
        />
      ))}
      {branch.berries.map((berry) => (
        <g
          key={berry.key}
          transform={`translate(${berry.x.toFixed(1)} ${berry.y.toFixed(1)})`}
        >
          {DRUPELETS.map(([dx, dy], index) => (
            <circle key={index} cx={dx} cy={dy} r="5.4" fill="#4a1236" />
          ))}
          <circle cx="-3" cy="-3" r="2" fill="#8e2c55" opacity="0.35" />
        </g>
      ))}
    </svg>
  );
}
