"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Award, Sparkles, TrendingUp, Info, X } from "lucide-react";
import { ACCENTS } from "@/components/ui/icons";
import { useEffect, type ReactNode } from "react";
import { useStore } from "@/lib/store";

export function Providers({ children }: { children: ReactNode }) {
  const reduceMotion = useStore((s) => s.settings.reduceMotion);
  const candleStyle = useStore((s) => s.settings.candleStyle);

  // Progress lives in localStorage; load it once we're on the client.
  useEffect(() => {
    void useStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.candles = candleStyle;
  }, [candleStyle]);

  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
      {children}
      <Toaster />
    </MotionConfig>
  );
}

function Toaster() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[80] flex flex-col items-center gap-2 px-4 md:bottom-8 md:items-end md:pr-8">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = t.kind === "achievement" ? Award : t.kind === "level" ? TrendingUp : t.kind === "xp" ? Sparkles : Info;
          const tone = t.kind === "achievement" ? ACCENTS.amber : t.kind === "level" ? ACCENTS.lime : t.kind === "xp" ? ACCENTS.violet : ACCENTS.sky;
          const big = t.kind === "achievement" || t.kind === "level";
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.92, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 12, scale: 0.96, filter: "blur(6px)", transition: { duration: 0.25 } }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl ${
                big ? "border-white/25 bg-white text-black" : "border-white/10 bg-[#111]/90 text-white"
              }`}
            >
              <span className={`grid h-8 w-8 place-items-center rounded-xl border ${big ? `bg-black/5 ${tone.onLight} border-black/10` : tone.well}`}>
                <Icon className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[13px] font-medium">
                  {t.title}
                  {t.amount ? <span className={`font-mono text-[12px] ${big ? "text-black/60" : "text-white/55"}`}>+{t.amount} XP</span> : null}
                </div>
                {t.body && <div className={`text-[12px] ${big ? "text-black/60" : "text-white/50"}`}>{t.body}</div>}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className={`ml-1 rounded-full p-1 ${big ? "text-black/40 hover:text-black" : "text-white/30 hover:text-white"}`}
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
