import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { Cinema } from "../data/content";

/**
 * A preserved vintage cinema ticket. Click to reveal the
 * full memory beneath it.
 */
export default function CinemaTicket({ cinema }: { cinema: Cinema }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full max-w-2xl">
      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.99 }}
        transition={{ type: "spring", stiffness: 240, damping: 22 }}
        aria-expanded={open}
        aria-label="Cinema Day ticket — click to reveal the memory"
        className="polaroid-shadow-lg block w-full cursor-pointer bg-ivory text-left"
      >
        <div className="flex">
          {/* main ticket */}
          <div className="flex-1 p-5 sm:p-7">
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-mono text-[9px] tracking-[0.4em] text-burgundy/50">
                ADMIT TWO
              </span>
              <span className="font-mono text-[9px] tracking-[0.4em] text-burgundy/50">
                № {cinema.ticketNo}
              </span>
            </div>

            <h3 className="mt-2 font-display text-4xl font-semibold tracking-[0.06em] text-burgundy sm:text-5xl">
              {cinema.title}
            </h3>
            <div className="hairline mt-3 opacity-60" />

            <div className="mt-4 flex flex-col gap-5 sm:flex-row">
              <div className="w-full shrink-0 overflow-hidden bg-paper sm:w-40">
                <div style={{ aspectRatio: "4 / 5" }}>
                  <img
                    src={cinema.src}
                    alt="Cinema Day photograph"
                    loading="lazy"
                    className="h-full w-full object-cover"
                    style={{ filter: "sepia(0.18) saturate(0.9) contrast(1.03)" }}
                  />
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between gap-4">
                <dl className="space-y-2 font-mono text-[11px] tracking-[0.15em] text-burgundy/80">
                  <div className="flex justify-between gap-4">
                    <dt className="text-burgundy/45">DATE</dt>
                    <dd>{cinema.date}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-burgundy/45">FILM</dt>
                    <dd>{cinema.film}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-burgundy/45">SEAT</dt>
                    <dd>{cinema.seat}</dd>
                  </div>
                </dl>
                <div className="barcode h-8 w-full opacity-70" aria-hidden />
              </div>
            </div>
          </div>

          {/* stub */}
          <div className="perforation relative hidden w-24 shrink-0 flex-col items-center justify-between border-l border-dashed border-burgundy/30 py-6 sm:flex">
            <span className="font-mono text-[8px] tracking-[0.35em] text-burgundy/50 [writing-mode:vertical-rl]">
              {cinema.title}
            </span>
            <span className="font-display text-2xl italic text-burgundy/70">№{cinema.ticketNo}</span>
            <span className="font-mono text-[8px] tracking-[0.35em] text-burgundy/50 [writing-mode:vertical-rl]">
              {cinema.date}
            </span>
          </div>
        </div>
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-5 border border-champagne/20 bg-wine/60 p-5 sm:p-6">
              <p className="font-mono text-[9px] tracking-[0.4em] text-gold">THE MEMORY</p>
              {cinema.description ? (
                <p className="mt-3 font-display text-xl italic leading-relaxed text-ivory/90 sm:text-2xl">
                  {cinema.description}
                </p>
              ) : (
                <p className="mt-3 font-mono text-[10px] tracking-[0.2em] text-champagne/40">
                  no words yet.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Hide the memory" : "Reveal the memory"}
        className="mt-4 flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-champagne/70 transition-colors hover:text-champagne"
      >
        {open ? "fold it away" : "read it"}
        <ChevronDown size={13} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
    </div>
  );
}
