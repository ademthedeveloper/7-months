import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, RotateCcw, X } from "lucide-react";
import MusicControl from "./MusicControl";
import type { Content } from "../data/content";

export interface ChapterMeta {
  id: string;
  num: string;
  title: string;
  theme: "dark" | "light" | "black";
}

interface ChapterDef {
  id: string;
  title: string;
  theme: ChapterMeta["theme"];
  flag?: keyof Content["chapters"];
}

const DEFS: ChapterDef[] = [
  { id: "cover", title: "The Cover", theme: "dark" },
  { id: "archive", title: "The Archive", theme: "light" },
  { id: "seven", title: "Seven Chapters", theme: "dark" },
  { id: "flower", title: "The Flower", theme: "black" },
  { id: "little-things", title: "Little Things", theme: "light", flag: "littleThings" },
  { id: "cinema", title: "Cinema Day", theme: "dark", flag: "cinema" },
  { id: "letter", title: "The Letter", theme: "light" },
  { id: "finale", title: "To Be Continued", theme: "dark" },
];

/** visible chapters, numbered in order — optional ones can be switched off */
export function buildChapters(content: Content): ChapterMeta[] {
  return DEFS.filter((d) => !d.flag || content.chapters?.[d.flag]).map((d, i) => ({
    id: d.id,
    title: d.title,
    theme: d.theme,
    num: String(i).padStart(2, "0"),
  }));
}

interface NavProps {
  chapters: ChapterMeta[];
  route: string;
  go: (id: string) => void;
  onMenu: () => void;
  onAbout: () => void;
}

export function TopBar({ chapters, route, go, onMenu, onAbout }: NavProps) {
  const meta = chapters.find((c) => c.id === route) ?? chapters[0];
  const light = meta?.theme === "light";
  const fg = light ? "text-burgundy" : "text-champagne";
  const fgDim = light ? "text-burgundy/60" : "text-champagne/60";
  const line = light ? "border-burgundy/15" : "border-champagne/15";

  return (
    <header className={`pointer-events-none fixed inset-x-0 top-0 z-40 border-b ${line}`}>
      <div className="pointer-events-auto flex items-center justify-between px-5 py-4 sm:px-8">
        <button
          onClick={() => go("cover")}
          aria-label="SEVEN — return to the cover"
          className={`font-display text-xl font-semibold tracking-[0.08em] ${fg} transition-opacity hover:opacity-70`}
        >
          SEVEN<span className="text-gold">.</span>
        </button>

        <div className={`hidden font-mono text-[10px] tracking-[0.35em] ${fgDim} sm:block`}>
          CH. {meta?.num} — {meta?.title.toUpperCase()}
        </div>

        <nav className="flex items-center gap-5 sm:gap-7" aria-label="Primary">
          <button
            onClick={onAbout}
            className={`font-mono text-[10px] tracking-[0.3em] ${fg} transition-opacity hover:opacity-60`}
          >
            ABOUT.
          </button>
          <MusicControl light={light} />
          <button
            onClick={() => go("admin")}
            aria-label="Open the admin panel"
            className={`font-mono text-[10px] tracking-[0.3em] ${fgDim} transition-opacity hover:opacity-60`}
          >
            ADMIN.
          </button>
          <button
            onClick={onMenu}
            className={`font-mono text-[10px] tracking-[0.3em] ${fg} transition-opacity hover:opacity-60`}
          >
            MENU.
          </button>
        </nav>
      </div>
    </header>
  );
}

