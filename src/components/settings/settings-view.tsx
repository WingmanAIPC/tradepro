"use client";

import { motion } from "motion/react";
import { Award, Check, Download, Lock, LogOut, RotateCcw, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ACHIEVEMENT_ICONS } from "@/components/ui/icons";
import { Accent, PageHeader, ProgressBar } from "@/components/ui/primitives";
import { ACHIEVEMENTS, LEVELS, levelFor, useHydrated, useStore } from "@/lib/store";
import { lockApp } from "@/lib/session";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

export function SettingsView() {
  const hydrated = useHydrated();
  const name = useStore((s) => s.name);
  const setName = useStore((s) => s.setName);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const xp = useStore((s) => s.xp);
  const achievements = useStore((s) => s.achievements);
  const exportData = useStore((s) => s.exportData);
  const importData = useStore((s) => s.importData);
  const reset = useStore((s) => s.reset);
  const pushToast = useStore((s) => s.pushToast);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const lvl = levelFor(xp);

  const download = () => {
    const blob = new Blob([exportData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tradepro-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ kind: "info", title: "Backup downloaded", body: "Import it on any device to pick up where you left off." });
  };

  const upload = async (file: File) => {
    const ok = importData(await file.text());
    pushToast(ok ? { kind: "info", title: "Progress restored" } : { kind: "info", title: "That file isn't a TradePro backup" });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Settings"
        title={
          <>
            Make it <Accent>yours</Accent>
          </>
        }
        description="Progress is saved in this browser. Export a backup to move it to another device."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <SectionTitle>Profile</SectionTitle>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-[12.5px] text-white/50">Display name</span>
            <input
              value={hydrated ? name : ""}
              onChange={(e) => setName(e.target.value.slice(0, 32))}
              placeholder="Your name"
              className="h-11 w-full rounded-xl border border-white/[0.1] bg-black/30 px-3.5 text-[14.5px] text-white outline-none placeholder:text-white/25 focus:border-white/40"
            />
          </label>
          <div className="mt-6 flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
            <div>
              <div className="text-[14px] text-white">{hydrated ? lvl.name : "…"}</div>
              <div className="font-mono text-[12px] text-white/40">
                Level {hydrated ? lvl.level : "–"} · {hydrated ? xp : 0} XP
              </div>
            </div>
            <div className="w-32">
              <ProgressBar value={hydrated ? lvl.progress : 0} />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle>Appearance &amp; learning</SectionTitle>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {(["color", "mono"] as const).map((style) => (
              <button
                key={style}
                onClick={() => setSettings({ candleStyle: style })}
                className={cn(
                  "relative rounded-2xl border p-4 text-left transition-colors",
                  hydrated && settings.candleStyle === style ? "border-white/60 bg-white/[0.06]" : "border-white/[0.08] hover:border-white/25",
                )}
              >
                <CandlePreview mono={style === "mono"} />
                <div className="mt-3 text-[13.5px] text-white">{style === "color" ? "Green & red" : "Monochrome"}</div>
                <div className="text-[11.5px] text-white/40">{style === "color" ? "Classic up/down colors" : "Hollow up, solid down"}</div>
                {hydrated && settings.candleStyle === style && (
                  <motion.span
                    layoutId="candle-style-check"
                    className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-white text-black"
                  >
                    <Check className="h-3 w-3" />
                  </motion.span>
                )}
              </button>
            ))}
          </div>
          <div className="mt-4 divide-y divide-white/[0.06]">
            <ToggleRow
              label="Free-roam mode"
              hint="Unlock every lesson regardless of prerequisites."
              checked={hydrated && settings.unlockAll}
              onChange={(v) => setSettings({ unlockAll: v })}
            />
            <ToggleRow
              label="Reduce motion"
              hint="Tone down animations and transitions."
              checked={hydrated && settings.reduceMotion}
              onChange={(v) => setSettings({ reduceMotion: v })}
            />
          </div>
        </Card>
      </div>

      <Card id="achievements" className="scroll-mt-24 p-6">
        <div className="flex items-center justify-between">
          <SectionTitle>Achievements</SectionTitle>
          <span className="font-mono text-[12px] text-white/40">
            {hydrated ? Object.keys(achievements).length : 0}/{ACHIEVEMENTS.length}
          </span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((a, i) => {
            const at = hydrated ? achievements[a.id] : undefined;
            const Icon = ACHIEVEMENT_ICONS[a.icon] ?? Award;
            return (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.03 * i, duration: 0.5, ease }}
                className={cn(
                  "flex items-center gap-3.5 rounded-2xl border p-4 transition-colors",
                  at ? "border-white/25 bg-gradient-to-br from-white/[0.08] to-transparent" : "border-white/[0.06] bg-white/[0.01]",
                )}
              >
                <span
                  className={cn(
                    "grid h-11 w-11 shrink-0 place-items-center rounded-xl",
                    at ? "bg-white text-black shadow-[0_8px_30px_-10px_rgba(255,255,255,0.6)]" : "border border-white/[0.08] text-white/20",
                  )}
                >
                  {at ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <div className={cn("text-[14px]", at ? "text-white" : "text-white/55")}>{a.title}</div>
                  <div className="text-[12px] leading-snug text-white/40">{a.desc}</div>
                  {at && (
                    <div className="mt-0.5 font-mono text-[10.5px] text-white/35">
                      {new Date(at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </Card>

      <Card className="p-6">
        <SectionTitle>Level ladder</SectionTitle>
        <div className="mt-5 grid gap-2 sm:grid-cols-3 lg:grid-cols-9">
          {LEVELS.map((l, i) => {
            const reached = hydrated && xp >= l.xp;
            const current = hydrated && lvl.index === i;
            return (
              <div
                key={l.name}
                className={cn(
                  "relative rounded-2xl border p-3 transition-colors",
                  current ? "border-white bg-white text-black" : reached ? "border-white/25 bg-white/[0.05]" : "border-white/[0.06] text-white/40",
                )}
              >
                <div className={cn("font-mono text-[11px]", current ? "text-black/50" : "text-white/35")}>L{i + 1}</div>
                <div className="mt-1 text-[12.5px] font-medium leading-tight">{l.name}</div>
                <div className={cn("mt-1 font-mono text-[10.5px]", current ? "text-black/50" : "text-white/30")}>{l.xp} XP</div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <SectionTitle>Your data</SectionTitle>
          <p className="mt-2 text-[13.5px] leading-relaxed text-white/50">
            Everything lives in this browser&apos;s storage. Download a backup to move your progress, journal and plan to another device.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="secondary" icon={<Download className="h-4 w-4" />} onClick={download} disabled={!hydrated}>
              Export backup
            </Button>
            <Button variant="secondary" icon={<Upload className="h-4 w-4" />} onClick={() => fileRef.current?.click()} disabled={!hydrated}>
              Import backup
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void upload(f);
                e.target.value = "";
              }}
            />
          </div>
          <div className="mt-6 rounded-2xl border border-down/20 bg-down/[0.04] p-4">
            <div className="text-[13.5px] text-white">Reset all progress</div>
            <div className="text-[12px] text-white/45">Deletes lessons, XP, achievements, journal and plan from this browser. This can&apos;t be undone.</div>
            <div className="mt-3 flex gap-2">
              {confirmReset ? (
                <>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={<RotateCcw className="h-3.5 w-3.5" />}
                    onClick={() => {
                      reset();
                      setConfirmReset(false);
                      pushToast({ kind: "info", title: "Progress reset" });
                    }}
                  >
                    Yes, erase everything
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </Button>
                </>
              ) : (
                <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)} disabled={!hydrated}>
                  Reset progress
                </Button>
              )}
            </div>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <SectionTitle>Session</SectionTitle>
            <p className="mt-2 text-[13.5px] leading-relaxed text-white/50">
              Lock the app on this device. You&apos;ll need the access password to get back in. Your progress stays saved.
            </p>
          </div>
          <div className="mt-5">
            <Button variant="outline" icon={<LogOut className="h-4 w-4" />} onClick={lockApp}>
              Lock TradePro
            </Button>
          </div>
          <p className="mt-6 text-[11.5px] leading-relaxed text-white/30">
            TradePro is for education only. Nothing in this app is financial advice or a recommendation to buy or sell any security. Market data may be delayed
            or simulated.
          </p>
        </Card>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/45">{children}</div>;
}

function ToggleRow({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 py-4 text-left">
      <span>
        <span className="block text-[14px] text-white">{label}</span>
        <span className="block text-[12px] text-white/40">{hint}</span>
      </span>
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-300",
          checked ? "border-white bg-white" : "border-white/15 bg-white/[0.06]",
        )}
      >
        <motion.span
          className={cn("absolute top-0.5 h-4.5 w-4.5 rounded-full", checked ? "bg-black" : "bg-white/70")}
          initial={false}
          animate={{ left: checked ? 22 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
        />
      </span>
    </button>
  );
}

function CandlePreview({ mono }: { mono: boolean }) {
  const bars = [
    { o: 30, c: 18, h: 12, l: 34 },
    { o: 18, c: 24, h: 14, l: 28 },
    { o: 24, c: 10, h: 6, l: 27 },
    { o: 10, c: 16, h: 7, l: 20 },
    { o: 16, c: 6, h: 3, l: 18 },
  ];
  return (
    <svg viewBox="0 0 70 40" className="h-10 w-full">
      {bars.map((b, i) => {
        const up = b.c < b.o;
        const x = 8 + i * 13;
        const top = Math.min(b.o, b.c);
        const h = Math.max(2, Math.abs(b.o - b.c));
        const color = mono ? "#fff" : up ? "#7ee0a9" : "#f19393";
        return (
          <g key={i}>
            <line x1={x} x2={x} y1={b.h} y2={b.l} stroke={color} strokeOpacity={0.8} />
            <rect x={x - 3.5} y={top} width={7} height={h} rx={1} fill={mono ? (up ? "#000" : "#fff") : color} stroke={color} />
          </g>
        );
      })}
    </svg>
  );
}
