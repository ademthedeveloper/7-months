import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { EASE, useChapterNum } from "./shared";

export default function Finale({
  go,
  onEasterEgg,
}: {
  go: (id: string) => void;
  onEasterEgg: () => void;
}) {
  const taps = useRef(0);
  const [hint, setHint] = useState(false);
  const num = useChapterNum("07");

  const handleTap = () => {
    taps.current += 1;
    if (taps.current >= 7) {
      taps.current = 0;
      onEasterEgg();
    } else if (taps.current >= 4) {
      setHint(true);
    }
  };

  return (
    <div className="burgundy-texture relative flex h-full flex-col items-center justify-center bg-burgundy px-6 text-center">
      <div className="vignette-dark pointer-events-none absolute inset-0" />

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="relative font-display text-lg italic text-champagne/60"
      >
        the end of volume one
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 1, ease: EASE }}
        className="relative mt-6 font-display text-[13vw] font-medium leading-[0.95] text-champagne sm:text-8xl"
      >
        TO BE
        <br />
        CONTINUED<span className="text-gold">.</span>
      </motion.h2>

      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ delay: 0.45, duration: 1, ease: EASE }}
        className="hairline relative mt-8 w-44 sm:w-64"
      />

      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.9, ease: EASE }}
        className="relative mt-8 max-w-md font-display text-2xl italic leading-relaxed text-ivory/85 sm:text-3xl"
      >
        Seven months down.
        <br />
        So many pages left to write.
      </motion.p>

      <motion.button
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.9, ease: EASE }}
        onClick={() => go("cover")}
        aria-label="Read it again from the cover"
        className="group relative mt-12 flex items-center gap-3 font-display text-xl italic text-champagne/90 sm:text-2xl"
      >
        <RotateCcw
          size={16}
          className="text-gold/80 transition-transform duration-500 group-hover:-rotate-180"
        />
        <span className="border-b border-gold/40 pb-1 transition-colors group-hover:border-gold group-hover:text-ivory">
          read it again
        </span>
      </motion.button>

      {/* the seventh secret hides here */}
      <button
        onClick={handleTap}
        aria-label="A small mark. Nothing more."
        className="relative mt-14 font-mono text-[10px] tracking-[0.5em] text-champagne/40 transition-colors hover:text-champagne/80"
      >
        · {num} ·
      </button>
      {hint && (
        <p className="relative mt-2 font-display text-base italic text-gold/70">
          almost
        </p>
      )}
    </div>
  );
}
