import { useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  Music,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import {
  useSettings,
  uploadFile,
  setAuth,
  useSavedFlash,
} from "../lib/settings";
import { youTubeId, isTikTok, isAudioSource } from "../components/MusicControl";
import type { Content } from "../data/content";

const PASSWORD = "Adam@123";
const SESSION_KEY = "seven.admin";

const TABS = ["Music", "Photos", "Months", "Words", "Chapters"] as const;
type Tab = (typeof TABS)[number];

/* ---------------- small pieces ---------------- */

function Card({ children }: { children: ReactNode }) {
  return (
    <div className="border border-champagne/15 bg-wine/40 p-4 sm:p-5">{children}</div>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  const cls =
    "w-full border border-champagne/20 bg-burgundy/70 px-3 py-2.5 text-[16px] leading-snug text-ivory placeholder:text-ivory/25 focus:border-gold/60 focus:outline-none";
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[9px] tracking-[0.3em] text-champagne/50">
        {label}
      </span>
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={cls}
        />
      ) : (
        <input
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={cls}
        />
      )}
    </label>
  );
}

function ImageSlot({
  label,
  src,
  onReplace,
  onUrl,
}: {
  label: string;
  src: string;
  onReplace: (file: File) => void;
  onUrl: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(src);
  return (
    <div className="flex gap-3">
      <img
        src={src}
        alt={label}
        className="h-20 w-20 shrink-0 border border-champagne/20 object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[9px] tracking-[0.25em] text-champagne/50">{label}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            onClick={() => inputRef.current?.click()}
            className="flex min-h-[36px] items-center gap-1.5 border border-gold/40 px-3 font-mono text-[9px] tracking-[0.2em] text-champagne transition-colors hover:bg-gold hover:text-burgundy"
          >
            <ImagePlus size={12} /> UPLOAD
          </button>
          <button
            onClick={() => {
              setDraft(src);
              setEditing((v) => !v);
            }}
            className="min-h-[36px] border border-champagne/25 px-3 font-mono text-[9px] tracking-[0.2em] text-champagne/70 transition-colors hover:border-gold/60"
          >
            LINK
          </button>
        </div>
        {editing && (
          <div className="mt-2 flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="https://…"
              className="min-w-0 flex-1 border border-champagne/20 bg-burgundy/70 px-2 py-2 text-[16px] text-ivory focus:border-gold/60 focus:outline-none"
            />
            <button
              onClick={() => {
                if (draft.trim()) onUrl(draft.trim());
                setEditing(false);
              }}
              aria-label="Apply image link"
              className="flex w-10 items-center justify-center border border-gold/50 text-champagne"
            >
              <Check size={14} />
            </button>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onReplace(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      className="flex w-full items-center justify-between gap-4 border border-champagne/15 bg-burgundy/40 p-4 text-left"
    >
      <span>
        <span className="block font-display text-lg text-ivory">{label}</span>
        <span className="mt-0.5 block font-mono text-[9px] leading-relaxed tracking-[0.15em] text-champagne/45">
          {hint}
        </span>
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-gold" : "bg-champagne/20"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-burgundy transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

/* ---------------- the panel ---------------- */

export default function Admin({ go }: { go: (id: string) => void }) {
  const { content, update, reset, savedAt, online } = useSettings();
  const saved = useSavedFlash(savedAt);
  const [authed, setAuthed] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Tab>("Music");
  const musicInput = useRef<HTMLInputElement>(null);
  const importInput = useRef<HTMLInputElement>(null);

  const submit = () => {
    if (pw === PASSWORD) {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* noop */
      }
      setAuth(pw);
      setAuthed(true);
      setError(false);
    } else {
      setError(true);
    }
  };

  const applyImage = async (apply: (url: string) => void, file: File) => {
    setBusy(true);
    try {
      apply(await uploadFile(file));
    } finally {
      setBusy(false);
    }
  };

  const exportContent = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "content.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importContent = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as Partial<Content>;
      update(parsed);
    } catch {
      alert("That file could not be read.");
    }
  };

  /* ---------------- password gate ---------------- */
  if (!authed) {
    return (
      <div className="burgundy-texture flex min-h-[100svh] flex-col items-center justify-center bg-burgundy px-5 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm border border-champagne/20 bg-wine/50 p-7"
        >
          <Lock size={18} className="mx-auto text-gold" />
          <h1 className="mt-4 text-center font-display text-3xl text-ivory">
            SEVEN<span className="text-gold">.</span>
          </h1>
          <p className="mt-1 text-center font-mono text-[9px] tracking-[0.4em] text-champagne/50">
            PRIVATE ADMIN
          </p>
          <div className="relative mt-6">
            <input
              type={showPw ? "text" : "password"}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="password"
              aria-label="Admin password"
              className="w-full border border-champagne/25 bg-burgundy/70 px-3 py-3 pr-11 text-center text-[16px] text-ivory placeholder:text-ivory/30 focus:border-gold/60 focus:outline-none"
            />
            <button
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-champagne/60"
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {error && (
            <p className="mt-3 text-center font-mono text-[10px] tracking-[0.25em] text-red-300">
              WRONG PASSWORD
            </p>
          )}
          <button
            onClick={submit}
            className="mt-4 min-h-[46px] w-full border border-gold/50 font-mono text-[10px] tracking-[0.35em] text-champagne transition-colors hover:bg-gold hover:text-burgundy"
          >
            ENTER
          </button>
          <button
            onClick={() => go("cover")}
            className="mt-5 w-full text-center font-mono text-[9px] tracking-[0.3em] text-champagne/50 transition-colors hover:text-champagne"
          >
            ← BACK TO THE EXPERIENCE
          </button>
        </motion.div>
      </div>
    );
  }

  /* ---------------- panel ---------------- */
  const musicStatus = youTubeId(content.musicUrl)
    ? "YouTube — plays audio only, hidden player"
    : isTikTok(content.musicUrl)
      ? "TikTok links can't play directly. Save the sound as an mp3 and upload it, or paste an mp3 link."
      : isAudioSource(content.musicUrl)
        ? "Audio file — ready to play"
        : content.musicUrl
          ? "Unrecognised link — use a YouTube link or an mp3/m4a file"
          : "No music set";

  return (
    <div className="burgundy-texture min-h-[100svh] bg-burgundy">
      {/* sticky header */}
      <header className="sticky top-0 z-30 border-b border-champagne/15 bg-burgundy/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate font-display text-xl text-ivory">
              SEVEN<span className="text-gold">.</span> — Admin
            </h1>
            <p className="font-mono text-[8px] tracking-[0.3em] text-champagne/45">
              <span className={online ? "text-gold/80" : "text-champagne/40"}>
                {online ? "● LIVE" : "○ LOCAL"}
              </span>{" "}
              {saved ? "SAVED ✓" : busy ? "WORKING…" : "CHANGES SAVE AS YOU TYPE"}
            </p>
          </div>
          <button
            onClick={() => go("cover")}
            className="flex min-h-[40px] shrink-0 items-center gap-2 border border-champagne/25 px-3 font-mono text-[9px] tracking-[0.25em] text-champagne"
          >
            <ArrowLeft size={12} /> EXIT
          </button>
        </div>
        {/* tabs */}
        <nav className="thin-scroll mx-auto flex max-w-3xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6" aria-label="Admin sections">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              aria-current={tab === t ? "true" : undefined}
              className={`min-h-[38px] shrink-0 border px-3 font-mono text-[10px] tracking-[0.2em] transition-colors ${
                tab === t
                  ? "border-gold/60 bg-gold/15 text-champagne"
                  : "border-transparent text-champagne/50 hover:text-champagne"
              }`}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-5 pb-24 sm:px-6">
        {/* ---------------- music ---------------- */}
        {tab === "Music" && (
          <>
            <Card>
              <h2 className="font-mono text-[10px] tracking-[0.35em] text-gold">
                BACKGROUND MUSIC
              </h2>
              <div className="mt-4 space-y-4">
                <Field
                  label="YOUTUBE LINK OR AUDIO FILE URL"
                  value={content.musicUrl}
                  placeholder="https://youtube.com/watch?v=… or https://…/song.mp3"
                  onChange={(v) => update({ musicUrl: v })}
                />
                <Field
                  label="TRACK NAME (SHOWN ON HOVER)"
                  value={content.musicTitle}
                  onChange={(v) => update({ musicTitle: v })}
                />
                <p
                  className={`font-mono text-[10px] leading-relaxed tracking-[0.1em] ${
                    isTikTok(content.musicUrl) ? "text-amber-300/80" : "text-champagne/45"
                  }`}
                >
                  {musicStatus}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => musicInput.current?.click()}
                    className="flex min-h-[42px] items-center gap-2 border border-gold/40 px-4 font-mono text-[9px] tracking-[0.2em] text-champagne transition-colors hover:bg-gold hover:text-burgundy"
                  >
                    <Upload size={12} /> UPLOAD AUDIO
                  </button>
                  <input
                    ref={musicInput}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setBusy(true);
                      try {
                        update({ musicUrl: await uploadFile(f) });
                      } finally {
                        setBusy(false);
                      }
                      e.target.value = "";
                    }}
                  />
                  {content.musicUrl && (
                    <button
                      onClick={() => update({ musicUrl: "", musicTitle: "" })}
                      className="flex min-h-[42px] items-center gap-2 border border-red-300/40 px-4 font-mono text-[9px] tracking-[0.2em] text-red-200"
                    >
                      <Trash2 size={12} /> REMOVE
                    </button>
                  )}
                </div>
              </div>
            </Card>
            <Card>
              <p className="font-mono text-[10px] leading-relaxed tracking-[0.1em] text-champagne/45">
                Music starts only when someone taps MUSIC in the top bar — browsers
                never allow sound before a tap. YouTube links play as audio only.
                TikTok has no playable audio link, so convert the sound to mp3
                first. Use music you have the right to share.
              </p>
            </Card>
          </>
        )}

        {/* ---------------- photos ---------------- */}
        {tab === "Photos" && (
          <div className="space-y-4">
            <p className="font-mono text-[10px] leading-relaxed tracking-[0.1em] text-champagne/45">
              The archive collage. Replace each photograph and write a short
              caption — the handwriting style is automatic.
            </p>
            {content.photographs.map((p, i) => (
              <Card key={p.id}>
                <div className="space-y-3">
                  <ImageSlot
                    label={`PLATE ${String(i + 1).padStart(2, "0")}`}
                    src={p.src}
                    onReplace={(f) =>
                      applyImage(
                        (url) =>
                          update({
                            photographs: content.photographs.map((x, j) =>
                              j === i ? { ...x, src: url } : x
                            ),
                          }),
                        f
                      )
                    }
                    onUrl={(url) =>
                      update({
                        photographs: content.photographs.map((x, j) =>
                          j === i ? { ...x, src: url } : x
                        ),
                      })
                    }
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field
                      label="CAPTION"
                      value={p.caption}
                      onChange={(v) =>
                        update({
                          photographs: content.photographs.map((x, j) =>
                            j === i ? { ...x, caption: v } : x
                          ),
                        })
                      }
                    />
                    <Field
                      label="DATE"
                      value={p.date}
                      placeholder="e.g. 14.03"
                      onChange={(v) =>
                        update({
                          photographs: content.photographs.map((x, j) =>
                            j === i ? { ...x, date: v } : x
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              </Card>
            ))}
            <Card>
              <h2 className="mb-3 font-mono text-[10px] tracking-[0.35em] text-gold">
                CINEMA TICKET PHOTO
              </h2>
              <ImageSlot
                label="TICKET"
                src={content.cinema.src}
                onReplace={(f) =>
                  applyImage(
                    (url) => update({ cinema: { ...content.cinema, src: url } }),
                    f
                  )
                }
                onUrl={(url) => update({ cinema: { ...content.cinema, src: url } })}
              />
            </Card>
          </div>
        )}

        {/* ---------------- months ---------------- */}
        {tab === "Months" && (
          <div className="space-y-4">
            <p className="font-mono text-[10px] leading-relaxed tracking-[0.1em] text-champagne/45">
              One card for each month. Tap a number in the chapter to see it.
            </p>
            {content.memories.map((m, i) => (
              <Card key={m.id}>
                <div className="space-y-3">
                  <p className="font-mono text-[9px] tracking-[0.35em] text-gold">
                    {m.num} — {m.title.toUpperCase()}
                  </p>
                  <ImageSlot
                    label="PHOTOGRAPH"
                    src={m.src}
                    onReplace={(f) =>
                      applyImage(
                        (url) =>
                          update({
                            memories: content.memories.map((x, j) =>
                              j === i ? { ...x, src: url } : x
                            ),
                          }),
                        f
                      )
                    }
                    onUrl={(url) =>
                      update({
                        memories: content.memories.map((x, j) =>
                          j === i ? { ...x, src: url } : x
                        ),
                      })
                    }
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field
                      label="TITLE"
                      value={m.title}
                      onChange={(v) =>
                        update({
                          memories: content.memories.map((x, j) =>
                            j === i ? { ...x, title: v } : x
                          ),
                        })
                      }
                    />
                    <Field
                      label="DATE"
                      value={m.date}
                      placeholder="e.g. 12.02"
                      onChange={(v) =>
                        update({
                          memories: content.memories.map((x, j) =>
                            j === i ? { ...x, date: v } : x
                          ),
                        })
                      }
                    />
                  </div>
                  <Field
                    label="CAPTION (HANDWRITTEN)"
                    value={m.caption}
                    onChange={(v) =>
                      update({
                        memories: content.memories.map((x, j) =>
                          j === i ? { ...x, caption: v } : x
                        ),
                      })
                    }
                  />
                  <Field
                    label="MESSAGE"
                    value={m.message}
                    multiline
                    onChange={(v) =>
                      update({
                        memories: content.memories.map((x, j) =>
                          j === i ? { ...x, message: v } : x
                        ),
                      })
                    }
                  />
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* ---------------- words ---------------- */}
        {tab === "Words" && (
          <div className="space-y-4">
            <Card>
              <h2 className="font-mono text-[10px] tracking-[0.35em] text-gold">
                THE LETTER
              </h2>
              <div className="mt-4 space-y-3">
                <Field
                  label="GREETING"
                  value={content.letter.greeting}
                  onChange={(v) =>
                    update({ letter: { ...content.letter, greeting: v } })
                  }
                />
                <Field
                  label="BODY — ONE PARAGRAPH PER LINE"
                  value={content.letter.paragraphs.join("\n")}
                  multiline
                  onChange={(v) =>
                    update({
                      letter: { ...content.letter, paragraphs: v.split("\n") },
                    })
                  }
                />
                <Field
                  label="SIGNOFF"
                  value={content.letter.signoff}
                  onChange={(v) =>
                    update({ letter: { ...content.letter, signoff: v } })
                  }
                />
              </div>
            </Card>

            <Card>
              <h2 className="font-mono text-[10px] tracking-[0.35em] text-gold">
                THE FLOWER
              </h2>
              <div className="mt-4">
                <Field
                  label="LINE UNDER THE FLOWER"
                  value={content.flowerMessage}
                  onChange={(v) => update({ flowerMessage: v })}
                />
              </div>
            </Card>

            <Card>
              <h2 className="font-mono text-[10px] tracking-[0.35em] text-gold">
                LITTLE THINGS (OPTIONAL CHAPTER)
              </h2>
              <div className="mt-4 space-y-4">
                {content.littleThings.map((item, i) => (
                  <div key={item.id} className="space-y-2 border-b border-champagne/10 pb-3 last:border-0">
                    <Field
                      label={`PHRASE ${String(i + 1).padStart(2, "0")}`}
                      value={item.phrase}
                      onChange={(v) =>
                        update({
                          littleThings: content.littleThings.map((x, j) =>
                            j === i ? { ...x, phrase: v } : x
                          ),
                        })
                      }
                    />
                    <Field
                      label="MEANING"
                      value={item.meaning}
                      multiline
                      onChange={(v) =>
                        update({
                          littleThings: content.littleThings.map((x, j) =>
                            j === i ? { ...x, meaning: v } : x
                          ),
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h2 className="font-mono text-[10px] tracking-[0.35em] text-gold">
                ABOUT
              </h2>
              <div className="mt-4">
                <Field
                  label="ABOUT TEXT"
                  value={content.aboutText}
                  multiline
                  onChange={(v) => update({ aboutText: v })}
                />
              </div>
            </Card>
          </div>
        )}

        {/* ---------------- chapters ---------------- */}
        {tab === "Chapters" && (
          <div className="space-y-4">
            <p className="font-mono text-[10px] leading-relaxed tracking-[0.1em] text-champagne/45">
              Switch chapters on or off. The numbers renumber themselves.
            </p>
            <Toggle
              label="Little Things"
              hint="Inside jokes, nicknames and phrases."
              checked={content.chapters.littleThings}
              onChange={(v) =>
                update({ chapters: { ...content.chapters, littleThings: v } })
              }
            />
            <Toggle
              label="Cinema Day"
              hint="The preserved cinema ticket."
              checked={content.chapters.cinema}
              onChange={(v) =>
                update({ chapters: { ...content.chapters, cinema: v } })
              }
            />

            <Card>
              <h2 className="font-mono text-[10px] tracking-[0.35em] text-gold">
                CINEMA DAY DETAILS
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field
                  label="DATE"
                  value={content.cinema.date}
                  onChange={(v) =>
                    update({ cinema: { ...content.cinema, date: v } })
                  }
                />
                <Field
                  label="FILM"
                  value={content.cinema.film}
                  onChange={(v) =>
                    update({ cinema: { ...content.cinema, film: v } })
                  }
                />
                <Field
                  label="SEAT"
                  value={content.cinema.seat}
                  onChange={(v) =>
                    update({ cinema: { ...content.cinema, seat: v } })
                  }
                />
                <Field
                  label="TICKET №"
                  value={content.cinema.ticketNo}
                  onChange={(v) =>
                    update({ cinema: { ...content.cinema, ticketNo: v } })
                  }
                />
              </div>
              <div className="mt-3">
                <Field
                  label="DESCRIPTION"
                  value={content.cinema.description}
                  multiline
                  onChange={(v) =>
                    update({ cinema: { ...content.cinema, description: v } })
                  }
                />
              </div>
            </Card>

            <Card>
              <h2 className="font-mono text-[10px] tracking-[0.35em] text-gold">
                PUBLISHING
              </h2>
              <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-[0.1em] text-champagne/45">
                {online
                  ? "Your changes are saved to the site and show for everyone who visits. Export a backup whenever you like."
                  : "You're editing in this browser only — the site backend isn't reachable. Export below to keep a backup, or run the site with `npm run start` so changes are saved for everyone."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={exportContent}
                  className="flex min-h-[42px] items-center gap-2 border border-gold/40 px-4 font-mono text-[9px] tracking-[0.2em] text-champagne transition-colors hover:bg-gold hover:text-burgundy"
                >
                  <Download size={12} /> EXPORT CONTENT
                </button>
                <button
                  onClick={() => importInput.current?.click()}
                  className="flex min-h-[42px] items-center gap-2 border border-champagne/25 px-4 font-mono text-[9px] tracking-[0.2em] text-champagne/80"
                >
                  <Upload size={12} /> IMPORT
                </button>
                <input
                  ref={importInput}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) importContent(f);
                    e.target.value = "";
                  }}
                />
                <button
                  onClick={() => {
                    if (window.confirm("Reset everything to the original placeholders?")) reset();
                  }}
                  className="flex min-h-[42px] items-center gap-2 border border-red-300/40 px-4 font-mono text-[9px] tracking-[0.2em] text-red-200"
                >
                  <RotateCcw size={12} /> RESET
                </button>
              </div>
            </Card>

            <Card>
              <p className="font-mono text-[10px] leading-relaxed tracking-[0.1em] text-champagne/45">
                <Music size={11} className="mr-1 inline" /> This panel is hidden at{" "}
                <span className="text-champagne">#/admin</span>. It is not linked
                anywhere in the experience. For real privacy, protect the whole site
                with a password on your host — a secret URL is not protection.
              </p>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
