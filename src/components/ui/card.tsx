"use client";

import { useRef, type HTMLAttributes, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  spotlight?: boolean;
  interactive?: boolean;
};

/**
 * Glass card with a hairline top highlight and an optional cursor-following
 * spotlight. Spotlight is pure CSS driven by two custom properties.
 */
export function Card({ className, spotlight = true, interactive, children, ...rest }: CardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(event: MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || !spotlight) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--sx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--sy", `${event.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={cn(
        "glass edge-highlight group/card relative overflow-hidden rounded-[22px]",
        interactive && "transition-[transform,border-color,background] duration-500 ease-out hover:-translate-y-0.5 hover:border-white/[0.14]",
        className,
      )}
      {...rest}
    >
      {spotlight && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
          style={{
            background: "radial-gradient(420px circle at var(--sx, 50%) var(--sy, 0%), rgba(255,255,255,0.075), transparent 45%)",
          }}
        />
      )}
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  eyebrow,
  action,
  className,
}: {
  title: React.ReactNode;
  eyebrow?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow && <div className="mb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">{eyebrow}</div>}
        <div className="truncate text-[15px] font-medium tracking-[-0.01em] text-white">{title}</div>
      </div>
      {action}
    </div>
  );
}
