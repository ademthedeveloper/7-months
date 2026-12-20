import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Photograph } from "../data/content";

/* ---------------- a single Polaroid ---------------- */

export function PhotoFrame({
  photo,
  index,
  onOpen,
  style,
}: {
  photo: Photograph;
  index: number;
  onOpen: () => void;
  style?: React.CSSProperties;
}) {
  /* small irregularities so the pile feels handled, not rendered */
  const tint = index % 2 ? "bg-[#faf5ec]" : "bg-[#fdfbf7]";
  const taped = index % 3 !== 1;
  const tapePos = index % 2 ? "right-[10%]" : "left-[10%]";
  const tapeRot = index % 2 ? "rotate-[6deg]" : "rotate-[-5deg]";
  const captionRot = index % 2 ? "rotate-[0.7deg]" : "rotate-[-0.9deg]";
  return (
    <div className="absolute" style={style}>
      <motion.button
        onClick={onOpen}
        whileHover={{ scale: 1.045, rotate: 0, zIndex: 60 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        aria-label={`Open photograph: ${photo.caption || "untitled"}`}
        className={`polaroid-shadow relative block w-full cursor-pointer ${tint} p-[7%] pb-0 text-left`}
      >
        {taped && (
          <span
            aria-hidden
            className={`absolute -top-2 ${tapePos} ${tapeRot} z-10 h-5 w-16 bg-[#e7dab9]/90 shadow-[0_1px_2px_rgba(35,12,18,0.25)]`}
          />
        )}
        <div className="overflow-hidden bg-paper" style={{ aspectRatio: photo.aspect }}>
          <img
            src={photo.src}
            alt={photo.caption || "untitled photograph"}
            loading="lazy"
            className="h-full w-full object-cover"
            style={{ filter: "sepia(0.12) saturate(0.92) contrast(1.02)" }}
          />
        </div>
        <div className="flex items-center justify-center px-1 py-[6%]">
          <span
            className={`inline-block font-hand text-[clamp(13px,1.6vw,20px)] leading-none text-burgundy/75 ${captionRot}`}
          >
            {photo.caption || "untitled"}
          </span>
        </div>
      </motion.button>
    </div>
  );
}

/* ---------------- lightbox ---------------- */

export function PhotoLightbox({
  photos,
  index,
  onClose,
  onNav,
}: {
  photos: Photograph[];
  index: number | null;
  onClose: () => void;
  onNav: (i: number) => void;
}) {
  const photo = index === null ? null : photos[index];
  return (
    <AnimatePresence>
      {photo && index !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/90 p-5"
          role="dialog"
          aria-label="Photograph viewer"
          onClick={onClose}
        >
          <button
            onClick={onClose}
            aria-label="Close photograph"
            className="absolute right-5 top-5 flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-champagne transition-opacity hover:opacity-60"
          >
            CLOSE <X size={15} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onNav((index - 1 + photos.length) % photos.length);
            }}
            aria-label="Previous photograph"
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 p-2 text-champagne/70 transition-colors hover:text-champagne sm:left-6"
          >
            <ChevronLeft size={26} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNav((index + 1) % photos.length);
            }}
            aria-label="Next photograph"
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 p-2 text-champagne/70 transition-colors hover:text-champagne sm:right-6"
          >
            <ChevronRight size={26} />
          </button>

          <motion.div
            key={photo.id}
            initial={{ opacity: 0, y: 24, rotate: -1.5, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="polaroid-shadow-lg w-full max-w-md bg-[#fdfbf7] p-3 pb-0 sm:max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="overflow-hidden bg-paper" style={{ aspectRatio: photo.aspect }}>
              <img
                src={photo.src}
                alt={photo.caption}
                className="h-full w-full object-cover"
                style={{ filter: "sepia(0.12) saturate(0.92) contrast(1.02)" }}
              />
            </div>
            <div className="flex items-baseline justify-between px-2 py-4">
              <span className="font-hand text-2xl leading-none text-burgundy/85">
                {photo.caption}
              </span>
              <span className="font-mono text-[10px] tracking-[0.25em] text-burgundy/50">
                {photo.date}
              </span>
            </div>
          </motion.div>

          <span className="absolute bottom-5 font-mono text-[10px] tracking-[0.35em] text-champagne/50">
            {String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
