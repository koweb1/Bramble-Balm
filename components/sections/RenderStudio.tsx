"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import ProductBottle from "@/components/sections/ProductBottles";
import Button from "@/components/ui/Button";
import { products } from "@/data/products";
import { BOTTLE_SPECS } from "@/utils/bottle-specs";

type View = "front" | "angled" | "texture";

const VIEWS: View[] = ["front", "angled", "texture"];
const SLUGS = products.map((product) => product.slug);

type CaptureApi = {
  gl: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.Camera;
};

// Minimal types for the browser's folder access, which is not in every TypeScript version.
type WritableHandle = {
  write(data: Blob): Promise<void>;
  close(): Promise<void>;
};
type FileHandle = { createWritable(): Promise<WritableHandle> };
type DirHandle = {
  getDirectoryHandle(
    name: string,
    options?: { create?: boolean },
  ): Promise<DirHandle>;
  getFileHandle(
    name: string,
    options?: { create?: boolean },
  ): Promise<FileHandle>;
};
type DirPicker = (options?: { mode?: "readwrite" }) => Promise<DirHandle>;

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function waitFrames(count: number) {
  return new Promise<void>((resolve) => {
    const step = (left: number) => {
      if (left <= 0) resolve();
      else requestAnimationFrame(() => step(left - 1));
    };
    step(count);
  });
}

/* ---------- The 3D studio ---------- */

function Backdrop() {
  // A plum glow, matching the cards where the images are shown.
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 640;

    const ctx = canvas.getContext("2d");

    if (ctx) {
      const gradient = ctx.createRadialGradient(256, 290, 20, 256, 320, 430);
      gradient.addColorStop(0, "#6a2a62");
      gradient.addColorStop(0.55, "#3a1334");
      gradient.addColorStop(1, "#1c0b19");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 512, 640);
    }

    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    return result;
  }, []);

  return <primitive object={texture} attach="background" />;
}

type StudioSceneProps = {
  slug: string;
  view: View;
  onApi: (api: CaptureApi) => void;
};

