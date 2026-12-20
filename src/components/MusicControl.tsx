import { useEffect, useRef, useState } from "react";
import { Music, Pause } from "lucide-react";
import { useSettings } from "../lib/settings";

/* ---------------- source detection ---------------- */

export function youTubeId(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return m ? m[1] : null;
}
export function isTikTok(url: string): boolean {
  return /(^|\.)tiktok\.com/i.test(url) || /vm\.tiktok\.com/i.test(url);
}
export function isAudioSource(url: string): boolean {
  return (
    /\.(mp3|m4a|ogg|oga|wav|aac|flac|opus)(\?|#|$)/i.test(url) ||
    url.startsWith("data:audio") ||
    url.startsWith("blob:")
  );
}

/* ---------------- YouTube iframe api ---------------- */

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytPromise: Promise<any> | null = null;
function loadYouTube(): Promise<any> {
  if (ytPromise) return ytPromise;
  ytPromise = new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.appendChild(script);
  });
  return ytPromise;
}

/**
 * Background music, user controlled.
 * Accepts a direct audio file URL or a YouTube link (audio only, hidden
 * player). TikTok links cannot be played directly.
 */
export default function MusicControl({ light = false }: { light?: boolean }) {
  const { content } = useSettings();
  const url = content.musicUrl?.trim() ?? "";
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytRef = useRef<any>(null);
  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);

  const videoId = youTubeId(url);
  const direct = !videoId && isAudioSource(url);
  const playable = Boolean(videoId || direct);

  /* direct audio element */
  useEffect(() => {
    if (!direct) return;
    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = 0.5;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
      setPlaying(false);
    };
  }, [direct, url]);

  /* tear the youtube player down when the link changes or we leave */
  useEffect(() => {
    return () => {
      try {
        ytRef.current?.destroy?.();
      } catch {
        /* noop */
      }
      ytRef.current = null;
      ytHostRef.current?.remove();
      ytHostRef.current = null;
      setPlaying(false);
    };
  }, [videoId]);

  if (!playable) return null;

  const startYouTube = async () => {
    if (ytRef.current) {
      ytRef.current.playVideo();
      setPlaying(true);
      return;
    }
    setBusy(true);
    try {
      const YT = await loadYouTube();
      const host = document.createElement("div");
      host.style.cssText =
        "position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0.02;pointer-events:none;overflow:hidden;z-index:-1";
      document.body.appendChild(host);
      ytHostRef.current = host;
      ytRef.current = new YT.Player(host, {
        videoId: videoId!,
        playerVars: {
          autoplay: 1,
          controls: 0,
          loop: 1,
          playlist: videoId!,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (e: any) => {
            e.target.setVolume(45);
            e.target.playVideo();
            setPlaying(true);
            setBusy(false);
          },
          onStateChange: (e: any) => {
            const YTState = window.YT?.PlayerState;
            if (!YTState) return;
            if (e.data === YTState.PLAYING) setPlaying(true);
            if (e.data === YTState.PAUSED || e.data === YTState.ENDED)
              setPlaying(false);
          },
          onError: () => {
            setBusy(false);
            setPlaying(false);
          },
        },
      });
    } catch {
      setBusy(false);
      setPlaying(false);
    }
  };

  const toggle = async () => {
    if (busy) return;
    if (videoId) {
      if (playing) {
        ytRef.current?.pauseVideo?.();
        setPlaying(false);
      } else {
        await startYouTube();
      }
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  const fg = light ? "text-burgundy" : "text-champagne";
  return (
    <button
      onClick={toggle}
      title={content.musicTitle || "Background music"}
      aria-label={
        playing ? "Pause background music" : "Play background music"
      }
      aria-pressed={playing}
      className={`flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] ${fg} transition-opacity hover:opacity-60`}
    >
      {playing ? <Pause size={12} /> : <Music size={12} />}
      <span className="hidden sm:inline">
        {busy ? "LOADING" : playing ? "MUSIC ON" : "MUSIC"}
      </span>
      {playing && (
        <span className="flex items-end gap-[2px]" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-[2px] bg-gold"
              style={{
                height: 8,
                animation: `gold-breathe ${0.9 + i * 0.22}s ease-in-out infinite`,
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
        </span>
      )}
    </button>
  );
}
