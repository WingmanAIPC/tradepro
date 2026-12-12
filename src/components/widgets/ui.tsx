"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { ACCENTS, IconWell, accentForTitle } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export function WidgetFrame({
  title,
  subtitle,
  icon,
  children,
  className,
  actions,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  const tone = ACCENTS[accentForTitle(title)];
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[24px] border border-white/[0.1] bg-gradient-to-b from-white/[0.05] via-white/[0.02] to-white/[0.005] p-5 md:p-6",
        className,
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {icon && (
            <IconWell accent={accentForTitle(title)} className="h-9 w-9">
              {icon}
            </IconWell>
          )}
          <div>
            <div className={cn("flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em]", tone.text)}>
              <span className="relative flex h-1.5 w-1.5">
                <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-70", tone.dot)} />
                <span className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", tone.dot)} />
              </span>
              Interactive
            </div>
            <div className="mt-0.5 text-[16px] font-medium tracking-[-0.01em] text-white">{title}</div>
            {subtitle && <div className="mt-0.5 text-[13px] text-white/45">{subtitle}</div>}
          </div>
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
  className,
}: {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => ReactNode;
  className?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className={cn("block", className)}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[12.5px] text-white/55">{label}</span>
        <span className="font-mono text-[13px] tabular-nums text-white">{format ? format(value) : value}</span>
      </div>
      <input
        type="range"
        className="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ["--fill" as string]: `${pct}%` }}
      />
    </label>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  step = "any",
  prefix,
  suffix,
  className,
  min,
}: {
  label: ReactNode;
  value: number;
  onChange: (v: number) => void;
  step?: number | "any";
  prefix?: string;
  suffix?: string;
  className?: string;
  min?: number;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[12px] text-white/50">{label}</span>
      <span className="flex h-11 items-center gap-1.5 rounded-xl border border-white/[0.1] bg-black/30 px-3 transition-colors focus-within:border-white/40 focus-within:bg-black/50">
        {prefix && <span className="font-mono text-[13px] text-white/35">{prefix}</span>}
        <input
          type="number"
          inputMode="decimal"
          className="num w-full min-w-0 bg-transparent font-mono text-[14px] tabular-nums text-white outline-none"
          value={Number.isFinite(value) ? value : ""}
          step={step}
          min={min}
          onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))}
        />
        {suffix && <span className="font-mono text-[12px] text-white/35">{suffix}</span>}
      </span>
    </label>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = "default",
  big,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "up" | "down" | "warn" | "inverse";
  big?: boolean;
}) {
  return (
    <div className={cn("rounded-2xl border p-3.5", tone === "inverse" ? "border-white bg-white text-black" : "border-white/[0.07] bg-white/[0.025]")}>
      <div className={cn("text-[11px] uppercase tracking-[0.12em]", tone === "inverse" ? "text-black/55" : "text-white/40")}>{label}</div>
      <motion.div
        key={String(value)}
        initial={{ opacity: 0.4, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={cn(
          "mt-1 font-mono tabular-nums tracking-[-0.02em]",
          big ? "text-[26px]" : "text-[19px]",
          tone === "up" && "text-up",
          tone === "down" && "text-down",
          tone === "warn" && "text-warn",
          tone === "default" && "text-white",
        )}
      >
        {value}
      </motion.div>
      {hint && <div className={cn("mt-0.5 text-[11.5px]", tone === "inverse" ? "text-black/55" : "text-white/40")}>{hint}</div>}
    </div>
  );
}

export function Chips<T extends string>({ options, value, onChange }: { options: { value: T; label: ReactNode }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <motion.button
          key={o.value}
          whileTap={{ scale: 0.94 }}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-300",
            value === o.value ? "border-white bg-white text-black" : "border-white/10 text-white/55 hover:border-white/25 hover:text-white",
          )}
        >
          {o.label}
        </motion.button>
      ))}
    </div>
  );
}