function StudioScene({ slug, view, onApi }: StudioSceneProps) {
  const { gl, scene, camera } = useThree();
  const group = useRef<THREE.Group>(null);
  const spec = BOTTLE_SPECS[slug];
  const reported = useRef(false);

  useFrame(() => {
    if (!reported.current) {
      reported.current = true;
      onApi({ gl, scene, camera });
    }

    if (!spec) return;

    const cam = camera as THREE.PerspectiveCamera;
    const centerY = spec.height / 2;

    if (view === "texture") {
      cam.fov = 24;
      cam.position.set(
        spec.macroDist * 0.22,
        spec.macroY + 0.18,
        spec.macroDist,
      );
      cam.lookAt(0, spec.macroY, 0);
    } else {
      cam.fov = 26;
      const distance =
        (spec.height * 1.36) / 2 / Math.tan(THREE.MathUtils.degToRad(13));
      const angled = view === "angled";

      cam.position.set(
        angled ? distance * 0.12 : 0,
        centerY + (angled ? spec.height * 0.1 : 0.05),
        distance,
      );
      cam.lookAt(0, centerY, 0);
    }

    cam.updateProjectionMatrix();

    if (group.current) {
      group.current.rotation.y =
        view === "angled" ? -0.62 : view === "texture" ? 0.3 : 0;
    }
  });

  return (
    <>
      <Backdrop />
      <ambientLight intensity={0.2} />
      <directionalLight position={[3, 5, 5]} intensity={1.1} color="#ffe9c9" />
      <pointLight
        position={[-4, 2, -3]}
        intensity={30}
        color="#8e2c55"
        distance={14}
        decay={2}
      />

      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#12060f"]} />
        <Lightformer
          form="rect"
          intensity={3}
          color="#fff0dc"
          position={[-4.5, 1.5, 2]}
          rotation={[0, Math.PI * 0.4, 0]}
          scale={[1.4, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#e6c98a"
          position={[4.5, 1.5, 1]}
          rotation={[0, -Math.PI * 0.4, 0]}
          scale={[1, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#ffffff"
          position={[0, 6, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          color="#8e2c55"
          position={[0, 1, -6]}
          scale={6}
        />
      </Environment>

      <group ref={group}>
        <ProductBottle key={slug} slug={slug} />
      </group>

      <ContactShadows
        position={[0, 0.002, 0]}
        scale={9}
        blur={2.2}
        far={2.5}
        opacity={0.55}
        color="#000000"
      />
    </>
  );
}

/* ---------- The page UI ---------- */

export default function RenderStudio() {
  const apiRef = useRef<CaptureApi | null>(null);
  const [current, setCurrent] = useState<{ slug: string; view: View }>({
    slug: SLUGS[0],
    view: "front",
  });
  const [status, setStatus] = useState("Ready.");
  const [busy, setBusy] = useState(false);

  const handleApi = useCallback((api: CaptureApi) => {
    apiRef.current = api;
  }, []);

  async function renderTo(slug: string, view: View): Promise<Blob> {
    setCurrent({ slug, view });

    // Give React, the label fonts and the lighting time to settle.
    await delay(700);
    await waitFrames(3);

    const api = apiRef.current;

    if (!api)
      throw new Error("The 3D view is not ready yet. Try again in a moment.");

    api.gl.render(api.scene, api.camera);

    return new Promise<Blob>((resolve, reject) => {
      api.gl.domElement.toBlob(
        (blob) =>
          blob
            ? resolve(blob)
            : reject(new Error("Could not capture the image.")),
        "image/webp",
        0.92,
      );
    });
  }

  async function saveToFolder() {
    const picker = (window as unknown as { showDirectoryPicker?: DirPicker })
      .showDirectoryPicker;

    if (!picker) {
      setStatus(
        "This browser cannot save to a folder. Use Chrome or Edge, or use Download all.",
      );
      return;
    }

    let publicDir: DirHandle;

    try {
      publicDir = await picker.call(window, { mode: "readwrite" });
    } catch {
      setStatus("Folder selection cancelled.");
      return;
    }

    setBusy(true);

    try {
      await document.fonts.ready;

      const productsDir = await publicDir.getDirectoryHandle("products", {
        create: true,
      });
      let saved = 0;

      for (const slug of SLUGS) {
        const dir = await productsDir.getDirectoryHandle(slug, {
          create: true,
        });

        for (const view of VIEWS) {
          setStatus(`Rendering ${slug} / ${view}…`);

          const blob = await renderTo(slug, view);

          if (blob.type !== "image/webp") {
            throw new Error(
              "This browser cannot create WebP images. Use Chrome or Edge.",
            );
          }

          const file = await dir.getFileHandle(`${view}.webp`, {
            create: true,
          });
          const writable = await file.createWritable();

          await writable.write(blob);
          await writable.close();
          saved += 1;
        }
      }

      setStatus(`Done. Saved ${saved} images into public/products/.`);
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function downloadAll() {
    setBusy(true);

    try {
      await document.fonts.ready;

      for (const slug of SLUGS) {
        for (const view of VIEWS) {
          setStatus(`Rendering ${slug} / ${view}…`);

          const blob = await renderTo(slug, view);
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");

          link.href = url;
          link.download = `${slug}__${view}.webp`;
          link.click();

          await delay(400);
          URL.revokeObjectURL(url);
        }
      }

      setStatus(
        "Done. Move each file to public/products/<product-slug>/ and rename it to front.webp, angled.webp or texture.webp.",
      );
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-8">
      <h1 className="text-4xl">Render studio</h1>
      <p className="mt-3 max-w-2xl text-noir/80">
        Development only. This photographs the six bottles from three angles and
        saves the images the shop uses. Press{" "}
        <strong>Save all to folder</strong>, then choose your project&rsquo;s{" "}
        <code>public</code> folder. Use Chrome or Edge on a desktop.
      </p>

      <div className="mt-8 grid gap-10 md:grid-cols-[450px_1fr]">
        <div className="relative aspect-[4/5] w-[450px] max-w-none overflow-hidden bg-noir">
          <Canvas
            dpr={2}
            gl={{ preserveDrawingBuffer: true, antialias: true }}
            camera={{ position: [0, 1.7, 9], fov: 26, near: 0.1, far: 60 }}
          >
            <Suspense fallback={null}>
              <StudioScene
                slug={current.slug}
                view={current.view}
                onApi={handleApi}
              />
            </Suspense>
          </Canvas>
        </div>

        <div className="space-y-6">
          <div>
            <label htmlFor="studio-product" className="text-sm font-medium">
              Preview product
            </label>
            <select
              id="studio-product"
              value={current.slug}
              disabled={busy}
              onChange={(event) =>
                setCurrent((now) => ({ ...now, slug: event.target.value }))
              }
              className="mt-2 h-12 w-full rounded-lg border border-noir/30 bg-transparent px-4"
            >
              {SLUGS.map((slug) => (
                <option key={slug} value={slug}>
                  {slug}
                </option>
              ))}
            </select>
          </div>

          <div
            role="group"
            aria-label="Preview angle"
            className="flex flex-wrap gap-2"
          >
            {VIEWS.map((view) => (
              <button
                key={view}
                type="button"
                disabled={busy}
                aria-pressed={current.view === view}
                onClick={() => setCurrent((now) => ({ ...now, view }))}
                className={`h-11 rounded-full border px-5 text-sm capitalize ${
                  current.view === view
                    ? "border-noir bg-noir text-ivory"
                    : "border-noir/30 hover:border-noir"
                }`}
              >
                {view}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={saveToFolder} disabled={busy}>
              Save all to folder
            </Button>
            <Button variant="outline" onClick={downloadAll} disabled={busy}>
              Download all
            </Button>
          </div>

          <p role="status" className="text-sm text-noir/80">
            {status}
          </p>
        </div>
      </div>
    </div>
  );
}
