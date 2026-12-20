import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useSettings } from "../lib/settings";
import { ChapterHeading, EASE } from "./shared";

export default function LittleThings() {
  const { content } = useSettings();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="paper-texture flex h-full flex-col bg-ivory">
      <ChapterHeading
        num="04"
        title="Little things"
        sub="things only we say."
        light
      />

      <div className="thin-scroll flex-1 overflow-y-auto px-5 pb-24 sm:px-8 sm:pb-20">
        <div className="mx-auto grid max-w-4xl gap-4 pt-6 sm:grid-cols-2 sm:gap-5">
          {content.littleThings.map((item, i) => {
            const isOpen = open === item.id;
            return (
              <div key={item.id}>
                <motion.button
                  onClick={() => setOpen(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  aria-label={`Reveal: ${item.phrase}`}
                  whileHover={{ y: -3 }}
                  transition={{ type: "spring", stiffness: 240, damping: 22 }}
                  className={`block w-full border bg-[#fdfbf7] p-5 text-left shadow-sm transition-colors sm:p-6 ${
                    isOpen ? "border-gold/60" : "border-burgundy/15"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-mono text-[9px] tracking-[0.4em] text-burgundy/45">
                      № {String(i + 1).padStart(2, "0")}
                    </span>
                    <Plus
                      size={14}
                      className={`mt-0.5 shrink-0 text-burgundy/50 transition-transform duration-300 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    />
                  </div>
                  <span className="mt-3 block font-display text-2xl italic leading-snug text-burgundy sm:text-3xl">
                    {item.phrase ? `“${item.phrase}”` : "—"}
                  </span>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.span
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className="block overflow-hidden"
                      >
                        <span className="mt-4 block border-t border-burgundy/10 pt-4">
                          <span className="block font-mono text-[9px] tracking-[0.35em] text-gold">
                            meaning
                          </span>
                          {item.meaning ? (
                            <span className="mt-2 block font-display text-lg italic leading-relaxed text-burgundy/85">
                              {item.meaning}
                            </span>
                          ) : (
                            <span className="mt-2 block font-mono text-[10px] tracking-[0.2em] text-burgundy/40">
                              no explanation yet.
                            </span>
                          )}
                          {item.note && (
                            <span className="mt-2 block font-mono text-[10px] tracking-[0.15em] text-burgundy/50">
                              {item.note}
                            </span>
                          )}
                        </span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            );
          })}
        </div>
        <p className="mx-auto mt-8 max-w-4xl text-center font-display text-lg italic text-burgundy/50">
          some of these need no explanation.
        </p>
      </div>
    </div>
  );
}
