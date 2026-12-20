import { motion } from "framer-motion";
import { createContext, useContext, type ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** the visible chapter number, supplied by App so renumbering stays automatic */
export const ChapterNumContext = createContext<string>("");
export const useChapterNum = (fallback: string) =>
  useContext(ChapterNumContext) || fallback;

export function FadeUp({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.7, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ChapterHeading({
  title,
  sub,
  light = false,
}: {
  num?: string;
  title: string;
  sub: string;
  light?: boolean;
}) {
  const fg = light ? "text-burgundy" : "text-ivory";
  const dim = light ? "text-burgundy/55" : "text-champagne/55";
  return (
    <div className="px-5 pt-20 sm:px-8 sm:pt-24">
      <h2 className={`font-display text-4xl font-medium leading-none sm:text-6xl ${fg}`}>
        {title}
      </h2>
      <p className={`mt-2 max-w-md font-display text-lg italic sm:text-xl ${dim}`}>{sub}</p>
    </div>
  );
}
