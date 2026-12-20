import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import type { Letter } from "../data/content";

type Phase = "sealed" | "opening" | "reading";

const EASE = [0.22, 1, 0.36, 1] as const;

const STAMP_ART = ["  ,*,", " (*@*)", "  \\|/", "   |"];

/**
 * The letter. Sealed with wax, opened by hand, then read at your own pace.
 * Three stages: sealed → opening → reading.
 */
export default function Envelope({ letter }: { letter: Letter }) {
  const [phase, setPhase] = useState<Phase>("sealed");
  const [typed, setTyped] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const advance = useRef<number | undefined>(undefined);

  const fullText = [letter.greeting, ...letter.paragraphs, letter.signoff]
    .filter((p) => p && p.trim().length > 0)
    .join("\n\n");

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const open = () => {
    if (phase !== "sealed") return;
    setPhase("opening");
    window.clearTimeout(advance.current);
    advance.current = window.setTimeout(
      () => setPhase("reading"),
      reduced ? 80 : 1250
    );
  };

  const reseal = () => {
    window.clearTimeout(timer.current);
    window.clearTimeout(advance.current);
    setTyped(0);
    setPhase("sealed");
  };

  /* typewriter */
  useEffect(() => {
    if (phase !== "reading") return;
    if (!fullText.length) return;
    if (reduced) {
      setTyped(fullText.length);
      return;
    }
    timer.current = window.setInterval(() => {
      setTyped((t) => {
        if (t >= fullText.length) {
          window.clearInterval(timer.current);
          return t;
        }
        return t + 1;
      });
    }, 20);
    return () => window.clearInterval(timer.current);
  }, [phase, fullText, reduced]);

  const skip = () => setTyped(fullText.length);
  const shown = fullText.slice(0, typed);
  const typing = typed < fullText.length;
  const open_ = phase !== "sealed";

  return (
    <div className="w-full max-w-md">
      <div
        className="relative w-full"
        style={{ height: "clamp(330px, 54svh, 540px)" }}
      >
        <AnimatePresence mode="wait">
          {phase === "reading" ? (
            /* ---------------- the letter, readable ---------------- */
            <motion.div
              key="sheet"
              initial={{ opacity: 0, y: 26, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="absolute inset-0 flex flex-col"
            >
              <button
                onClick={skip}
                aria-label="Show the whole letter at once"
                className="paper-texture relative flex min-h-0 flex-1 flex-col bg-ivory p-6 text-left shadow-[0_24px_60px_rgba(35,12,18,0.35)] sm:p-8"
              >
                {/* deckled top edge */}
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-[6px] bg-ivory"
                  style={{
                    clipPath:
                      "polygon(0 100%, 2% 40%, 5% 90%, 9% 30%, 14% 85%, 20% 35%, 27% 80%, 34% 25%, 42% 85%, 50% 30%, 58% 80%, 66% 25%, 74% 85%, 82% 35%, 89% 80%, 95% 30%, 100% 90%, 100% 100%)",
                  }}
                />
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[9px] tracking-[0.4em] text-burgundy/45">
                    SEVEN. — A LETTER
                  </span>
                  <span className="font-mono text-[9px] tracking-[0.25em] text-burgundy/35">
                    {typing ? "WRITING…" : "READ"}
                  </span>
                </div>

                <div className="hairline my-4 opacity-40" />

                <div className="thin-scroll min-h-0 flex-1 overflow-y-auto pr-1">
                  <p className="whitespace-pre-wrap font-display text-xl leading-[1.5] text-burgundy sm:text-2xl">
                    {shown}
                    {typing && (
                      <span className="cursor-blink ml-0.5 inline-block h-[18px] w-[7px] translate-y-[3px] bg-burgundy/70" />
                    )}
                  </p>
                  {!fullText.length && (
                    <p className="font-display text-xl italic text-burgundy/50">
                      no letter yet.
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-burgundy/10 pt-3">
                  <span className="font-hand text-lg text-burgundy/60">
                    {typing ? "tap to read it all" : "kept in the archive"}
                  </span>
                  <span className="font-mono text-[8px] tracking-[0.3em] text-burgundy/35">
                    PRIVATE
                  </span>
                </div>
              </button>

              <div className="mt-4 flex items-center justify-between">
                <button
                  onClick={reseal}
                  className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-burgundy transition-opacity hover:opacity-60"
                >
                  <RotateCcw size={11} /> SEAL IT AGAIN
                </button>
                {!typing && (
                  <span className="font-mono text-[9px] tracking-[0.3em] text-burgundy/40">
                    {fullText.length} CHARACTERS
                  </span>
                )}
              </div>
            </motion.div>
          ) : (
            /* ---------------- the sealed envelope ---------------- */
            <motion.div
              key="envelope"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18, scale: 0.97 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="absolute inset-0 flex flex-col items-center justify-center"
            >
              <div style={{ perspective: 1200 }} className="w-full">
                <motion.button
                  onClick={open}
                  whileHover={phase === "sealed" ? { y: -5 } : undefined}
                  whileTap={{ scale: 0.995 }}
                  aria-label="Open the letter"
                  aria-expanded={open_}
                  className="relative block w-full cursor-pointer text-left"
                  style={{ aspectRatio: "1.55 / 1" }}
                >
                  {/* envelope back */}
                  <div className="absolute inset-0 bg-[#2a0c14] shadow-[0_30px_60px_rgba(16,9,11,0.45)]" />

                  {/* the letter inside, rises when opened */}
                  <motion.div
                    animate={{ y: open_ ? "-38%" : "0%", opacity: open_ ? 1 : 0.9 }}
                    transition={{ duration: 0.9, ease: EASE }}
                    className="absolute inset-x-[7%] top-[8%] bottom-[12%] bg-ivory"
                  >
                    <div className="paper-texture h-full w-full px-4 py-3">
                      <div className="space-y-1.5 opacity-40">
                        {[92, 78, 88, 60, 84, 70].map((w, i) => (
                          <div
                            key={i}
                            className="h-[2px] bg-burgundy/50"
                            style={{ width: `${w}%` }}
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>

                  {/* front pocket */}
                  <div
                    className="absolute inset-0 z-20"
                    style={{
                      clipPath: "polygon(0 0, 50% 46%, 100% 0, 100% 100%, 0 100%)",
                      background:
                        "linear-gradient(160deg, #5d2030 0%, #451522 45%, #35101a 100%)",
                    }}
                  >
                    <div className="paper-texture absolute inset-0 opacity-[0.18]" />
                    {/* foil hairline */}
                    <div className="absolute inset-[7px] border border-[#c3a46a]/25" />
                    {/* address */}
                    <div className="absolute bottom-[14%] left-[9%] right-[9%]">
                      <p className="font-mono text-[8px] tracking-[0.35em] text-[#c3a46a]/60">
                        TO
                      </p>
                      <p className="mt-1 border-b border-[#c3a46a]/30 pb-1 font-hand text-2xl leading-none text-[#e8d9bf]/85">
                        — — — — —
                      </p>
                    </div>
                  </div>

                  {/* flap */}
                  <motion.div
                    animate={{ rotateX: open_ ? -168 : 0 }}
                    transition={{ duration: 0.85, ease: EASE }}
                    style={{
                      transformOrigin: "top center",
                      clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                      backfaceVisibility: "hidden",
                    }}
                    className="absolute inset-x-0 top-0 z-30 h-[50%]"
                  >
                    <div
                      className="h-full w-full"
                      style={{
                        background:
                          "linear-gradient(180deg, #6d2639 0%, #551c2b 70%, #46161f 100%)",
                      }}
                    />
                    <div className="paper-texture absolute inset-0 opacity-[0.16]" />
                  </motion.div>

                  {/* wax seal */}
                  <motion.div
                    animate={{
                      scale: open_ ? 0 : 1,
                      opacity: open_ ? 0 : 1,
                      rotate: open_ ? 40 : 0,
                    }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="absolute left-1/2 top-[47%] z-40 -translate-x-1/2 -translate-y-1/2"
                  >
                    <span
                      className="flex h-14 w-14 items-center justify-center rounded-full sm:h-16 sm:w-16"
                      style={{
                        background:
                          "radial-gradient(circle at 35% 30%, #e3cd97 0%, #c3a46a 45%, #8f7440 100%)",
                        boxShadow:
                          "inset 0 2px 4px rgba(255,255,255,0.45), inset 0 -3px 6px rgba(60,40,10,0.5), 0 6px 14px rgba(16,9,11,0.5)",
                      }}
                    >
                      <span className="font-display text-xl italic text-[#3a2408] sm:text-2xl">
                        7
                      </span>
                    </span>
                  </motion.div>

                  {/* postage stamp with a tiny ascii flower */}
                  <div className="absolute right-[6%] top-[6%] z-40 hidden rotate-[-4deg] sm:block">
                    <div
                      className="flex h-16 w-14 flex-col items-center justify-center bg-ivory p-1"
                      style={{
                        WebkitMaskImage:
                          "radial-gradient(circle at 3px 3px, transparent 2px, #000 2.4px)",
                        WebkitMaskSize: "6px 6px",
                        maskImage:
                          "radial-gradient(circle at 3px 3px, transparent 2px, #000 2.4px)",
                        maskSize: "6px 6px",
                      }}
                    >
                      <pre className="font-mono text-[7px] leading-[9px] text-accent">
                        {STAMP_ART.join("\n")}
                      </pre>
                      <span className="mt-1 font-mono text-[5px] tracking-[0.2em] text-burgundy/50">
                        SEVEN
                      </span>
                    </div>
                  </div>
                </motion.button>
              </div>

              <p className="mt-6 font-mono text-[9px] tracking-[0.35em] text-burgundy/55">
                {phase === "opening" ? "opening…" : "tap the seal"}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
