"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, BookOpen, ChevronDown, FileText, NotebookPen, Pencil, Plus, ShieldCheck, Trash2, TrendingDown, TrendingUp, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Sparkline } from "@/components/charts/sparkline";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Accent, PageHeader, Segmented } from "@/components/ui/primitives";
import { Checkbox, ListEditor, PRE_TRADE_ITEMS, PlanBuilder } from "@/components/widgets/planning";
import { useHydrated, useStore, type JournalEntry } from "@/lib/store";
import { cn, formatPrice, priceDecimals } from "@/lib/utils";
import { Portal } from "@/components/ui/portal";

const ease = [0.16, 1, 0.3, 1] as const;
const EMOTIONS = ["Calm", "Confident", "Patient", "Anxious", "FOMO", "Revenge", "Bored", "Greedy"];

type Draft = Omit<JournalEntry, "id" | "createdAt">;

function emptyDraft(setup = ""): Draft {
  return {
    symbol: "",
    direction: "long",
    setup,
    entry: 0,
    stop: 0,
    target: 0,
    exit: undefined,
    status: "planned",
    pros: [],
    cons: [],
    notes: "",
    emotion: undefined,
    checklist: {},
    source: "manual",
  };
}

export function rMultiple(e: Pick<JournalEntry, "direction" | "entry" | "stop" | "exit">): number | null {
  const risk = Math.abs(e.entry - e.stop);
  if (!risk || e.exit == null || !Number.isFinite(e.exit)) return null;
  return (e.direction === "long" ? e.exit - e.entry : e.entry - e.exit) / risk;
}

function rrOf(e: Pick<JournalEntry, "entry" | "stop" | "target">) {
  const risk = Math.abs(e.entry - e.stop);
  return risk ? Math.abs(e.target - e.entry) / risk : 0;
}

