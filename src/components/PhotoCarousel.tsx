import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Photograph } from "../data/content";

export default function PhotoCarousel({
  photos,
  onOpen,
}: {
  photos: Photograph[];
  onOpen: (i: number) => void;
}) {
  const [[index, dir], setState] = useState<[number, number]>([0, 0]);
  const photo = photos[index];
  const touchX = useRef<number | null>(null);

  const go = useCallback(
    (d: number) => setState(([i]) => [(i + d + photos.length) % photos.length, d]),
    [photos.length]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const variants = {
    enter: (d: number) => ({ x: d >= 0 ? 90 : -90, opacity: 0, scale: 0.96 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (d: number) => ({ x: d >= 0 ? -90 : 90, opacity: 0, scale: 0.96 }),
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-5 px-3">
      <div className="relative flex w-full max-w-md items-center justify-center">
        <button
          onClick={() => go(-1)}
          aria-label="Previous photograph"
          className="absolute -left-1 z-20 flex h-10 w-10 items-center justify-center text-burgundy/60 transition-colors hover:text-burgundy sm:-left-3"
        >
          <ChevronLeft size={28} />
        </button>

        <div
          className="relative w-full overflow-hidden py-2"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.div
              key={photo.id}
              custom={dir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => onOpen(index)}
              className="polaroid-shadow-lg mx-auto w-[82%] cursor-pointer bg-[#fdfbf7] p-3 pb-0"
            >
              <div className="overflow-hidden bg-paper" style={{ aspectRatio: photo.aspect }}>
                <img
                  src={photo.src}
                  alt={photo.caption || "untitled photograph"}
                  draggable={false}
                  className="h-full w-full select-none object-cover"
                  style={{ filter: "sepia(0.12) saturate(0.92) contrast(1.02)" }}
                />
              </div>
              <div className="flex items-baseline justify-between px-2 py-4">
                <span className="font-hand text-2xl leading-none text-burgundy/85">
                  {photo.caption || "untitled"}
                </span>
                <span className="font-mono text-[10px] tracking-[0.25em] text-burgundy/50">
                  {photo.date}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <button
          onClick={() => go(1)}
          aria-label="Next photograph"
          className="absolute -right-1 z-20 flex h-10 w-10 items-center justify-center text-burgundy/60 transition-colors hover:text-burgundy sm:-right-3"
        >
          <ChevronRight size={28} />
        </button>
      </div>

      <div className="font-mono text-[10px] tracking-[0.35em] text-burgundy/45">
        {String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
      </div>
    </div>
  );
}
