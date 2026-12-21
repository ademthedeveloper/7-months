import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { defaultContent, type Content } from "../data/content";

const STORAGE_KEY = "seven.content.v1";
const API_PASSWORD_KEY = "seven.admin.pw";

/* ------------------------------------------------------------------ *
 *  Backend auth (module-scoped so any helper can reach the API)
 * ------------------------------------------------------------------ */
let apiPassword = "";
/** Store the admin password so later saves can talk to the backend. */
export function setAuth(password: string) {
  apiPassword = password;
  try {
    sessionStorage.setItem(API_PASSWORD_KEY, password);
  } catch {
    /* noop */
  }
}
export function getAuth() {
  return apiPassword;
}

/* ------------------------------------------------------------------ *
 *  Content merge + storage helpers
 * ------------------------------------------------------------------ */
function mergeContent(remote: Partial<Content> | undefined): Content {
  if (!remote) return defaultContent;
  return {
    ...defaultContent,
    ...remote,
    chapters: { ...defaultContent.chapters, ...(remote.chapters ?? {}) },
    // Keep the requested letter verbatim even when older saved content exists.
    letter: defaultContent.letter,
    cinema: { ...defaultContent.cinema, ...(remote.cinema ?? {}) },
  };
}

async function fetchWithAuth(path: string, init: RequestInit = {}) {
  const headers: Record<string, string> = {
    ...(init.headers as Record<string, string> | undefined),
  };
  if (apiPassword) headers["Authorization"] = `Bearer ${apiPassword}`;
  return fetch(path, { ...init, headers, cache: "no-store" });
}

function loadLocal(): Content | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return mergeContent(JSON.parse(raw) as Partial<Content>);
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ *
 *  Settings context
 * ------------------------------------------------------------------ */
interface SettingsCtx {
  content: Content;
  /** merge a partial patch (top-level sections) and persist */
  update: (patch: Partial<Content>) => void;
  reset: () => void;
  savedAt: number | null;
  /** false until we've attempted to load (avoids a flash of old data) */
  ready: boolean;
  /** true when the backend accepted our content — saves are shared */
  online: boolean;
}

const Ctx = createContext<SettingsCtx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content>(defaultContent);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(false);
  const contentRef = useRef<Content>(content);

  /* restore any session password so the backend keeps working after reload */
  useEffect(() => {
    try {
      const pw = sessionStorage.getItem(API_PASSWORD_KEY);
      if (pw) apiPassword = pw;
    } catch {
      /* noop */
    }
  }, []);

  /* load: prefer the shared backend, fall back to this browser */
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const r = await fetchWithAuth("/api/content");
        if (r.ok) {
          const data = (await r.json()) as {
            content?: Partial<Content>;
            backend?: string;
          };
          if (active) {
            const merged = mergeContent(data.content);
            contentRef.current = merged;
            setContent(merged);
            setOnline(data.backend === "supabase");
          }
          return;
        }
      } catch {
        /* backend unreachable — use local storage */
      }
      const local = loadLocal();
      if (active && local) {
        contentRef.current = local;
        setContent(local);
      }
    })().finally(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback(async (next: Content) => {
    if (!apiPassword) return;
    try {
      await fetchWithAuth("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: next }),
      });
    } catch {
      /* offline / unauthed — local copy stands */
    }
  }, []);

  const update = useCallback(
    (patch: Partial<Content>) => {
      const next = { ...contentRef.current, ...patch };
      contentRef.current = next; // keep the ref synchronous so rapid edits don't clobber
      setContent(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* storage full — keep in-memory copy */
      }
      setSavedAt(Date.now());
      void persist(next);
    },
    [persist]
  );

  const reset = useCallback(() => {
    const next = defaultContent;
    contentRef.current = next;
    setContent(next);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* noop */
    }
    setSavedAt(Date.now());
    void persist(next);
  }, [persist]);

  const value = useMemo(
    () => ({ content, update, reset, savedAt, ready, online }),
    [content, update, reset, savedAt, ready, online]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings(): SettingsCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}

/* ------------------------------------------------------------------ *
 *  Image / audio helpers for the admin panel
 * ------------------------------------------------------------------ */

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

/**
 * Upload an image or audio file. When a backend is available and authed the
 * file is stored on disk and we return a URL; otherwise we fall back to a
 * local data URL so the panel still works in pure dev mode.
 */
export async function uploadFile(file: File): Promise<string> {
  const isAudio = file.type.startsWith("audio");
  const dataUrl = isAudio
    ? await audioFileToDataUrl(file)
    : await fileToDataUrl(file);

  if (!apiPassword) return dataUrl;

  try {
    const [head, b64] = dataUrl.split(",");
    const mime = (head.match(/data:([^;]+);/) || [])[1] || file.type;
    const r = await fetchWithAuth("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mime, data: b64, name: file.name }),
    });
    if (!r.ok) throw new Error("upload failed");
    const j = (await r.json()) as { url?: string };
    if (!j.url) throw new Error("no url returned");
    return j.url;
  } catch {
    return dataUrl; // graceful fallback to a local data URL
  }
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
