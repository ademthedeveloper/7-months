import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSettings } from "../lib/settings";
import { EASE } from "./shared";

/**
 * Seven months, one screen. Picking a month swaps the memory in place —
 * the page never scrolls and nothing moves under your finger.
 */
export default function SevenChapters() {
  const { content } = useSettings();
  const memories = content.memories;
  const [selected, setSelected] = useState(0);
  const memory = memories[selected] ?? memories[0];

  return (
    <div className="burgundy-texture flex h-full flex-col overflow-hidden bg-burgundy">
      <div className="shrink-0 px-5 pt-16 sm:px-8 sm:pt-20">
        <h2 className="font-display text-3xl font-medium leading-none text-ivory sm:text-5xl">
          Seven chapters
        </h2>
        <p className="mt-1 font-display text-base italic text-champagne/55 sm:text-lg">
          one per month. start anywhere.
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 px-5 pb-20 pt-3 sm:px-8 lg:flex-row lg:items-stretch lg:gap-10">
        {/* month selector */}
        <div className="shrink-0 lg:flex lg:w-[32%] lg:items-center">
          <div className="grid grid-cols-7 gap-1 lg:flex lg:w-full lg:flex-col lg:gap-0 lg:divide-y lg:divide-champagne/10 lg:border-y lg:border-champagne/10">
            {memories.map((m, i) => {
              const active = i === selected;
              return (
                <button
                  key={m.id}
                  onClick={() => setSelected(i)}
                  aria-pressed={active}
                  aria-label={`Show ${m.title}`}
                  className={`flex flex-col items-center justify-center gap-0.5 py-2 transition-colors lg:flex-row lg:items-baseline lg:justify-start lg:gap-4 lg:px-2 lg:py-2.5 ${
                    active ? "bg-champagne/[0.07]" : "hover:bg-champagne/[0.04]"
                  }`}
                >
                  <span
                    className={`font-display text-xl leading-none transition-colors sm:text-2xl lg:text-4xl ${
                      active ? "text-gold" : "text-champagne/35"
                    }`}
                  >
                    {m.num}
                  </span>
                  <span
                    className={`hidden font-display text-xl italic transition-colors lg:inline ${
                      active ? "text-ivory" : "text-ivory/45"
                    }`}
                  >
                    {m.title}
                  </span>
                  <span
                    className={`h-1 w-1 rounded-full lg:ml-auto ${
                      active ? "bg-gold" : "bg-transparent"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* the selected memory, in place */}
        <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row lg:items-center lg:gap-8">
          <div className="flex min-h-0 flex-1 flex-col bg-[#fdfbf7] p-2 shadow-[0_16px_40px_rgba(16,9,11,0.45)]">
            <div className="relative min-h-0 flex-1 overflow-hidden bg-paper">
              <AnimatePresence mode="wait">
                <motion.img
                  key={memory.id}
                  src={memory.src}
                  alt={memory.caption || memory.title}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ filter: "sepia(0.14) saturate(0.92) contrast(1.02)" }}
                />
              </AnimatePresence>
            </div>
            {(memory.caption || memory.date) && (
              <div className="flex shrink-0 items-baseline justify-between gap-3 px-1 pb-0.5 pt-2">
                <span className="truncate font-hand text-lg leading-none text-burgundy/80">
                  {memory.caption}
                </span>
                <span className="shrink-0 font-mono text-[9px] tracking-[0.2em] text-burgundy/50">
                  {memory.date}
                </span>
              </div>
            )}
          </div>

          <div className="shrink-0 lg:w-[36%]">
            <p className="font-mono text-[9px] tracking-[0.4em] text-gold">
              {memory.num} — {memory.title.toUpperCase()}
            </p>
            {memory.message ? (
              <p className="mt-2 font-display text-lg italic leading-snug text-ivory/90 sm:text-2xl">
                {memory.message}
              </p>
            ) : (
              <p className="mt-2 font-mono text-[10px] tracking-[0.2em] text-champagne/35">
                no words yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
