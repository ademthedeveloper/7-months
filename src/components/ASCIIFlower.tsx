import { useEffect, useRef } from "react";
import { RotateCcw } from "lucide-react";
import {
  Scene,
  asciiFrame,
  LOOP_TOTAL,
  type AsciiFrame,
  type ViewConfig,
} from "../lib/flower";

const FONT = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

/**
 * Frame the portrait flower inside any screen without distorting it.
 * Landscape screens fit it to the height; portrait screens fit the width.
 */
function computeView(W: number, H: number): ViewConfig {
  const aspect = W / H;
  const FLOWER_W = 1.3;
  const FLOWER_H = 1.9;
  const CENTER_Y = -0.1;

  let ySpan: number;
  let viewWidth: number;
  if (aspect >= FLOWER_W / FLOWER_H) {
    ySpan = FLOWER_H;
    viewWidth = ySpan * aspect;
  } else {
    viewWidth = FLOWER_W;
    ySpan = viewWidth / aspect;
  }
  // very wide screens: crop the stems rather than shrinking the bloom
  if (viewWidth > 2.7) {
    viewWidth = 2.7;
    ySpan = viewWidth / aspect;
  }
  const yTop = Math.max(CENTER_Y + ySpan / 2, 0.8);
  return { viewWidth, ySpan, yTop };
}

/**
 * The signature chapter. The original Python flower, running live,
 * drawn as REAL ASCII text (one monospace character per cell) — not
 * a canvas painting, not an SVG, not an image.
 */
export default function ASCIIFlower({ message }: { message: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const preRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(0);
  const replayRef = useRef<() => void>(() => {});

  useEffect(() => {
    const host = hostRef.current;
    const pre = preRef.current;
    if (!host || !pre) return;

    let scene: Scene | null = null;
    let spans: HTMLSpanElement[] = [];
    let segs = 8;
    let raf = 0;
    let disposed = false;
    let last = performance.now();
    let acc = 0;
    let resizeTimer: number | undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paint = (frame: AsciiFrame) => {
      for (let i = 0; i < spans.length; i++) {
        const el = spans[i];
        const t = frame.texts[i] ?? "";
        if (el.textContent !== t) el.textContent = t;
        const c = frame.colors[i] ?? "#000";
        if (el.style.color !== c) el.style.color = c;
      }
    };

    const build = () => {
      const W = host.clientWidth;
      const H = host.clientHeight;
      if (W < 60 || H < 60) return;

      // pick a character size so the grid stays light enough to animate
      const target = W < 700 ? 7000 : 18000;
      const fs = Math.min(15, Math.max(8, Math.sqrt((W * H) / (0.6 * target))));
      const mctx = document.createElement("canvas").getContext("2d");
      let cellW = fs * 0.6;
      if (mctx) {
        mctx.font = `600 ${fs}px ${FONT}`;
        cellW = mctx.measureText("0").width || cellW;
      }
      const cellH = fs;
      const cols = Math.max(24, Math.floor(W / cellW));
      const rows = Math.max(24, Math.floor(H / cellH));
      const gridW = cols * cellW;
      const gridH = rows * cellH;

      scene = new Scene(gridW, gridH, cellW, cellH, computeView(gridW, gridH));

      pre.textContent = "";
      pre.style.fontSize = `${fs}px`;
      pre.style.lineHeight = `${cellH}px`;
      pre.style.width = `${gridW}px`;
      pre.style.height = `${gridH}px`;

      const probe = asciiFrame(scene, 9, 8);
      segs = probe.segsPerRow;

      spans = [];
      const frag = document.createDocumentFragment();
      for (let r = 0; r < rows; r++) {
        const line = document.createElement("div");
        line.style.whiteSpace = "pre";
        line.style.height = `${cellH}px`;
        for (let s = 0; s < segs; s++) {
          const span = document.createElement("span");
          span.style.whiteSpace = "pre";
          line.appendChild(span);
          spans.push(span);
        }
        frag.appendChild(line);
      }
      pre.appendChild(frag);
      paint(probe);
    };

    const loop = (now: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      timeRef.current = (timeRef.current + dt) % LOOP_TOTAL;
      acc += dt;
      if (acc < 1 / 24) return;
      acc = 0;
      if (scene) paint(asciiFrame(scene, timeRef.current, segs));
    };

    replayRef.current = () => {
      timeRef.current = 0;
      if (scene) paint(asciiFrame(scene, 0, segs));
    };

    build();
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) build();
      });
    }
    if (!reduced) raf = requestAnimationFrame(loop);

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 260);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#040203]">
      {/* burgundy ambient light behind the text */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 42%, rgba(84,27,42,0.55), rgba(4,2,3,0) 72%)",
        }}
      />
      {/* the ASCII grid fills the screen edge to edge */}
      <div
        ref={hostRef}
        className="absolute inset-0 flex items-center justify-center"
        aria-hidden
      >
        <div
          ref={preRef}
          className="m-0 select-none overflow-hidden font-mono font-semibold"
          style={{
            whiteSpace: "pre",
            textShadow: "0 0 14px rgba(255,130,180,0.10)",
            fontFamily: FONT,
          }}
        />
      </div>

      {/* readable label for assistive tech */}
      <p className="sr-only">
        An ASCII flower, drawn character by character from code, growing and
        swaying in real time.
      </p>

      {/* scrims keep the navigation legible over the text */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#040203] via-[#040203]/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040203] via-[#040203]/80 to-transparent" />

      <div className="absolute inset-x-0 bottom-16 flex flex-col items-center gap-3 px-5">
        <p className="text-center font-display text-xl italic text-[#d6bd85] sm:text-2xl">
          {message}
        </p>
        <button
          onClick={() => replayRef.current()}
          aria-label="Replay the flower animation from the start"
          className="group flex items-center gap-2 border border-[#c3a46a]/30 px-3 py-1.5 font-mono text-[9px] tracking-[0.3em] text-[#c3a46a]/80 transition-colors hover:border-[#c3a46a]/70 hover:text-[#c3a46a]"
        >
          <RotateCcw
            size={11}
            className="transition-transform duration-500 group-hover:-rotate-180"
          />
          REPLAY
        </button>
      </div>
    </div>
  );
}
