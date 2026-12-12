"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, ClipboardCheck, FileText, Plus, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { useHydrated, useStore, type TradingPlan } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Chips, Slider, WidgetFrame } from "./ui";

const ease = [0.16, 1, 0.3, 1] as const;

export const PRE_TRADE_ITEMS = [
  { id: "pros-cons", label: "I wrote down the pros and cons" },
  { id: "opposite", label: "I argued the opposite trade" },
  { id: "momentum", label: "I checked where price is coming from" },
  { id: "obvious", label: "The setup is obvious, not a squint" },
  { id: "stop", label: "My stop sits beyond structure" },
  { id: "risk", label: "Position sized to 1% risk or less" },
  { id: "rr", label: "Reward is at least 2× the risk" },
] as const;

export function Checkbox({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors duration-300",
        checked ? "border-white bg-white" : "border-white/25",
      )}
    >
      <motion.svg viewBox="0 0 12 12" className="h-3 w-3" initial={false} animate={{ opacity: checked ? 1 : 0, scale: checked ? 1 : 0.6 }}>
        <path d="M2.5 6.2 5 8.5 9.5 3.5" fill="none" stroke="black" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </motion.svg>
    </span>
  );
}

/** A small list editor: type, press enter, remove with ×. */
export function ListEditor({
  label,
  items,
  onChange,
  placeholder,
  tone = "default",
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder: string;
  tone?: "default" | "up" | "down";
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const t = draft.trim();
    if (!t) return;
    onChange([...items, t].slice(0, 12));
    setDraft("");
  };
  return (
    <div>
      <div
        className={cn(
          "mb-2 text-[11px] font-medium uppercase tracking-[0.14em]",
          tone === "up" ? "text-up/80" : tone === "down" ? "text-down/80" : "text-white/45",
        )}
      >
        {label}
      </div>
      <div className="space-y-1.5">
        <AnimatePresence initial={false}>
          {items.map((item, i) => (
            <motion.div
              key={`${item}-${i}`}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease }}
              className="overflow-hidden"
            >
              <div className="group flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-[13.5px] text-white/80">
                <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", tone === "up" ? "bg-up" : tone === "down" ? "bg-down" : "bg-white/50")} />
                <span className="flex-1">{item}</span>
                <button onClick={() => onChange(items.filter((_, k) => k !== i))} className="text-white/25 hover:text-white" aria-label="Remove">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div className="flex items-center gap-2 rounded-xl border border-dashed border-white/[0.12] px-3 py-1.5 focus-within:border-white/35">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            placeholder={placeholder}
            className="h-7 flex-1 bg-transparent text-[13.5px] text-white outline-none placeholder:text-white/25"
          />
          <button onClick={add} className="text-white/40 hover:text-white" aria-label="Add">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── pre-trade checklist ───────────────────────── */

export function PreTrade() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [pros, setPros] = useState<string[]>(["At a daily support level", "Long rejection wick"]);
  const [cons, setCons] = useState<string[]>(["Counter-trend on the 4H"]);
  const done = PRE_TRADE_ITEMS.filter((i) => checked[i.id]).length;
  const all = done === PRE_TRADE_ITEMS.length;
  return (
    <WidgetFrame
      title="Pre-trade ritual"
      subtitle="Run this before every entry. If you can't tick everything, pass."
      icon={<ClipboardCheck className="h-4 w-4" />}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <ListEditor label="Pros" items={pros} onChange={setPros} placeholder="Add a reason to take it…" tone="up" />
        <ListEditor label="Cons" items={cons} onChange={setCons} placeholder="Add a reason to pass…" tone="down" />
      </div>
      <div className="mt-5 grid gap-1.5">
        {PRE_TRADE_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setChecked((c) => ({ ...c, [item.id]: !c[item.id] }))}
            className="flex items-center gap-3 rounded-xl px-2 py-2 text-left text-[14px] text-white/80 transition-colors hover:bg-white/[0.03]"
          >
            <Checkbox checked={!!checked[item.id]} />
            <span className={cn("transition-colors", checked[item.id] && "text-white")}>{item.label}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
        <motion.div
          className="h-full rounded-full bg-white"
          animate={{ width: `${(done / PRE_TRADE_ITEMS.length) * 100}%` }}
          transition={{ duration: 0.5, ease }}
        />
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={all ? "go" : "wait"}
          initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.35, ease }}
          className={cn(
            "mt-4 flex items-center gap-3 rounded-2xl border p-4",
            all ? "border-white bg-white text-black" : "border-white/[0.07] bg-black/30 text-white/60",
          )}
        >
          {all ? (
            <ShieldCheck className="h-5 w-5" />
          ) : (
            <span className="font-mono text-[13px]">
              {done}/{PRE_TRADE_ITEMS.length}
            </span>
          )}
          <div className="text-[13.5px]">
            {all
              ? cons.length > pros.length
                ? "Checklist done, but your cons outnumber your pros. Is this really the trade?"
                : "Cleared. Place the order with the stop and target already set."
              : "Not cleared yet. Every box, every time."}
          </div>
        </motion.div>
      </AnimatePresence>
    </WidgetFrame>
  );
}

