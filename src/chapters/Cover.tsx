import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { EASE } from "./shared";

export default function Cover({ go }: { go: (id: string) => void }) {
  return (
    <div className="burgundy-texture relative flex h-full flex-col bg-burgundy">
      <div className="vignette-dark pointer-events-none absolute inset-0" />
      {/* inset frame */}
      <div className="pointer-events-none absolute inset-3 border border-champagne/15 sm:inset-5" />
      <div className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-champagne/40 sm:left-5 sm:top-5" />
      <div className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-champagne/40 sm:right-5 sm:top-5" />
      <div className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-champagne/40 sm:bottom-5 sm:left-5" />
      <div className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-champagne/40 sm:bottom-5 sm:right-5" />

      <div className="relative flex flex-1 flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: EASE }}
          className="hairline w-24 sm:w-32"
        />
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.8, ease: EASE }}
          className="mt-5 font-display text-lg italic text-champagne/80 sm:text-xl"
        >
          a private collection
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 1, ease: EASE }}
          className="mt-3 font-display text-[22vw] font-medium leading-[0.85] tracking-[0.02em] text-champagne sm:text-[13rem]"
        >
          SEVEN<span className="text-gold">.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.8, ease: EASE }}
          className="mt-6 max-w-md font-display text-xl italic leading-relaxed text-ivory/80 sm:text-2xl"
        >
          A collection of moments, little things, and everything in between.
        </motion.p>

        <motion.button
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.8, ease: EASE }}
          onClick={() => go("archive")}
          aria-label="Enter the archive — first chapter"
          className="group mt-10 flex items-center gap-3 font-display text-2xl italic text-champagne sm:text-3xl"
        >
          <span className="border-b border-gold/40 pb-1 transition-colors group-hover:border-gold group-hover:text-ivory">
            enter the archive
          </span>
          <ArrowRight
            size={22}
            className="text-gold transition-transform duration-300 group-hover:translate-x-1"
          />
        </motion.button>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 1 }}
        className="relative flex items-center justify-between px-8 pb-16 sm:px-12 sm:pb-20"
      >
        <span className="font-display text-base italic text-champagne/45">vol. i</span>
        <span className="font-display text-base italic text-champagne/45">seven months</span>
      </motion.div>
    </div>
  );
}