export function JournalView() {
  const hydrated = useHydrated();
  const journal = useStore((s) => s.journal);
  const plan = useStore((s) => s.plan);
  const deleteJournal = useStore((s) => s.deleteJournal);
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null);
  const [filter, setFilter] = useState<"all" | "closed" | "open" | "planned">("all");
  const [showPlan, setShowPlan] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const closed = useMemo(() => journal.filter((j) => j.status === "closed" && rMultiple(j) != null).sort((a, b) => a.createdAt - b.createdAt), [journal]);
  const rs = closed.map((j) => rMultiple(j)!);
  const wins = rs.filter((r) => r > 0).length;
  const total = rs.reduce((a, b) => a + b, 0);
  const equity = rs.reduce<number[]>((acc, r) => [...acc, acc[acc.length - 1] + r], [0]);
  const followed = journal.filter((j) => PRE_TRADE_ITEMS.every((i) => j.checklist[i.id])).length;
  const list = journal.filter((j) => filter === "all" || j.status === filter);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Journal"
        title={
          <>
            Your trading <Accent>record</Accent>
          </>
        }
        description="Write down every trade: the plan, the reasons, the result. Your journal is where patterns in your own behavior show up."
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ id: null, draft: emptyDraft(plan?.setups[0] ?? "") })}>
            New entry
          </Button>
        }
      />

      {/* stats */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Closed trades" value={hydrated ? String(closed.length) : "–"} />
            <Stat label="Win rate" value={hydrated && closed.length ? `${Math.round((wins / closed.length) * 100)}%` : "—"} />
            <Stat
              label="Total"
              value={hydrated && closed.length ? `${total >= 0 ? "+" : ""}${total.toFixed(1)}R` : "—"}
              tone={total > 0 ? "up" : total < 0 ? "down" : undefined}
            />
            <Stat
              label="Avg per trade"
              value={hydrated && closed.length ? `${total / closed.length >= 0 ? "+" : ""}${(total / closed.length).toFixed(2)}R` : "—"}
            />
          </div>
          <div className="mt-4 rounded-2xl border border-white/[0.06] bg-black/20 p-3">
            {equity.length > 2 ? (
              <>
                <div className="mb-1 text-[11px] uppercase tracking-[0.14em] text-white/35">Equity curve in R</div>
                <Sparkline values={equity} width={640} height={70} className="w-full" fluid />
              </>
            ) : (
              <div className="py-5 text-center text-[13px] text-white/40">Close two or more trades to see your equity curve.</div>
            )}
          </div>
        </Card>
        <Card className="flex flex-col justify-between p-5 lg:col-span-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">
              <ShieldCheck className="h-3.5 w-3.5" /> Discipline
            </div>
            <div className="mt-3 font-mono text-[34px] leading-none tracking-[-0.03em]">
              {hydrated && journal.length ? `${Math.round((followed / journal.length) * 100)}%` : "—"}
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-white/50">of entries had the full pre-trade checklist ticked. Aim for 100%.</p>
          </div>
          <Link href="/learn/journaling" className="mt-4 flex items-center gap-1.5 text-[12.5px] text-white/50 hover:text-white">
            <BookOpen className="h-3.5 w-3.5" /> Lesson: journaling
          </Link>
        </Card>
      </div>

      {/* plan */}
      <Card className="p-0">
        <button onClick={() => setShowPlan((v) => !v)} className="flex w-full items-center gap-4 p-5 text-left">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04]">
            <FileText className="h-4.5 w-4.5" />
          </span>
          <span className="flex-1">
            <span className="block text-[15px] font-medium">Trading plan</span>
            <span className="block text-[12.5px] text-white/45">
              {!hydrated
                ? "…"
                : plan
                  ? `${plan.style === "day" ? "Day" : "Swing"} trading · ${plan.riskPct}% risk · max ${plan.maxTrades}/day · min ${plan.minRR}R · ${plan.setups.length} setups`
                  : "Not written yet. Build it in a couple of minutes."}
            </span>
          </span>
          <ChevronDown className={cn("h-4 w-4 text-white/40 transition-transform duration-300", showPlan && "rotate-180")} />
        </button>
        <AnimatePresence initial={false}>
          {showPlan && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease }}
              className="overflow-hidden"
            >
              <div className="border-t border-white/[0.06] p-4 md:p-5">
                <PlanBuilder />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* entries */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/40">Entries · {hydrated ? journal.length : 0}</div>
          <Segmented
            id="journal-filter"
            size="sm"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "planned", label: "Planned" },
              { value: "open", label: "Open" },
              { value: "closed", label: "Closed" },
            ]}
          />
        </div>
        {hydrated && list.length === 0 && (
          <div className="rounded-[24px] border border-dashed border-white/[0.1] p-10 text-center">
            <NotebookPen className="mx-auto h-7 w-7 text-white/30" />
            <div className="mt-3 text-[15px] text-white/70">{journal.length ? "Nothing in this filter." : "No entries yet"}</div>
            <p className="mx-auto mt-1 max-w-sm text-[13px] text-white/40">
              Log a paper trade, a replay trade or a real one. Every entry earns XP while you build the habit.
            </p>
          </div>
        )}
        <div className="grid gap-3 md:grid-cols-2">
          <AnimatePresence initial={false}>
            {hydrated &&
              list.map((j) => {
                const r = rMultiple(j);
                return (
                  <motion.div
                    key={j.id}
                    layout
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.45, ease }}
                    className="group relative rounded-[22px] border border-white/[0.08] bg-white/[0.02] p-5 transition-colors hover:border-white/20"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn("grid h-9 w-9 place-items-center rounded-xl", j.direction === "long" ? "bg-up/12 text-up" : "bg-down/12 text-down")}
                        >
                          {j.direction === "long" ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                        </span>
                        <div>
                          <div className="text-[16px] font-medium">{j.symbol || "Untitled"}</div>
                          <div className="text-[12px] text-white/40">
                            {new Date(j.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                            {j.setup && ` · ${j.setup}`}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        {r != null ? (
                          <div className={cn("font-mono text-[18px]", r > 0 ? "text-up" : r < 0 ? "text-down" : "text-white/70")}>
                            {r > 0 ? "+" : ""}
                            {r.toFixed(2)}R
                          </div>
                        ) : (
                          <span className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] capitalize text-white/55">{j.status}</span>
                        )}
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                      <MiniPrice label="Entry" value={j.entry} decimals={priceDecimals(j.entry)} />
                      <MiniPrice label="Stop" value={j.stop} decimals={priceDecimals(j.entry)} tone="down" />
                      <MiniPrice
                        label={j.exit != null ? "Exit" : "Target"}
                        value={j.exit ?? j.target}
                        decimals={priceDecimals(j.entry)}
                        tone={j.exit != null ? undefined : "up"}
                      />
                    </div>
                    {(j.notes || j.emotion) && (
                      <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-white/55">
                        {j.emotion && <span className="mr-2 rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] text-white/60">{j.emotion}</span>}
                        {j.notes}
                      </p>
                    )}
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-[11.5px] text-white/35">
                        Checklist {PRE_TRADE_ITEMS.filter((i) => j.checklist[i.id]).length}/{PRE_TRADE_ITEMS.length} · {rrOf(j).toFixed(1)}R planned
                      </span>
                      <div className="flex items-center gap-1 opacity-70 transition-opacity group-hover:opacity-100">
                        <button
                          onClick={() => setEditing({ id: j.id, draft: { ...j } })}
                          className="rounded-full p-2 text-white/50 hover:bg-white/[0.06] hover:text-white"
                          aria-label="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {confirmDelete === j.id ? (
                          <button
                            onClick={() => {
                              deleteJournal(j.id);
                              setConfirmDelete(null);
                            }}
                            className="rounded-full bg-down/15 px-3 py-1.5 text-[12px] text-down"
                          >
                            Delete?
                          </button>
                        ) : (
                          <button
                            onClick={() => setConfirmDelete(j.id)}
                            className="rounded-full p-2 text-white/50 hover:bg-white/[0.06] hover:text-down"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
          </AnimatePresence>
        </div>
      </div>

      <Portal>
        <AnimatePresence>{editing && <EntrySheet key="sheet" initial={editing} onClose={() => setEditing(null)} />}</AnimatePresence>
      </Portal>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "up" | "down" }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5">
      <div className="text-[10.5px] uppercase tracking-[0.12em] text-white/35">{label}</div>
      <div className={cn("mt-1.5 font-mono text-[22px] tracking-[-0.02em]", tone === "up" ? "text-up" : tone === "down" ? "text-down" : "text-white")}>
        {value}
      </div>
    </div>
  );
}