/* ───────────────────────── plan builder ───────────────────────── */

const MARKETS = ["Stocks", "Forex", "Crypto", "Indices", "Futures"];
const SETUPS = ["Trend combo", "Reversal combo", "Pivot entry", "Breakout & retest", "Timeframe confluence"];

const DEFAULT_PLAN: Omit<TradingPlan, "updatedAt"> = {
  style: "day",
  markets: ["Stocks"],
  setups: ["Trend combo", "Breakout & retest"],
  riskPct: 1,
  maxTrades: 3,
  minRR: 2,
  hours: "First 2 hours after the open",
  rules: ["No trades in the 15 minutes around major news", "Stop for the day after 2 losses", "Journal every trade the same day"],
};

function Toggle({ options, value, onChange }: { options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <motion.button
            key={o}
            whileTap={{ scale: 0.94 }}
            onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-300",
              on ? "border-white bg-white text-black" : "border-white/10 text-white/55 hover:border-white/25 hover:text-white",
            )}
          >
            {on && <Check className="h-3 w-3" />}
            {o}
          </motion.button>
        );
      })}
    </div>
  );
}

export function PlanBuilder() {
  const hydrated = useHydrated();
  const saved = useStore((s) => s.plan);
  const setPlan = useStore((s) => s.setPlan);
  const [draft, setDraft] = useState<Omit<TradingPlan, "updatedAt"> | null>(null);
  const plan = draft ?? saved ?? DEFAULT_PLAN;
  const [justSaved, setJustSaved] = useState(false);
  const update = (patch: Partial<TradingPlan>) => {
    setDraft({ ...plan, ...patch });
    setJustSaved(false);
  };
  const save = () => {
    setPlan({ ...plan, updatedAt: Date.now() });
    setDraft(null);
    setJustSaved(true);
  };
  return (
    <WidgetFrame title="Build your trading plan" subtitle="Your rules, written before the market tests them" icon={<FileText className="h-4 w-4" />}>
      {!hydrated ? (
        <div className="skeleton h-64 rounded-2xl" />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <div className="text-[12px] text-white/50">Style</div>
              <Chips
                options={[
                  { value: "day", label: "Day trading" },
                  { value: "swing", label: "Swing trading" },
                ]}
                value={plan.style}
                onChange={(style) => update({ style })}
              />
            </div>
            <div className="space-y-2">
              <div className="text-[12px] text-white/50">When I trade</div>
              <input
                value={plan.hours}
                onChange={(e) => update({ hours: e.target.value.slice(0, 80) })}
                className="h-10 w-full rounded-xl border border-white/[0.1] bg-black/30 px-3 text-[13.5px] text-white outline-none focus:border-white/40"
              />
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-[12px] text-white/50">Markets</div>
            <Toggle options={MARKETS} value={plan.markets} onChange={(markets) => update({ markets })} />
          </div>
          <div className="space-y-2">
            <div className="text-[12px] text-white/50">Setups I take (and nothing else)</div>
            <Toggle options={SETUPS} value={plan.setups} onChange={(setups) => update({ setups })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Slider
              label="Risk per trade"
              value={plan.riskPct}
              min={0.25}
              max={2}
              step={0.25}
              onChange={(riskPct) => update({ riskPct })}
              format={(v) => `${v}%`}
            />
            <Slider label="Max trades / day" value={plan.maxTrades} min={1} max={10} onChange={(maxTrades) => update({ maxTrades })} />
            <Slider label="Minimum reward" value={plan.minRR} min={1} max={5} step={0.5} onChange={(minRR) => update({ minRR })} format={(v) => `${v}R`} />
          </div>
          <ListEditor label="Personal rules" items={plan.rules} onChange={(rules) => update({ rules })} placeholder="Add a rule…" />
          <div className="flex flex-wrap items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={save}
              className="rounded-full bg-white px-5 py-2.5 text-[13.5px] font-medium text-black shadow-[0_10px_40px_-10px_rgba(255,255,255,0.45)]"
            >
              {saved ? "Update my plan" : "Save my plan"}
            </motion.button>
            <AnimatePresence>
              {justSaved && (
                <motion.span
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1.5 text-[13px] text-white/70"
                >
                  <Check className="h-4 w-4" /> Saved. Find it any time in{" "}
                  <Link href="/journal" className="underline underline-offset-4">
                    Journal
                  </Link>
                  .
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </WidgetFrame>
  );
}
