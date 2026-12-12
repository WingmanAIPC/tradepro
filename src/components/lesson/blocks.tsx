"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ArrowRight, Check, ChevronLeft, ChevronRight, KeyRound, Lightbulb, Pause, Play, Quote, RotateCcw, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Block, Question, ScenarioChoice } from "@/lib/curriculum/types";
import { shuffled } from "@/lib/curriculum/quiz";
import { cn } from "@/lib/utils";
import { WidgetView } from "@/components/widgets";
import { Figure } from "./figure";
import { RichText } from "./rich-text";

const ease = [0.16, 1, 0.3, 1] as const;

export function BlockView({ block, salt }: { block: Block; salt: string }) {
  switch (block.kind) {
    case "p":
      return (
        <p className="prose-lesson text-[16px] leading-[1.75] text-white/68 md:text-[17px]">
          <RichText text={block.text} />
        </p>
      );

    case "list":
      return block.ordered ? (
        <ol className="prose-lesson space-y-2.5">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3.5 text-[15.5px] leading-relaxed text-white/68">
              <span className="mt-[3px] grid h-5 w-5 shrink-0 place-items-center rounded-full border border-white/15 font-mono text-[10.5px] text-white/60">
                {i + 1}
              </span>
              <span>
                <RichText text={item} />
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="prose-lesson space-y-2.5">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3.5 text-[15.5px] leading-relaxed text-white/68">
              <span className="mt-[11px] h-px w-3 shrink-0 bg-white/40" />
              <span>
                <RichText text={item} />
              </span>
            </li>
          ))}
        </ul>
      );

    case "callout":
      return <Callout tone={block.tone} title={block.title} text={block.text} />;

    case "figure":
      return (
        <figure className="overflow-hidden rounded-[22px] border border-white/[0.07] bg-gradient-to-b from-white/[0.03] to-transparent p-3 md:p-4">
          <Figure id={block.figure} />
          {block.caption && (
            <figcaption className="prose-lesson mt-3 px-1 text-[13px] leading-relaxed text-white/45">
              <RichText text={block.caption} />
            </figcaption>
          )}
        </figure>
      );

    case "figures":
      return (
        <div className={cn("grid gap-3", block.items.length >= 2 && "md:grid-cols-2", block.items.length === 3 && "lg:grid-cols-3")}>
          {block.items.map((f, i) => (
            <figure key={i} className="overflow-hidden rounded-[20px] border border-white/[0.07] bg-gradient-to-b from-white/[0.03] to-transparent p-2.5">
              <Figure id={f.figure} compact />
              <figcaption className="prose-lesson mt-2 px-1 text-[12.5px] leading-relaxed text-white/50">
                <RichText text={f.caption} />
              </figcaption>
            </figure>
          ))}
        </div>
      );

    case "widget":
      return <WidgetView id={block.widget} />;

    case "check":
      return <QuickCheck question={block.question} salt={salt} />;

    case "compare":
      return (
        <div className="grid gap-3 md:grid-cols-2">
          {[block.left, block.right].map((side, k) => (
            <div key={k} className={cn("rounded-[20px] border p-5", k === 0 ? "border-white/[0.08] bg-white/[0.02]" : "border-white/[0.14] bg-white/[0.045]")}>
              <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">{side.title}</div>
              <ul className="prose-lesson mt-3 space-y-2">
                {side.items.map((item, i) => (
                  <li key={i} className="flex gap-2.5 text-[14.5px] leading-relaxed text-white/70">
                    <span className={cn("mt-[9px] h-1 w-1 shrink-0 rounded-full", k === 0 ? "bg-white/35" : "bg-white")} />
                    <span>
                      <RichText text={item} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );

    case "steps":
      return (
        <ol className="relative space-y-5 pl-1">
          <span aria-hidden className="absolute bottom-4 left-[15px] top-4 w-px bg-gradient-to-b from-white/25 via-white/10 to-transparent" />
          {block.items.map((s, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.6, delay: i * 0.06, ease }}
              className="relative flex gap-4"
            >
              <span className="relative z-10 grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full border border-white/20 bg-[#0b0b0b] font-mono text-[12px] text-white">
                {i + 1}
              </span>
              <div className="pt-1">
                <div className="text-[15px] font-medium text-white">{s.title}</div>
                <div className="prose-lesson mt-1 text-[14.5px] leading-relaxed text-white/60">
                  <RichText text={s.text} />
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      );

    case "stats":
      return (
        <div className={cn("grid gap-3", block.items.length >= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
          {block.items.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.07, ease }}
              className="rounded-[20px] border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-white/[0.01] p-4"
            >
              <div className="text-[11px] uppercase tracking-[0.14em] text-white/40">{s.label}</div>
              <div className="mt-2 font-mono text-[24px] tracking-[-0.02em] text-white">{s.value}</div>
              {s.hint && <div className="mt-1 text-[12px] text-white/40">{s.hint}</div>}
            </motion.div>
          ))}
        </div>
      );

    case "formula":
      return (
        <div className="rounded-[20px] border border-white/[0.08] bg-[#090909] p-5">
          <div className="space-y-1.5 font-mono text-[14px] leading-relaxed text-white/85">
            {block.lines.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
          {block.note && (
            <div className="prose-lesson mt-3 border-t border-white/[0.06] pt-3 text-[13px] text-white/45">
              <RichText text={block.note} />
            </div>
          )}
        </div>
      );

    case "terms":
      return (
        <dl className="grid gap-2.5 sm:grid-cols-2">
          {block.items.map((t, i) => (
            <div key={i} className="rounded-[18px] border border-white/[0.07] bg-white/[0.02] p-4">
              <dt className="text-[14px] font-medium text-white">{t.term}</dt>
              <dd className="prose-lesson mt-1 text-[13.5px] leading-relaxed text-white/55">
                <RichText text={t.def} />
              </dd>
            </div>
          ))}
        </dl>
      );

    case "scenario":
      return <Scenario prompt={block.prompt} choices={block.choices} />;

    case "walkthrough":
      return <Walkthrough figure={block.figure} steps={block.steps} />;

    case "practice":
      return (
        <Link
          href={block.href}
          className="group relative flex items-center gap-4 overflow-hidden rounded-[22px] border border-white/[0.12] bg-gradient-to-r from-white/[0.08] to-white/[0.02] p-5 transition-colors hover:border-white/25"
        >
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">Try it</div>
            <div className="mt-1 text-[16px] font-medium text-white">{block.label}</div>
            <div className="prose-lesson mt-1 text-[13.5px] leading-relaxed text-white/55">
              <RichText text={block.text} />
            </div>
          </div>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-black transition-transform duration-500 group-hover:translate-x-1">
            <ArrowRight className="h-4.5 w-4.5" />
          </span>
        </Link>
      );
  }
}

/* ───────────────────────── callout ───────────────────────── */

function Callout({ tone, title, text }: { tone: "key" | "tip" | "warn" | "quote"; title?: string; text: string }) {
  if (tone === "quote") {
    return (
      <figure className="relative rounded-[22px] border border-white/[0.06] bg-gradient-to-br from-white/[0.05] to-transparent px-6 py-6 md:px-8">
        <Quote className="absolute left-5 top-5 h-5 w-5 text-amber-200/90" />
        <blockquote className="prose-lesson pl-8 font-serif text-[22px] italic leading-snug text-white/90 md:text-[25px]">
          <RichText text={text} />
        </blockquote>
        {title && <figcaption className="mt-3 pl-8 text-[12px] uppercase tracking-[0.16em] text-white/35">{title}</figcaption>}
      </figure>
    );
  }
  const meta = {
    key: { icon: KeyRound, label: "Key idea", cls: "border-sky-300/35 bg-sky-400/12", iconCls: "text-sky-300", labelCls: "text-sky-200" },
    tip: { icon: Lightbulb, label: "Tip", cls: "border-amber-300/35 bg-amber-400/12", iconCls: "text-amber-300", labelCls: "text-amber-200" },
    warn: { icon: AlertTriangle, label: "Watch out", cls: "border-warn/40 bg-warn/10", iconCls: "text-warn", labelCls: "text-warn" },
  }[tone];
  const Icon = meta.icon;
  return (
    <div className={cn("relative flex gap-3.5 overflow-hidden rounded-[20px] border p-5", meta.cls)}>
      {tone === "key" && <div aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-sky-200 via-sky-300/70 to-sky-400/10" />}
      <Icon className={cn("mt-0.5 h-[18px] w-[18px] shrink-0", meta.iconCls)} strokeWidth={2.2} />
      <div>
        <div className={cn("text-[11px] font-medium uppercase tracking-[0.16em]", meta.labelCls)}>
          {title ?? meta.label}
        </div>
        <div className="prose-lesson mt-1.5 text-[15px] leading-relaxed text-white/80">
          <RichText text={text} />
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── quick check ───────────────────────── */

export function QuickCheck({ question, salt }: { question: Question; salt: string }) {
  const q = useMemo(() => shuffled(question, salt), [question, salt]);
  const [picked, setPicked] = useState<number | null>(null);
  const correct = picked === q.answer;
  return (
    <div className="rounded-[22px] border border-white/[0.1] bg-gradient-to-b from-white/[0.04] to-white/[0.01] p-5">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
        <span className="h-1.5 w-1.5 rounded-full bg-white" /> Quick check
      </div>
      <div className="mt-2 text-[16px] leading-snug text-white">{q.prompt}</div>
      {q.figure && (
        <div className="mt-4">
          <Figure id={q.figure} compact />
        </div>
      )}
      <div className="mt-4 grid gap-2">
        {q.options.map((opt, i) => (
          <OptionButton
            key={i}
            index={i}
            label={opt}
            state={picked === null ? "idle" : i === q.answer ? "correct" : i === picked ? "wrong" : "dim"}
            disabled={picked !== null}
            onClick={() => setPicked(i)}
          />
        ))}
      </div>
      <AnimatePresence>
        {picked !== null && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.45, ease }}
            className="overflow-hidden"
          >
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-black/30 p-4">
              <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full", correct ? "bg-white text-black" : "bg-down/20 text-down")}>
                {correct ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
              </span>
              <div className="flex-1">
                <div className="text-[14px] font-medium text-white">{correct ? "Nice." : "Not quite."}</div>
                <div className="prose-lesson mt-0.5 text-[13.5px] leading-relaxed text-white/60">
                  <RichText text={q.explain} />
                </div>
              </div>
              {!correct && (
                <button onClick={() => setPicked(null)} className="flex items-center gap-1 text-[12px] text-white/50 hover:text-white">
                  <RotateCcw className="h-3.5 w-3.5" /> Retry
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function OptionButton({
  index,
  label,
  state,
  disabled,
  onClick,
}: {
  index: number;
  label: string;
  state: "idle" | "correct" | "wrong" | "dim" | "selected";
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      whileHover={disabled ? undefined : { x: 3 }}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      onClick={onClick}
      disabled={disabled}
      animate={state === "wrong" ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
      transition={{ duration: 0.4 }}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[14.5px] transition-colors duration-300",
        state === "idle" && "border-white/[0.09] bg-white/[0.02] text-white/80 hover:border-white/25 hover:bg-white/[0.05]",
        state === "selected" && "border-white/60 bg-white/[0.08] text-white",
        state === "correct" && "border-white bg-white text-black",
        state === "wrong" && "border-down/50 bg-down/10 text-white",
        state === "dim" && "border-white/[0.05] text-white/35",
      )}
    >
      <span
        className={cn(
          "grid h-6 w-6 shrink-0 place-items-center rounded-lg font-mono text-[11px]",
          state === "correct" ? "bg-black text-white" : state === "wrong" ? "bg-down/25 text-down" : "bg-white/[0.07] text-white/55",
        )}
      >
        {state === "correct" ? <Check className="h-3.5 w-3.5" /> : state === "wrong" ? <X className="h-3.5 w-3.5" /> : String.fromCharCode(65 + index)}
      </span>
      <span className="flex-1">{label}</span>
    </motion.button>
  );
}

/* ───────────────────────── scenario ───────────────────────── */

function Scenario({ prompt, choices }: { prompt: string; choices: ScenarioChoice[] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const choice = picked !== null ? choices[picked] : null;
  const verdict = { good: "Strong choice", ok: "Reasonable, but…", bad: "Risky choice" };
  return (
    <div className="rounded-[22px] border border-white/[0.1] bg-gradient-to-br from-white/[0.05] via-white/[0.015] to-transparent p-5 md:p-6">
      <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">What would you do?</div>
      <div className="prose-lesson mt-2 text-[16px] leading-relaxed text-white">
        <RichText text={prompt} />
      </div>
      <div className="mt-4 grid gap-2">
        {choices.map((c, i) => (
          <motion.button
            key={i}
            whileTap={{ scale: 0.985 }}
            onClick={() => setPicked(i)}
            className={cn(
              "rounded-2xl border px-4 py-3 text-left text-[14.5px] transition-colors duration-300",
              picked === i
                ? c.verdict === "good"
                  ? "border-white bg-white text-black"
                  : c.verdict === "ok"
                    ? "border-warn/50 bg-warn/10 text-white"
                    : "border-down/50 bg-down/10 text-white"
                : "border-white/[0.09] bg-white/[0.02] text-white/80 hover:border-white/25",
            )}
          >
            {c.label}
          </motion.button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {choice && (
          <motion.div
            key={picked}
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.4, ease }}
            className="mt-4 rounded-2xl border border-white/[0.07] bg-black/30 p-4"
          >
            <div
              className={cn(
                "text-[12px] font-medium uppercase tracking-[0.14em]",
                choice.verdict === "good" ? "text-up" : choice.verdict === "ok" ? "text-warn" : "text-down",
              )}
            >
              {verdict[choice.verdict]}
            </div>
            <div className="prose-lesson mt-1 text-[14px] leading-relaxed text-white/70">
              <RichText text={choice.feedback} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────── walkthrough ───────────────────────── */

function Walkthrough({ figure, steps }: { figure: Parameters<typeof Figure>[0]["id"]; steps: { title: string; text: string }[] }) {
  const [step, setStep] = useState(1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      if (step >= steps.length) setPlaying(false);
      else setStep((s) => s + 1);
    }, 3200);
    return () => window.clearTimeout(t);
  }, [playing, step, steps.length]);

  const current = steps[step - 1];
  return (
    <div className="overflow-hidden rounded-[24px] border border-white/[0.09] bg-gradient-to-b from-white/[0.04] to-white/[0.005]">
      <div className="p-3 md:p-4">
        <Figure id={figure} step={step} />
      </div>
      <div className="border-t border-white/[0.06] p-5">
        <div className="flex items-center gap-1.5">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setPlaying(false);
                setStep(i + 1);
              }}
              className="group h-6 flex-1"
              aria-label={`Step ${i + 1}`}
            >
              <span className="block h-1 overflow-hidden rounded-full bg-white/10">
                <motion.span
                  className="block h-full rounded-full bg-white"
                  initial={false}
                  animate={{ width: i + 1 <= step ? "100%" : "0%" }}
                  transition={{ duration: 0.6, ease }}
                />
              </span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-start gap-4">
          <div className="min-h-[92px] flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={{ duration: 0.45, ease }}
              >
                <div className="font-mono text-[11px] text-white/40">
                  Step {step} of {steps.length}
                </div>
                <div className="mt-1 text-[16px] font-medium text-white">{current.title}</div>
                <div className="prose-lesson mt-1 text-[14.5px] leading-relaxed text-white/60">
                  <RichText text={current.text} />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <IconButton
              label="Previous step"
              disabled={step <= 1}
              onClick={() => {
                setPlaying(false);
                setStep((s) => Math.max(1, s - 1));
              }}
            >
              <ChevronLeft className="h-4 w-4" />
            </IconButton>
            <IconButton
              label={playing ? "Pause" : "Play"}
              onClick={() => {
                if (step >= steps.length) setStep(1);
                setPlaying((p) => !p);
              }}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </IconButton>
            <IconButton
              label="Next step"
              primary
              disabled={step >= steps.length}
              onClick={() => {
                setPlaying(false);
                setStep((s) => Math.min(steps.length, s + 1));
              }}
            >
              <ChevronRight className="h-4 w-4" />
            </IconButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function IconButton({
  children,
  label,
  onClick,
  disabled,
  primary,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.9 }}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full border transition-colors disabled:opacity-30",
        primary ? "border-white bg-white text-black" : "border-white/12 text-white/70 hover:border-white/30 hover:text-white",
      )}
    >
      {children}
    </motion.button>
  );
}
