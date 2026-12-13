import * as THREE from "three";

// Draws bottle labels on a canvas using the site fonts. Browser only.
export type LabelSpec = {
  /** Product name, one string per line. */
  lines: string[];
  /** Small caps line, for example "GEL CLEANSER". */
  kind: string;
  /** For example "150 ML". */
  size: string;
  theme: "dark" | "light";
  /** Width divided by height of the surface the label wraps onto. */
  aspect: number;
};

const FALLBACK_DISPLAY = "Georgia, 'Times New Roman', serif";
const FALLBACK_SANS = "Arial, Helvetica, sans-serif";

const THEMES = {
  dark: {
    top: "#1c0b19",
    bottom: "#2b0f29",
    rule: "#c9a96a",
    brand: "#c9a96a",
    name: "#f5efe4",
    small: "#c9a96a",
  },
  light: {
    top: "#f5efe4",
    bottom: "#e9dfcf",
    rule: "#c9a96a",
    brand: "#8e2c55",
    name: "#1c0b19",
    small: "#4a1942",
  },
} as const;

type SpacedContext = CanvasRenderingContext2D & { letterSpacing: string };

type TextOptions = {
  y: number;
  size: number;
  weight: number;
  italic?: boolean;
  spacingEm: number;
  color: string;
  maxWidth: number;
};

export function createLabelTexture(spec: LabelSpec) {
  const width = 1024;
  const height = Math.round(width / spec.aspect);
  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d") as SpacedContext;
  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const theme = THEMES[spec.theme];

  function drawText(text: string, family: string, options: TextOptions) {
    let size = options.size;

    const apply = (value: number) => {
      ctx.font = `${options.italic ? "italic " : ""}${options.weight} ${value}px ${family}`;
      ctx.letterSpacing = `${(options.spacingEm * value).toFixed(1)}px`;
    };

    apply(size);

    const measured = ctx.measureText(text).width;

    if (measured > options.maxWidth) {
      size = Math.floor(size * (options.maxWidth / measured));
      apply(size);
    }

    ctx.fillStyle = options.color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Letter spacing adds space after the last letter, so nudge to stay centred.
    ctx.fillText(text, width / 2 + (options.spacingEm * size) / 2, options.y);
    ctx.letterSpacing = "0px";
  }

  function draw(display: string, sans: string) {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, theme.top);
    gradient.addColorStop(1, theme.bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const pad = Math.round(width * 0.04);

    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 4;
    ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad * 1.6, pad * 1.6, width - pad * 3.2, height - pad * 3.2);

    const small = Math.round(Math.min(width * 0.052, height * 0.075));
    const maxWidth = width - pad * 5;

    drawText("BRAMBLE & BALM", sans, {
      y: height * 0.15,
      size: small,
      weight: 500,
      spacingEm: 0.22,
      color: theme.brand,
      maxWidth,
    });

    const nameSize = Math.min(
      width * 0.2,
      (height * 0.4) / spec.lines.length / 1.05,
    );
    const lineHeight = nameSize * 1.05;
    const firstY =
      height * 0.47 - (lineHeight * spec.lines.length) / 2 + lineHeight / 2;

    spec.lines.forEach((line, index) => {
      drawText(line, display, {
        y: firstY + index * lineHeight,
        size: nameSize,
        weight: 400,
        italic: true,
        spacingEm: 0,
        color: theme.name,
        maxWidth,
      });
    });

    drawText(spec.kind, sans, {
      y: height * 0.76,
      size: small,
      weight: 500,
      spacingEm: 0.26,
      color: theme.small,
      maxWidth,
    });

    drawText(`${spec.size} · CONCEPT`, sans, {
      y: height * 0.87,
      size: Math.round(small * 0.85),
      weight: 400,
      spacingEm: 0.14,
      color: theme.name,
      maxWidth,
    });

    texture.needsUpdate = true;
  }

  draw(FALLBACK_DISPLAY, FALLBACK_SANS);

  return { texture, draw };
}
