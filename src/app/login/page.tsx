"use client";

import { AnimatePresence, motion, useAnimate } from "motion/react";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { AmbientChart } from "@/components/ui/ambient-chart";
import { BrandMark, Wordmark } from "@/components/ui/brand";
import { cn } from "@/lib/utils";

type Status = "idle" | "loading" | "error" | "success";

function safeNext() {
  if (typeof window === "undefined") return "/";
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";
  return next;
}

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [scope, animate] = useAnimate();
  const inputRef = useRef<HTMLInputElement>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!password || status === "loading" || status === "success") return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setStatus("success");
        setTimeout(() => window.location.assign(safeNext()), 900);
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setStatus("error");
      setMessage(
        body.error === "not_configured" ? "The access password hasn't been set on the server yet (SITE_PASSWORD)." : "That password didn't work. Try again.",
      );
      animate(scope.current, { x: [0, -10, 9, -6, 4, 0] }, { duration: 0.45 });
      inputRef.current?.select();
    } catch {
      setStatus("error");
      setMessage("Couldn't reach the server. Check your connection.");
    }
  }

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-16">
      <AmbientChart className="absolute inset-x-0 bottom-0 h-[58vh] w-full opacity-[0.16]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.06] blur-[120px]" />

      <AnimatePresence>
        {status === "success" && (
          <motion.div
            className="pointer-events-none fixed left-1/2 top-1/2 z-50 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
            initial={{ scale: 0, opacity: 0.9 }}
            animate={{ scale: 40, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 24, filter: "blur(12px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[440px]"
      >
        <div className="mb-10 flex items-center justify-center gap-3">
          <BrandMark size={34} />
          <Wordmark className="text-[20px]" />
        </div>

        <h1 className="text-center text-[44px] font-medium leading-[1.02] tracking-[-0.045em] text-white sm:text-[54px]">
          Learn to <span className="font-serif font-normal italic tracking-[-0.02em]">read</span>
          <br />
          the market.
        </h1>
        <p className="mx-auto mt-5 max-w-[340px] text-center text-[15px] leading-relaxed text-white/50">
          A guided day-trading program with live charts and hands-on practice. Enter the access password to continue.
        </p>

        <form ref={scope} onSubmit={onSubmit} className="mt-10">
          <div
            className={cn(
              "glass edge-highlight flex items-center gap-2 rounded-full p-1.5 pl-5 transition-[border-color,box-shadow] duration-300",
              "focus-within:border-white/25 focus-within:shadow-[0_0_0_6px_rgba(255,255,255,0.05)]",
              status === "error" && "border-down/40",
            )}
          >
            <LockKeyhole className="h-4 w-4 shrink-0 text-sky-300" strokeWidth={2.2} />
            <input
              ref={inputRef}
              type={show ? "text" : "password"}
              autoFocus
              autoComplete="current-password"
              placeholder="Access password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (status === "error") setStatus("idle");
              }}
              className="h-11 min-w-0 flex-1 bg-transparent text-[15px] text-white placeholder:text-white/30 focus:outline-none"
              aria-label="Access password"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="grid h-9 w-9 place-items-center rounded-full text-white/40 transition-colors hover:bg-white/[0.06] hover:text-white/80"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              disabled={!password || status === "loading"}
              className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-black shadow-[0_8px_30px_-8px_rgba(255,255,255,0.6)] transition-opacity disabled:opacity-30"
              aria-label="Enter"
            >
              {status === "loading" ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/20 border-t-black" />
              ) : (
                <ArrowRight className="h-[18px] w-[18px]" />
              )}
            </motion.button>
          </div>

          <div className="mt-4 h-5 text-center text-[13px]">
            <AnimatePresence mode="wait">
              {message && (
                <motion.p key={message} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-down">
                  {message}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </form>

        <p className="mt-12 text-center text-[11px] uppercase tracking-[0.18em] text-white/25">Educational use only · Not financial advice</p>
      </motion.div>
    </main>
  );
}
