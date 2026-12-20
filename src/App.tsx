import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { SettingsProvider, useSettings } from "./lib/settings";
import { TopBar, BottomBar, ChapterMenu, buildChapters } from "./components/Navigation";
import { ChapterNumContext } from "./chapters/shared";
import Cover from "./chapters/Cover";
import Archive from "./chapters/Archive";
import SevenChapters from "./chapters/SevenChapters";
import Flower from "./chapters/Flower";
import LittleThings from "./chapters/LittleThings";
import CinemaDay from "./chapters/CinemaDay";
import Letter from "./chapters/Letter";
import Finale from "./chapters/Finale";
import Admin from "./admin/Admin";
import MusicControl from "./components/MusicControl";

const THEME_BG: Record<string, string> = {
  dark: "#230C12",
  light: "#F1EAE0",
  black: "#040203",
};

function Experience() {
  const { content } = useSettings();
  const chapters = useMemo(() => buildChapters(content), [content]);
  const ids = useMemo(() => new Set([...chapters.map((c) => c.id), "admin"]), [chapters]);

  const parseHash = useCallback((): string => {
    const h = window.location.hash.replace(/^#\/?/, "");
    return ids.has(h) ? h : "cover";
  }, [ids]);

  const [route, setRoute] = useState<string>(parseHash);
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [eggOpen, setEggOpen] = useState(false);
  const keyBuffer = useRef("");

  /* keep the route valid if a chapter is switched off in the admin */
  useEffect(() => {
    if (!ids.has(route)) setRoute("cover");
  }, [ids, route]);

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash());
      setMenuOpen(false);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [parseHash]);

  const go = useCallback(
    (id: string) => {
      if (id === route) return;
      window.location.hash = `#/${id}`;
    },
    [route]
  );

  /* easter egg — type "seven" anywhere */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.length !== 1) return;
      keyBuffer.current = (keyBuffer.current + e.key.toLowerCase()).slice(-5);
      if (keyBuffer.current === "seven") setEggOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setAboutOpen(false);
        setEggOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (route === "admin") {
    return <Admin go={go} />;
  }

  const meta = chapters.find((c) => c.id === route) ?? chapters[0];

  return (
    <div
      className="relative h-[100svh] overflow-hidden transition-colors duration-700"
      style={{ backgroundColor: THEME_BG[meta?.theme ?? "dark"] }}
    >
      <div className="grain-overlay" aria-hidden />

      <ChapterNumContext.Provider value={meta?.num ?? ""}>
        <AnimatePresence mode="wait">
          <motion.main
            key={route}
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {route === "cover" && <Cover go={go} />}
            {route === "archive" && <Archive />}
            {route === "seven" && <SevenChapters />}
            {route === "flower" && <Flower />}
            {route === "little-things" && <LittleThings />}
            {route === "cinema" && <CinemaDay />}
            {route === "letter" && <Letter />}
            {route === "finale" && <Finale go={go} onEasterEgg={() => setEggOpen(true)} />}
          </motion.main>
        </AnimatePresence>
      </ChapterNumContext.Provider>

      {/* background music — starts on load and on the first tap (no button) */}
      <MusicControl />

      <TopBar
        chapters={chapters}
        route={route}
        go={go}
        onMenu={() => setMenuOpen(true)}
        onAbout={() => setAboutOpen(true)}
      />
      <BottomBar
        chapters={chapters}
        route={route}
        go={go}
        onMenu={() => setMenuOpen(true)}
        onAbout={() => setAboutOpen(true)}
      />
      <ChapterMenu
        chapters={chapters}
        open={menuOpen}
        route={route}
        go={go}
        onClose={() => setMenuOpen(false)}
      />

      {/* about overlay */}
      <AnimatePresence>
        {aboutOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/85 p-6"
            role="dialog"
            aria-label="About SEVEN"
            onClick={() => setAboutOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="burgundy-texture w-full max-w-md border border-champagne/20 bg-burgundy p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-end">
                <button
                  onClick={() => setAboutOpen(false)}
                  aria-label="Close about"
                  className="text-champagne/70 transition-opacity hover:opacity-60"
                >
                  <X size={16} />
                </button>
              </div>
              <h3 className="mt-2 font-display text-4xl text-ivory">
                SEVEN<span className="text-gold">.</span>
              </h3>
              <p className="mt-4 font-display text-xl italic leading-relaxed text-ivory/85">
                {content.aboutText}
              </p>
              <div className="hairline mt-6" />
              <p className="mt-4 font-display text-base italic text-champagne/45">
                vol. i
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* easter egg — the hidden page */}
      <AnimatePresence>
        {eggOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-ink/95 p-6"
            role="dialog"
            aria-label="A hidden page"
            onClick={() => setEggOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md border border-gold/30 bg-burgundy p-8 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="font-mono text-[9px] tracking-[0.5em] text-gold">not in the index</p>
              <p className="mt-6 font-display text-3xl italic leading-relaxed text-ivory">
                you found it.
              </p>
              <p className="mt-4 font-display text-lg leading-relaxed text-ivory/75">
                this page isn&apos;t listed anywhere.
                keep it.
              </p>
              <div className="hairline mx-auto mt-6 w-24" />
              <button
                onClick={() => setEggOpen(false)}
                className="mt-6 font-mono text-[10px] tracking-[0.35em] text-champagne/70 transition-colors hover:text-champagne"
              >
                close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <Experience />
    </SettingsProvider>
  );
}