function MiniPrice({ label, value, decimals, tone }: { label: string; value: number; decimals: number; tone?: "up" | "down" }) {
  return (
    <div className="rounded-xl border border-white/[0.05] bg-black/20 px-2 py-1.5">
      <div className={cn("font-mono text-[12.5px]", tone === "up" ? "text-up/90" : tone === "down" ? "text-down/90" : "text-white/85")}>
        {value ? formatPrice(value, decimals) : "—"}
      </div>
      <div className="text-[10px] text-white/30">{label}</div>
    </div>
  );
}

/* ───────────────────────── entry editor ───────────────────────── */

function NumberInput({
  label,
  value,
  onChange,
  tone,
}: {
  label: string;
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  tone?: "up" | "down";
}) {
  const [text, setText] = useState(value ? String(value) : "");
  return (
    <label className="block">
      <span className={cn("mb-1.5 block text-[12px]", tone === "up" ? "text-up/80" : tone === "down" ? "text-down/80" : "text-white/50")}>{label}</span>
      <input
        inputMode="decimal"
        value={text}
        onChange={(e) => {
          const t = e.target.value.replace(/[^0-9.]/g, "");
          setText(t);
          const n = parseFloat(t);
          onChange(Number.isFinite(n) ? n : undefined);
        }}
        placeholder="0.00"
        className="num h-11 w-full rounded-xl border border-white/[0.1] bg-black/30 px-3 font-mono text-[14px] text-white outline-none transition-colors placeholder:text-white/20 focus:border-white/40"
      />
    </label>
  );
}

