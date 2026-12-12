import { cn } from "@/lib/utils";

export function BrandMark({ className, size = 28 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={cn("shrink-0", className)} aria-hidden>
      <rect width="64" height="64" rx="16" fill="#050505" />
      <rect x="0.5" y="0.5" width="63" height="63" rx="15.5" fill="none" stroke="#fff" strokeOpacity="0.28" />
      <g>
        <rect x="18" y="26" width="1.6" height="24" rx="0.8" fill="#ffb4b4" />
        <rect x="15.3" y="32" width="7" height="13" rx="1.6" fill="#ffb4b4" />
        <rect x="31.2" y="17" width="1.6" height="27" rx="0.8" fill="#ffffff" />
        <rect x="28.5" y="22" width="7" height="16" rx="1.6" fill="#ffffff" />
        <rect x="44.4" y="9" width="1.6" height="27" rx="0.8" fill="#9cf0c4" />
        <rect x="41.7" y="13" width="7" height="17" rx="1.6" fill="#9cf0c4" />
      </g>
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("text-[17px] font-semibold tracking-[-0.04em] text-white", className)}>
      Trade<span className="font-serif text-[19px] font-normal italic tracking-[-0.01em]">Pro</span>
    </span>
  );
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark />
      <Wordmark />
    </span>
  );
}
