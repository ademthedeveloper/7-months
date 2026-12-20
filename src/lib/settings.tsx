import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { defaultContent, type Content } from "../data/content";

const STORAGE_KEY = "seven.content.v1";

interface SettingsCtx {
  content: Content;
  /** merge a partial patch (top-level sections) and persist */
  update: (patch: Partial<Content>) => void;
  reset: () => void;
  savedAt: number | null;
}

const Ctx = createContext<SettingsCtx | null>(null);

function load(): Content {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultContent;
    const saved = JSON.parse(raw) as Partial<Content>;
    return {
      ...defaultContent,
      ...saved,
      chapters: { ...defaultContent.chapters, ...(saved.chapters ?? {}) },
      letter: { ...defaultContent.letter, ...(saved.letter ?? {}) },
      cinema: { ...defaultContent.cinema, ...(saved.cinema ?? {}) },
    };
  } catch {
    return defaultContent;
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content>(load);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  /* A published baseline can live at /content.json (export it from the
     admin panel and drop it in public/). Local edits still win. */
  useEffect(() => {
    let cancelled = false;
    let hasLocal = false;
    try {
      hasLocal = Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      hasLocal = false;
    }
    if (hasLocal) return;
    fetch("content.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((remote) => {
        if (cancelled || !remote) return;
        setContent({
          ...defaultContent,
          ...remote,
          chapters: { ...defaultContent.chapters, ...(remote.chapters ?? {}) },
          letter: { ...defaultContent.letter, ...(remote.letter ?? {}) },
          cinema: { ...defaultContent.cinema, ...(remote.cinema ?? {}) },
        });
      })
      .catch(() => {
        /* no published file — use the defaults */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback((patch: Partial<Content>) => {
    setContent((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* storage full — keep in-memory copy */
      }
      return next;
    });
    setSavedAt(Date.now());
  }, []);

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* noop */
    }
    setContent(defaultContent);
    setSavedAt(Date.now());
  }, []);

  const value = useMemo(
    () => ({ content, update, reset, savedAt }),
    [content, update, reset, savedAt]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings(): SettingsCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}

/* ---------- image helpers for the admin panel ---------- */

/** Read a file, downscale to max 1100px and return a JPEG data URL. */
export function fileToDataUrl(file: File, maxSize = 1100): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("canvas unavailable"));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Read an audio file as a data URL (used for background music). */
export function audioFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Tiny helper: flash "saved" timestamp text. */
export function useSavedFlash(savedAt: number | null): boolean {
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    if (savedAt === null) return;
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 1600);
    return () => clearTimeout(t);
  }, [savedAt]);
  return flash;
}