function EntrySheet({ initial, onClose }: { initial: { id: string | null; draft: Draft }; onClose: () => void }) {
  const [d, setD] = useState<Draft>(initial.draft);
  const addJournal = useStore((s) => s.addJournal);
  const updateJournal = useStore((s) => s.updateJournal);
  const plan = useStore((s) => s.plan);
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));

  const risk = Math.abs(d.entry - d.stop);
  const rr = rrOf(d);
  const r = d.status === "closed" ? rMultiple(d) : null;
  const wrongSide = d.entry && d.stop && (d.direction === "long" ? d.stop >= d.entry : d.stop <= d.entry);
  const belowMin = plan && rr > 0 && rr < plan.minRR;
  const valid = d.symbol.trim() && d.entry > 0 && d.stop > 0 && !wrongSide;

  const save = () => {
    if (!valid) return;
    const clean = { ...d, symbol: d.symbol.trim().toUpperCase(), exit: d.status === "closed" ? d.exit : undefined };
    if (initial.id) updateJournal(initial.id, clean);
    else addJournal(clean);
    onClose();
  };

  return (
    <>
      <motion.div
        className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-label="Journal entry"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 30, transition: { duration: 0.2 } }}
        transition={{ type: "spring", stiffness: 300, damping: 32 }}
        className="glass-strong fixed inset-x-2 bottom-2 top-10 z-[75] flex flex-col overflow-hidden rounded-[28px] md:inset-x-auto md:bottom-4 md:left-1/2 md:top-4 md:w-[680px] md:-translate-x-1/2"
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 md:p-7">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/40">{initial.id ? "Edit entry" : "New entry"}</div>
              <div className="mt-1 text-[24px] font-medium tracking-[-0.02em]">{d.symbol.trim().toUpperCase() || "Log a trade"}</div>
            </div>
            <button onClick={onClose} className="rounded-full p-2 text-white/40 hover:text-white" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto]">
            <label className="block">
              <span className="mb-1.5 block text-[12px] text-white/50">Symbol</span>
              <input
                value={d.symbol}
                onChange={(e) => set({ symbol: e.target.value.slice(0, 16) })}
                placeholder="AAPL, EUR/USD, BTC…"
                className="h-11 w-full rounded-xl border border-white/[0.1] bg-black/30 px-3 text-[14px] uppercase text-white outline-none placeholder:normal-case placeholder:text-white/25 focus:border-white/40"
              />
            </label>
            <div>
              <span className="mb-1.5 block text-[12px] text-white/50">Direction</span>
              <div className="flex gap-1.5">
                {(["long", "short"] as const).map((side) => (
                  <button
                    key={side}
                    onClick={() => set({ direction: side })}
                    className={cn(
                      "flex h-11 items-center gap-1.5 rounded-xl border px-4 text-[13.5px] font-medium capitalize transition-colors",
                      d.direction === side
                        ? side === "long"
                          ? "border-up/50 bg-up/15 text-up"
                          : "border-down/50 bg-down/15 text-down"
                        : "border-white/10 text-white/50 hover:text-white",
                    )}
                  >
                    {side === "long" ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    {side}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <NumberInput label="Entry" value={d.entry} onChange={(v) => set({ entry: v ?? 0 })} />
            <NumberInput label="Stop" value={d.stop} onChange={(v) => set({ stop: v ?? 0 })} tone="down" />
            <NumberInput label="Target" value={d.target} onChange={(v) => set({ target: v ?? 0 })} tone="up" />
          </div>
          <div className="mt-2 min-h-5 text-[12px]">
            {wrongSide ? (
              <span className="text-down">
                For a {d.direction}, the stop goes {d.direction === "long" ? "below" : "above"} the entry.
              </span>
            ) : risk > 0 && d.target > 0 ? (
              <span className={cn(belowMin ? "text-warn" : "text-white/45")}>
                Risk {formatPrice(risk, priceDecimals(d.entry))} per unit · reward {rr.toFixed(2)}× risk
                {belowMin && ` · below your plan's ${plan!.minRR}R minimum`}
              </span>
            ) : null}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-[12px] text-white/50">Status</span>
              <Segmented
                id="entry-status"
                size="sm"
                value={d.status}
                onChange={(status) => set({ status })}
                options={[
                  { value: "planned", label: "Planned" },
                  { value: "open", label: "Open" },
                  { value: "closed", label: "Closed" },
                ]}
              />
            </div>
            <label className="block">
              <span className="mb-1.5 block text-[12px] text-white/50">Setup</span>
              <input
                value={d.setup}
                onChange={(e) => set({ setup: e.target.value.slice(0, 40) })}
                list="setups"
                placeholder="Trend combo, pivot entry…"
                className="h-9 w-full rounded-xl border border-white/[0.1] bg-black/30 px-3 text-[13.5px] text-white outline-none placeholder:text-white/25 focus:border-white/40"
              />
              <datalist id="setups">
                {(plan?.setups ?? ["Trend combo", "Reversal combo", "Pivot entry", "Breakout & retest", "Timeframe confluence"]).map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </label>
          </div>

          <AnimatePresence initial={false}>
            {d.status === "closed" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-3">
                  <NumberInput label="Exit price" value={d.exit} onChange={(v) => set({ exit: v })} />
                  <div
                    className={cn(
                      "mb-1 min-w-[96px] text-right font-mono text-[24px]",
                      r == null ? "text-white/30" : r > 0 ? "text-up" : r < 0 ? "text-down" : "text-white",
                    )}
                  >
                    {r == null ? "—" : `${r > 0 ? "+" : ""}${r.toFixed(2)}R`}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <ListEditor label="Pros" items={d.pros} onChange={(pros) => set({ pros })} placeholder="Reason to take it…" tone="up" />
            <ListEditor label="Cons" items={d.cons} onChange={(cons) => set({ cons })} placeholder="Reason to pass…" tone="down" />
          </div>

          <div className="mt-6">
            <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white/45">Pre-trade checklist</div>
            <div className="grid gap-0.5 sm:grid-cols-2">
              {PRE_TRADE_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => set({ checklist: { ...d.checklist, [item.id]: !d.checklist[item.id] } })}
                  className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-left text-[13px] text-white/75 transition-colors hover:bg-white/[0.03]"
                >
                  <Checkbox checked={!!d.checklist[item.id]} />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white/45">How did you feel?</div>
            <div className="flex flex-wrap gap-1.5">
              {EMOTIONS.map((e) => (
                <button
                  key={e}
                  onClick={() => set({ emotion: d.emotion === e ? undefined : e })}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-[12.5px] transition-colors",
                    d.emotion === e ? "border-white bg-white text-black" : "border-white/10 text-white/55 hover:border-white/25 hover:text-white",
                  )}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <label className="mt-6 block">
            <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-white/45">Notes &amp; lessons</span>
            <textarea
              value={d.notes}
              onChange={(e) => set({ notes: e.target.value.slice(0, 2000) })}
              rows={4}
              placeholder="What did you see? What would you do differently?"
              className="w-full resize-none rounded-2xl border border-white/[0.1] bg-black/30 p-3 text-[14px] leading-relaxed text-white outline-none placeholder:text-white/25 focus:border-white/40"
            />
          </label>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-white/[0.06] px-5 py-4 md:px-7">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!valid} onClick={save} iconRight={<ArrowRight className="h-4 w-4" />}>
            {initial.id ? "Save changes" : "Add to journal"}
          </Button>
        </div>
      </motion.div>
    </>
  );
}
