import * as THREE from "three";

// Draws a gold-foil label on a transparent canvas, so the type looks printed
// straight onto the glass. Browser only.
const FALLBACK_DISPLAY = "Georgia, 'Times New Roman', serif";
const FALLBACK_SANS = "Arial, Helvetica, sans-serif";

type SpacedContext = CanvasRenderingContext2D & { letterSpacing: string };

type TextOptions = {
  y: number;
  size: number;
  weight: number;
  italic?: boolean;
  spacingEm: number;
  color: string;
};

export function createFoilTexture(aspect: number) {
  const width = 1400;
  const height = Math.round(width / aspect);
  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d") as SpacedContext;
  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  function text(value: string, family: string, options: TextOptions) {
    ctx.font = `${options.italic ? "italic " : ""}${options.weight} ${options.size}px ${family}`;
    ctx.letterSpacing = `${(options.spacingEm * options.size).toFixed(1)}px`;
    ctx.fillStyle = options.color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Letter spacing adds space after the last letter, so nudge to stay centred.
    ctx.fillText(
      value,
      width / 2 + (options.spacingEm * options.size) / 2,
      options.y,
    );
    ctx.letterSpacing = "0px";
  }

  function draw(display: string, sans: string) {
    ctx.clearRect(0, 0, width, height);

    const gold = "#e0c88f";

    // Two fine rules with a small diamond in the middle of each.
    ctx.strokeStyle = gold;
    ctx.fillStyle = gold;
    ctx.lineWidth = 3;

    [height * 0.1, height * 0.9].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(width * 0.3, y);
      ctx.lineTo(width * 0.7, y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(width / 2, y - 10);
      ctx.lineTo(width / 2 + 10, y);
      ctx.lineTo(width / 2, y + 10);
      ctx.lineTo(width / 2 - 10, y);
      ctx.closePath();
      ctx.fill();
    });

    text("BRAMBLE & BALM", sans, {
      y: height * 0.23,
      size: height * 0.05,
      weight: 500,
      spacingEm: 0.3,
      color: gold,
    });

    text("Blackberry Dew", display, {
      y: height * 0.46,
      size: Math.min(width * 0.085, height * 0.2),
      weight: 400,
      italic: true,
      spacingEm: 0,
      color: "#f0dca8",
    });

    text("SERUM", sans, {
      y: height * 0.65,
      size: height * 0.06,
      weight: 500,
      spacingEm: 0.55,
      color: gold,
    });

    text("30 ML  ·  CONCEPT", sans, {
      y: height * 0.79,
      size: height * 0.045,
      weight: 400,
      spacingEm: 0.2,
      color: "#f5efe4",
    });

    texture.needsUpdate = true;
  }

  draw(FALLBACK_DISPLAY, FALLBACK_SANS);

  return { texture, draw };
}