export function BottomBar({ chapters, route, go }: NavProps) {
  const idx = chapters.findIndex((c) => c.id === route);
  const meta = chapters[idx] ?? chapters[0];
  const light = meta?.theme === "light";
  const fg = light ? "text-burgundy" : "text-champagne";
  const fgDim = light ? "text-burgundy/55" : "text-champagne/55";
  const track = light ? "bg-burgundy/15" : "bg-champagne/15";
  const isFirst = idx <= 0;
  const isLast = idx >= chapters.length - 1;
  const progress = chapters.length > 1 ? (idx / (chapters.length - 1)) * 100 : 0;

  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
      <div className="pointer-events-auto flex items-end justify-between px-5 pb-4 pt-2 sm:px-8 sm:pb-5">
        <div className="w-24">
          {!isFirst && (
            <button
              onClick={() => go(chapters[idx - 1].id)}
              aria-label={`Previous chapter: ${chapters[idx - 1].title}`}
              className={`group flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] ${fg} transition-opacity hover:opacity-60`}
            >
              <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-0.5" />
              PREV
            </button>
          )}
        </div>

        <div className="flex flex-col items-center gap-2">
          <div className={`h-px w-36 overflow-hidden sm:w-52 ${track}`}>
            <motion.div
              className="h-full bg-gold"
              initial={false}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <span className={`font-mono text-[9px] tracking-[0.35em] ${fgDim}`}>
            {meta?.num} / {String(chapters.length - 1).padStart(2, "0")}
          </span>
        </div>

        <div className="flex w-24 justify-end">
          {isLast ? (
            <button
              onClick={() => go("cover")}
              aria-label="Replay the experience from the cover"
              className={`group flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] ${fg} transition-opacity hover:opacity-60`}
            >
              <RotateCcw size={12} className="transition-transform duration-500 group-hover:-rotate-180" />
              REPLAY
            </button>
          ) : (
            <button
              onClick={() => go(chapters[idx + 1].id)}
              aria-label={`Next chapter: ${chapters[idx + 1].title}`}
              className={`group flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] ${fg} transition-opacity hover:opacity-60`}
            >
              NEXT
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}

export function ChapterMenu({
  chapters,
  open,
  route,
  go,
  onClose,
}: {
  chapters: ChapterMeta[];
  open: boolean;
  route: string;
  go: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[70] flex flex-col bg-burgundy/[0.97]"
          role="dialog"
          aria-label="Chapter menu"
        >
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <span className="font-display text-xl font-semibold tracking-[0.08em] text-champagne">
              SEVEN<span className="text-gold">.</span>
            </span>
            <button
              onClick={onClose}
              aria-label="Close chapter menu"
              className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-champagne transition-opacity hover:opacity-60"
            >
              CLOSE <X size={14} />
            </button>
          </div>

          <div className="hairline mx-5 sm:mx-8" />

          <nav className="thin-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-8" aria-label="Chapters">
            <ul className="mx-auto max-w-2xl">
              {chapters.map((c, i) => {
                const active = c.id === route;
                return (
                  <motion.li
                    key={c.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <button
                      onClick={() => {
                        go(c.id);
                        onClose();
                      }}
                      aria-current={active ? "true" : undefined}
                      className="group flex w-full items-baseline gap-5 border-b border-champagne/10 py-4 text-left sm:gap-8"
                    >
                      <span
                        className={`font-display text-3xl font-light transition-colors sm:text-4xl ${
                          active ? "text-gold" : "text-champagne/35 group-hover:text-champagne/70"
                        }`}
                      >
                        {c.num}
                      </span>
                      <span
                        className={`font-display text-xl italic transition-colors sm:text-2xl ${
                          active ? "text-ivory" : "text-ivory/60 group-hover:text-ivory"
                        }`}
                      >
                        {c.title}
                      </span>
                      <span
                        aria-hidden
                        className="mx-2 flex-1 -translate-y-1 border-b border-dotted border-champagne/25"
                      />
                      {active && (
                        <span className="shrink-0 font-mono text-[9px] tracking-[0.3em] text-gold">
                          here
                        </span>
                      )}
                    </button>
                  </motion.li>
                );
              })}
            </ul>
            <p className="mx-auto mt-8 max-w-2xl font-display text-base italic text-champagne/40">
              vol. i
            </p>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
